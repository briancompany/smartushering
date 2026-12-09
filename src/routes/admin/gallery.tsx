import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { Trash2, Save } from "lucide-react";
import { AdminLayout, useAdminToken } from "@/components/AdminLayout";
import { adminAddGalleryImage, adminDeleteGalleryImage, adminUpdateGalleryImageMetadata, adminBackfillGalleryImageVisualHash } from "@/lib/admin.functions";
import { supabase } from "@/integrations/supabase/client";

const CATEGORIES = ["Weddings", "Conferences", "Corporate Events", "Graduations", "VIP Events", "Funerals", "Brand Activations"];
type Draft = { category: string; caption: string; alt_text: string; event_title: string; event_description: string; services: string };
type GalleryRow = { id: string; category: string; image_url: string; caption: string | null; alt_text?: string | null; event_title?: string | null; event_description?: string | null; services_demonstrated?: string[] | null; similarity_review?: boolean; visual_hash?: string | null };

export const Route = createFileRoute("/admin/gallery")({
  head: () => ({ meta: [{ name: "robots", content: "noindex,nofollow" }, { title: "Gallery — Admin — Smart Ushering" }] }),
  component: Page,
});

async function computeVisualHash(file: Blob): Promise<string> {
  const bitmap = await createImageBitmap(file);
  try {
    const canvas = document.createElement("canvas");
    canvas.width = 8; canvas.height = 8;
    const context = canvas.getContext("2d", { willReadFrequently: true });
    if (!context) throw new Error("Could not analyse this image");
    context.drawImage(bitmap, 0, 0, 8, 8);
    const pixels = context.getImageData(0, 0, 8, 8).data;
    const grey: number[] = [];
    for (let i = 0; i < pixels.length; i += 4) grey.push((pixels[i] * 299 + pixels[i + 1] * 587 + pixels[i + 2] * 114) / 1000);
    const average = grey.reduce((sum, value) => sum + value, 0) / grey.length;
    const binary = grey.map((value) => value >= average ? "1" : "0").join("");
    return BigInt("0b" + binary).toString(16).padStart(16, "0");
  } finally { bitmap.close(); }
}

function toDraft(img: GalleryRow): Draft {
  return {
    category: img.category ?? CATEGORIES[0],
    caption: img.caption ?? "",
    alt_text: img.alt_text ?? "",
    event_title: img.event_title ?? "",
    event_description: img.event_description ?? "",
    services: (img.services_demonstrated ?? []).join(", "),
  };
}

function Page() {
  const token = useAdminToken();
  const qc = useQueryClient();
  const add = useServerFn(adminAddGalleryImage);
  const del = useServerFn(adminDeleteGalleryImage);
  const saveMetadata = useServerFn(adminUpdateGalleryImageMetadata);\n  const backfillHash = useServerFn(adminBackfillGalleryImageVisualHash);
  const { data } = useQuery({ queryKey: ["admin-gallery"], queryFn: async () => (await supabase.from("gallery_images").select("*").order("display_order", { ascending: false })).data ?? [] });
  const [form, setForm] = useState<Draft>({ category: CATEGORIES[0], caption: "", alt_text: "", event_title: "", event_description: "", services: "" });
  const [drafts, setDrafts] = useState<Record<string, Draft>>({});
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [savingId, setSavingId] = useState<string | null>(null);\n  const [scanning, setScanning] = useState(false);\n  const [scanProgress, setScanProgress] = useState("");

  if (!token) return null;
  const uniqueImages = Array.from(new Map(((data ?? []) as GalleryRow[]).map((img) => [img.image_url, img])).values());
  const refresh = () => { qc.invalidateQueries({ queryKey: ["admin-gallery"] }); qc.invalidateQueries({ queryKey: ["gallery"] }); qc.invalidateQueries({ queryKey: ["portfolio-events"] }); };
  const setDraft = (img: GalleryRow, key: keyof Draft, value: string) => {
    setDrafts((prev) => ({ ...prev, [img.id]: { ...(prev[img.id] ?? toDraft(img)), [key]: value } }));
  };

  const upload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) return toast.error("Choose an image");
    if (form.event_title.trim() && form.event_description.trim().length < 120) return toast.error("Add at least 120 characters about the actual work before publishing an event page.");
    setUploading(true);
    let uploadedPath: string | null = null;
    try {
      const digest = await crypto.subtle.digest("SHA-256", await file.arrayBuffer());
      const fileHash = Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
      const visualHash = await computeVisualHash(file);
      const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "-");
      const path = `${fileHash}-${safeName}`;
      const { error: upErr } = await supabase.storage.from("gallery").upload(path, file);
      if (upErr) throw upErr;
      uploadedPath = path;
      const { data: signed, error: signedError } = await supabase.storage.from("gallery").createSignedUrl(path, 60 * 60 * 24 * 365 * 10);
      if (signedError || !signed) throw signedError ?? new Error("Failed to get image URL");
      await add({ data: {
        token, category: form.category, image_url: signed.signedUrl, file_hash: fileHash, visual_hash: visualHash,
        caption: form.caption || undefined, alt_text: form.alt_text || undefined,
        event_title: form.event_title || undefined, event_description: form.event_description || undefined,
        services_demonstrated: form.services.split(",").map((s) => s.trim()).filter(Boolean),
        display_order: 0,
      } });
      uploadedPath = null;
      toast.success("Photograph uploaded");
      setFile(null);
      setForm({ ...form, caption: "", alt_text: "" });
      refresh();
    } catch (e) {
      if (uploadedPath) await supabase.storage.from("gallery").remove([uploadedPath]);
      toast.error(e instanceof Error ? e.message : "Upload failed");
    } finally { setUploading(false); }
  };

  const scanLegacyImages = async () => {
    const pending = uniqueImages.filter((img) => !img.visual_hash);
    if (!pending.length) return toast.success("All gallery images already have similarity fingerprints.");
    setScanning(true);
    let scanned = 0;
    let skipped = 0;
    try {
      for (let index = 0; index < pending.length; index++) {
        const img = pending[index];
        setScanProgress(`Scanning ${index + 1} of ${pending.length}`);
        try {
          const response = await fetch(img.image_url);
          if (!response.ok) throw new Error("Image URL unavailable");
          const visualHash = await computeVisualHash(await response.blob());
          await backfillHash({ data: { token, id: img.id, visual_hash: visualHash } });
          scanned++;
        } catch {
          skipped++;
        }
      }
      refresh();
      toast.success(`Scanned ${scanned} existing images${skipped ? `; ${skipped} could not be read and were left unchanged` : ""}.`);
    } finally {
      setScanning(false);
      setScanProgress("");
    }
  };

  const save = async (img: GalleryRow) => {
    const d = drafts[img.id] ?? toDraft(img);
    if (d.event_title.trim() && d.event_description.trim().length < 120) return toast.error("Add at least 120 characters about the actual work before publishing an event page.");
    setSavingId(img.id);
    try {
      await saveMetadata({ data: {
        token, id: img.id, category: d.category, caption: d.caption, alt_text: d.alt_text,
        event_title: d.event_title, event_description: d.event_description,
        services_demonstrated: d.services.split(",").map((s) => s.trim()).filter(Boolean),
      } });
      toast.success("Image details saved");
      setDrafts((prev) => { const next = { ...prev }; delete next[img.id]; return next; });
      refresh();
    } catch (e) { toast.error(e instanceof Error ? e.message : "Could not save image details"); }
    finally { setSavingId(null); }
  };

  const remove = async (id: string) => {
    if (!confirm("Delete this image?")) return;
    try { await del({ data: { token, id } }); refresh(); } catch (e) { toast.error(e instanceof Error ? e.message : "Failed"); }
  };

  return (
    <AdminLayout>
      <h1 className="font-display text-3xl font-semibold text-navy">Gallery & Portfolio</h1>
      <p className="mt-2 max-w-3xl text-sm text-muted-foreground">Upload one photograph at a time. To group several photographs into one portfolio page, use the same event title and description for each. Do not add booking dates or customer event locations here.</p>
      <form onSubmit={upload} className="mt-5 grid gap-3 rounded-xl border bg-white p-5 sm:grid-cols-2">
        <label className="grid gap-1 text-xs font-medium">Portfolio category
          <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="rounded-md border px-3 py-2 text-sm">{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select>
        </label>
        <label className="grid gap-1 text-xs font-medium">Photograph
          <input type="file" accept="image/*" onChange={(e) => setFile(e.target.files?.[0] ?? null)} className="rounded-md border p-2 text-sm" />
        </label>
        <label className="grid gap-1 text-xs font-medium">Portfolio title (optional for gallery-only images)
          <input placeholder="e.g. Wedding Guest Reception and Ushering" value={form.event_title} onChange={(e) => setForm({ ...form, event_title: e.target.value })} className="rounded-md border px-3 py-2 text-sm" />
        </label>
        <label className="grid gap-1 text-xs font-medium">Image caption
          <input placeholder="What is happening in this specific photograph?" value={form.caption} onChange={(e) => setForm({ ...form, caption: e.target.value })} className="rounded-md border px-3 py-2 text-sm" />
        </label>
        <label className="grid gap-1 text-xs font-medium sm:col-span-2">Portfolio description (minimum 120 characters to publish a dedicated page)
          <textarea rows={4} placeholder="Describe the actual ushering work demonstrated. Do not add an assumed date, venue or customer detail." value={form.event_description} onChange={(e) => setForm({ ...form, event_description: e.target.value })} className="rounded-md border px-3 py-2 text-sm" />
        </label>
        <label className="grid gap-1 text-xs font-medium">Services demonstrated (comma separated)
          <input placeholder="Guest reception, seating assistance" value={form.services} onChange={(e) => setForm({ ...form, services: e.target.value })} className="rounded-md border px-3 py-2 text-sm" />
        </label>
        <label className="grid gap-1 text-xs font-medium">Image alt text
          <input placeholder="Accurate description of this image" value={form.alt_text} onChange={(e) => setForm({ ...form, alt_text: e.target.value })} className="rounded-md border px-3 py-2 text-sm" />
        </label>
        <button disabled={uploading} className="rounded-md bg-navy px-4 py-3 text-sm font-semibold text-primary-foreground disabled:opacity-50 sm:col-span-2">{uploading ? "Uploading..." : "Upload photograph"}</button>
        <p className="text-xs text-muted-foreground sm:col-span-2">Leave the portfolio title and description empty if this is only a gallery image. A public event page is created only when you supply a real title and a substantive description.</p>
      </form>

      <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
        <div><h2 className="font-display text-xl font-semibold text-navy">Existing photographs — review and enrich</h2><p className="mt-1 text-xs text-muted-foreground">All existing photographs are retained. Add accurate captions, alt text and portfolio details where you know them; no dates or locations are required.</p></div>
        <button type="button" onClick={scanLegacyImages} disabled={scanning} className="rounded-md border border-navy px-4 py-2 text-xs font-semibold text-navy disabled:opacity-50">{scanning ? scanProgress || "Scanning..." : "Scan existing images for similarity"}</button>
      </div>
      <p className="mt-1 text-xs text-muted-foreground">All existing photographs are retained. Add accurate captions, alt text and portfolio details where you know them; no dates or locations are required.</p>
      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {uniqueImages.map((img) => {
          const d = drafts[img.id] ?? toDraft(img);
          return <div key={img.id} className="overflow-hidden rounded-xl border bg-white">
            <img src={img.image_url} alt={d.alt_text || d.caption || img.category} className="aspect-[4/3] w-full object-cover" />
            {img.similarity_review && <div className="bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-800">Possible visual duplicate — review manually. Existing images are preserved.</div>}
            <div className="grid gap-2 p-3">
              <label className="grid gap-1 text-xs">Category<select value={d.category} onChange={(e) => setDraft(img, "category", e.target.value)} className="rounded border px-2 py-1.5 text-sm">{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select></label>
              <label className="grid gap-1 text-xs">Portfolio title<input value={d.event_title} onChange={(e) => setDraft(img, "event_title", e.target.value)} placeholder="Optional" className="rounded border px-2 py-1.5 text-sm" /></label>
              <label className="grid gap-1 text-xs">Image caption<input value={d.caption} onChange={(e) => setDraft(img, "caption", e.target.value)} placeholder="Describe this photograph" className="rounded border px-2 py-1.5 text-sm" /></label>
              <label className="grid gap-1 text-xs">Alt text<input value={d.alt_text} onChange={(e) => setDraft(img, "alt_text", e.target.value)} placeholder="Describe what is visible" className="rounded border px-2 py-1.5 text-sm" /></label>
              <label className="grid gap-1 text-xs">Portfolio description<textarea rows={3} value={d.event_description} onChange={(e) => setDraft(img, "event_description", e.target.value)} placeholder="At least 120 characters to create a page" className="rounded border px-2 py-1.5 text-sm" /></label>
              <label className="grid gap-1 text-xs">Services demonstrated<input value={d.services} onChange={(e) => setDraft(img, "services", e.target.value)} placeholder="Comma separated" className="rounded border px-2 py-1.5 text-sm" /></label>
              <div className="flex gap-2">
                <button onClick={() => save(img)} disabled={savingId === img.id} className="inline-flex flex-1 items-center justify-center gap-2 rounded bg-navy px-3 py-2 text-xs font-semibold text-white disabled:opacity-50"><Save className="h-3.5 w-3.5" />{savingId === img.id ? "Saving..." : "Save details"}</button>
                <button onClick={() => remove(img.id)} aria-label="Delete photograph" className="rounded bg-rose-600 px-3 py-2 text-white"><Trash2 className="h-4 w-4" /></button>
              </div>
            </div>
          </div>;
        })}
        {uniqueImages.length === 0 && <div className="col-span-full rounded-xl border-2 border-dashed p-12 text-center text-muted-foreground">No images yet.</div>}
      </div>
    </AdminLayout>
  );
}
