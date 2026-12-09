import { SITE_URL } from "@/lib/site-config";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery, queryOptions } from "@tanstack/react-query";
import { useState } from "react";
import { MessageCircle, ArrowUpRight } from "lucide-react";
import { PublicLayout } from "@/components/PublicLayout";
import { supabase } from "@/integrations/supabase/client";

const CATEGORIES = ["All", "Weddings", "Conferences", "Corporate Events", "Graduations", "VIP Events", "Funerals", "Brand Activations"];
const q = queryOptions({
  queryKey: ["gallery"],
  queryFn: async () => {
    const { data, error } = await supabase.from("gallery_images").select("*").order("display_order", { ascending: false });
    if (error) throw new Error(error.message);
    return data ?? [];
  },
});

export const Route = createFileRoute("/gallery")({
  head: () => ({ meta: [
    { title: "Event Ushering Portfolio — Smart Ushering Kenya" },
    { name: "description", content: "Explore Smart Ushering's wedding, conference, corporate and VIP event ushering portfolio. View examples of guest reception, registration and guest assistance." },
    { property: "og:title", content: "Event Ushering Portfolio — Smart Ushering Kenya" },
    { property: "og:description", content: "Real portfolio photographs showing professional guest reception, event ushering and guest management services." },
    { property: "og:type", content: "website" },
    { property: "og:url", content: `${SITE_URL}/gallery` },
    { name: "twitter:card", content: "summary_large_image" },
  ], links: [{ rel: "canonical", href: `${SITE_URL}/gallery` }] }),
  loader: ({ context }) => context.queryClient.ensureQueryData(q),
  component: Page,
  errorComponent: ({ error }) => <div className="p-8">{error instanceof Error ? error.message : String(error)}</div>,
});

function Page() {
  const { data } = useSuspenseQuery(q);
  const [cat, setCat] = useState("All");
  const uniqueImages = Array.from(new Map(data.map((image) => [image.image_url, image])).values());
  const filtered = cat === "All" ? uniqueImages : uniqueImages.filter((i) => i.category === cat);
  return (
    <PublicLayout>
      <section className="gradient-navy py-14 text-primary-foreground">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold">Our work</p>
          <h1 className="font-display text-4xl font-bold sm:text-5xl">Event Ushering Portfolio</h1>
          <p className="mt-3 max-w-3xl text-primary-foreground/80">Explore examples of how Smart Ushering welcomes guests, supports registration, assists with seating and helps event organisers deliver an organised guest experience.</p>
        </div>
      </section>
      <section className="bg-cream py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((c) => <button key={c} onClick={() => setCat(c)} className={`rounded-full px-4 py-1.5 text-xs font-semibold ${cat === c ? "bg-navy text-primary-foreground" : "bg-white text-foreground border"}`}>{c}</button>)}
          </div>
          {filtered.length === 0 ? (
            <div className="mt-12 rounded-2xl border-2 border-dashed bg-white p-16 text-center text-muted-foreground"><p>No images yet for this category.</p></div>
          ) : (
            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {filtered.map((img) => {
                const title = img.event_title || img.caption || `${img.category} Ushering`;
                const alt = img.alt_text || img.caption || `${img.category} event ushering photograph by Smart Ushering`;
                const message = [
                  "Hello Smart Ushering, I saw this photograph on your website and would like to enquire about similar ushering services for my event.",
                  "",
                  `Photograph reference: ${title}`,
                  `Exact image: ${img.image_url}`,
                  img.event_slug ? `Portfolio page: ${SITE_URL}/events/${img.event_slug}` : `Gallery page: ${SITE_URL}/gallery`,
                  "",
                  "Please share your packages, pricing and what information you need about my event.",
                ].join("\n");
                const whatsapp = `https://wa.me/254112836281?text=${encodeURIComponent(message)}`;
                return (
                  <figure key={img.id} className="overflow-hidden rounded-xl bg-white shadow-sm">
                    <a href={img.image_url} target="_blank" rel="noreferrer" aria-label={`Open original photograph: ${alt}`} className="block">
                      <img src={img.image_url} alt={alt} loading="lazy" className="aspect-[4/3] w-full object-cover transition-transform duration-300 hover:scale-[1.02]" />
                    </a>
                    <figcaption className="grid gap-3 p-4">
                      <div>
                        <h2 className="font-display text-base font-semibold text-navy">{title}</h2>
                        {img.caption && <p className="mt-1 text-xs leading-5 text-muted-foreground">{img.caption}</p>}
                      </div>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        {img.event_slug ? <Link to="/events/$slug" params={{ slug: img.event_slug }} className="inline-flex items-center gap-1 text-xs font-semibold text-navy hover:underline">View portfolio <ArrowUpRight className="h-3.5 w-3.5" /></Link> : <span className="text-[11px] text-muted-foreground">{img.category}</span>}
                        <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-full bg-[#25D366] px-3 py-2 text-xs font-semibold text-white" aria-label={`Enquire about this exact photograph: ${title}`}><MessageCircle className="h-4 w-4" /> Enquire about this photo</a>
                      </div>
                    </figcaption>
                  </figure>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </PublicLayout>
  );
}
