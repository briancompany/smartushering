import { SITE_URL } from "@/lib/site-config";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery, queryOptions } from "@tanstack/react-query";
import { useState } from "react";
import { Check, Download, Send } from "lucide-react";
import { toast } from "sonner";
import { PublicLayout } from "@/components/PublicLayout";
import { RateCardPreview, type RateCardPackage } from "@/components/RateCardPreview";
import { supabase } from "@/integrations/supabase/client";

const q = queryOptions({
  queryKey: ["pricing"],
  queryFn: async () => {
    const [pkgs, settings] = await Promise.all([
      supabase.from("pricing_packages").select("*").order("display_order"),
      supabase.from("site_settings").select("*").in("key", ["transport_nairobi_kes"]),
    ]);
    return { packages: (pkgs.data ?? []) as unknown as RateCardPackage[], transport: settings.data?.find((s) => s.key === "transport_nairobi_kes")?.value ?? "200" };
  },
});

export const Route = createFileRoute("/pricing")({
  head: () => ({ meta: [{ title: "Event Ushering Packages & Prices in Kenya | Smart Ushering KE" }, { name: "description", content: "Explore Smart Ushering KE event ushering packages and per-usher rates for weddings, corporate events, conferences and VIP functions in Nairobi and across Kenya. Request a tailored quotation for your event." },
    { property: "og:title", content: "Pricing — Smart Ushering Kenya" },
    { property: "og:description", content: "Transparent per-usher pricing for weddings, corporate and VIP events across Kenya." },
    { property: "og:type", content: "website" },
      { property: "og:url", content: `${SITE_URL}/pricing` },
    { name: "twitter:card", content: "summary" },
  ], links: [{ rel: "canonical", href: `${SITE_URL}/pricing` }] }),
  loader: ({ context }) => context.queryClient.ensureQueryData(q),
  component: Page,
  errorComponent: ({ error }) => <div className="p-8">Couldn't load: {error instanceof Error ? error.message : String(error)}</div>,
});

function Page() {
  const { data } = useSuspenseQuery(q);
  const [showRateCard, setShowRateCard] = useState(false);

  return (
    <PublicLayout>
      <section className="gradient-navy py-16 text-primary-foreground">
        <div className="mx-auto max-w-7xl px-4 text-center sm:px-6 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold">Pricing</p>
          <h1 className="mt-2 font-display text-4xl font-bold sm:text-5xl">Event Ushering Packages & Prices in Kenya</h1>
          <p className="mt-4 text-primary-foreground/80">Clear per-usher rates to help you plan your event staffing budget.</p>
          <p className="mx-auto mt-3 max-w-2xl text-sm leading-6 text-primary-foreground/75">Compare the available packages below and use the displayed rates as a planning guide. Your final quotation is based on the number of ushers, hours or schedule required, event responsibilities, location and any special instructions. Share your event date, venue or location and requirements so we can confirm the appropriate arrangement.</p>
        </div>
      </section>
      <section className="bg-cream py-16">
        <div className="mx-auto grid max-w-6xl gap-6 px-4 md:grid-cols-3 sm:px-6 lg:px-8">
          {data.packages.map((p, i) => (
            <div key={p.id} className={`rounded-2xl border bg-white p-8 shadow-sm ${i === 2 ? "border-gold shadow-luxury" : ""}`}>
              {i === 2 && <span className="mb-3 inline-block rounded-full bg-gold px-3 py-1 text-xs font-semibold text-gold-foreground">Premium</span>}
              <h2 className="font-display text-xl font-semibold text-navy">{p.name}</h2>
              <div className="mt-4">
                <span className="font-display text-4xl font-bold text-navy">KES {p.price_kes.toLocaleString()}</span>
                <span className="ml-2 text-sm text-muted-foreground">/ usher</span>
              </div>
              <p className="mt-3 text-sm text-muted-foreground">{p.description}</p>
              <ul className="mt-6 space-y-2 text-sm">
                {(Array.isArray(p.features) ? p.features.filter((f): f is string => typeof f === "string") : []).map((f) => (
                  <li key={f} className="flex items-center gap-2"><Check className="h-4 w-4 text-gold" />{f}</li>
                ))}
              </ul>
              <Link to="/book" className="mt-8 block rounded-md bg-navy py-3 text-center text-sm font-semibold text-primary-foreground hover:opacity-90">Book this package</Link>
            </div>
          ))}
        </div>
        <div className="mx-auto mt-10 max-w-4xl rounded-2xl border bg-white p-6">
          <h2 className="font-display text-lg font-semibold text-navy">What determines the cost of hiring event ushers?</h2>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">Your quotation is prepared around the actual work involved, not just the guest count. Key considerations include the number of ushers required, event duration and schedule, guest reception points, registration or accreditation duties, seating and room guidance, programme transitions, VIP or protocol responsibilities and the event location. Transport is considered separately according to the location and agreed arrangements.</p>
        </div>
        <div className="mx-auto mt-12 max-w-4xl rounded-2xl border bg-white p-8">
          <h3 className="font-display text-lg font-semibold text-navy">Other Event Arrangements</h3>
          <ul className="mt-3 grid gap-2 text-sm text-muted-foreground sm:grid-cols-2">
            <li>• KES {data.transport} transport per usher within Nairobi (paid by host)</li>
            <li>• Outside Nairobi: transport agreed during booking (paid by host)</li>
            <li>• Host provides lunch for all ushers</li>
            <li>• Host specifies number of ushers required</li>
          </ul>
        </div>
        <div className="mx-auto mt-12 grid max-w-5xl gap-6 px-4 sm:px-0 md:grid-cols-2">
          <div className="rounded-2xl border bg-white p-8 shadow-sm">
            <h3 className="font-display text-lg font-semibold text-navy">Download the rate card</h3>
            <p className="mt-2 text-sm text-muted-foreground">Review the current package rates and listed arrangements in one convenient PDF. The rate card is generated from the live package information shown on this page.</p>
            <button
              onClick={() => setShowRateCard(true)}
              className="mt-5 inline-flex items-center gap-2 rounded-md bg-navy px-5 py-3 text-sm font-semibold text-primary-foreground hover:opacity-90"
            >
              <Download className="h-4 w-4" /> View & download rate card
            </button>
          </div>
          <RateCardLeadForm />
        </div>
      </section>
      {showRateCard && <RateCardPreview packages={data.packages} transport={data.transport} onClose={() => setShowRateCard(false)} />}
    </PublicLayout>
  );
}

function RateCardLeadForm() {
  const [form, setForm] = useState({ full_name: "", phone: "", email: "" });
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    const { error } = await supabase.from("leads").insert({
      full_name: form.full_name.trim(),
      phone: form.phone.trim(),
      email: form.email.trim() || null,
      source: "rate_card_page",
    });
    setBusy(false);
    if (error) { toast.error("Could not send your request. Please try again."); return; }
    setSent(true);
    toast.success("Request received — we'll send the rate card shortly.");
  };

  return (
    <div className="rounded-2xl border bg-white p-8 shadow-sm">
      <h3 className="font-display text-lg font-semibold text-navy">Request the current rate card</h3>
      <p className="mt-2 text-sm text-muted-foreground">Leave your contact details if you would like our team to follow up with the current rate card or discuss an event quotation.</p>
      {sent ? (
        <p className="mt-4 rounded-md bg-gold/10 p-4 text-sm text-navy">Thank you! We'll reach out shortly with the rate card. You can also download it instantly from the button beside this form.</p>
      ) : (
        <form onSubmit={submit} className="mt-4 grid gap-3">
          <input required placeholder="Full name" className="input" value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} />
          <input required type="tel" placeholder="Phone (WhatsApp preferred)" className="input" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          <input type="email" placeholder="Email (optional)" className="input" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          <button disabled={busy} className="inline-flex items-center justify-center gap-2 rounded-md bg-gold py-3 text-sm font-semibold text-gold-foreground hover:opacity-90 disabled:opacity-60">
            <Send className="h-4 w-4" /> {busy ? "Sending…" : "Send me the rate card"}
          </button>
        </form>
      )}
      <style>{`.input{width:100%;border:1px solid var(--color-border);border-radius:0.5rem;padding:0.625rem 0.75rem;font-size:0.875rem;background:white}`}</style>
    </div>
  );
}
