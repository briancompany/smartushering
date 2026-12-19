import { SITE_URL } from "@/lib/site-config";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery, queryOptions } from "@tanstack/react-query";
import { PublicLayout } from "@/components/PublicLayout";
import { supabase } from "@/integrations/supabase/client";
import { WHATSAPP_URL } from "@/components/WhatsAppButton";

const q = queryOptions({
  queryKey: ["services"],
  queryFn: async () => (await supabase.from("services").select("*").eq("is_active", true).order("display_order")).data ?? [],
});

export const Route = createFileRoute("/services")({
  head: () => ({ meta: [{ title: "Event Ushering Services in Nairobi & Kenya | Smart Ushering KE" }, { name: "description", content: "Explore professional event ushering and guest support in Nairobi and across Kenya, including weddings, corporate functions, conferences, graduations, VIP protocol and brand activations." },
    { property: "og:title", content: "Our Services — Smart Ushering Kenya" },
    { property: "og:description", content: "Wedding ushering, corporate events, VIP guest management, conferences and more across Kenya." },
    { property: "og:type", content: "website" },
      { property: "og:url", content: `${SITE_URL}/services` },
    { name: "twitter:card", content: "summary" },
  ], links: [{ rel: "canonical", href: `${SITE_URL}/services` }] }),
  loader: ({ context }) => context.queryClient.ensureQueryData(q),
  component: Page,
  errorComponent: ({ error }) => <div className="p-8">Couldn't load: {error instanceof Error ? error.message : String(error)}</div>,
});

function Page() {
  const { data: services } = useSuspenseQuery(q);
  return (
    <PublicLayout>
      <section className="gradient-navy py-16 text-primary-foreground">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold">Services</p>
          <h1 className="mt-2 font-display text-4xl font-bold sm:text-5xl">Event Ushering Services for Different Occasions</h1>
          <p className="mt-4 max-w-2xl text-primary-foreground/80">Choose the service that matches your event. Smart Ushering KE provides reliable guest reception, direction and event staffing support, with responsibilities agreed around your programme and venue.</p>
        </div>
      </section>
      <section className="bg-cream py-16">
        <div className="mx-auto grid max-w-7xl gap-6 px-4 sm:grid-cols-2 sm:px-6 lg:grid-cols-3 lg:px-8">
          {services.map((s) => (
            <article key={s.id} className="flex flex-col rounded-2xl border bg-white p-6 shadow-sm">
              <span className="inline-flex h-1 w-10 bg-gold" />
              <h2 className="mt-4 font-display text-xl font-semibold text-navy">{s.title}</h2>
              <p className="mt-2 flex-1 text-sm text-muted-foreground">{s.description}</p>
              <div className="mt-5 flex flex-wrap gap-2">
                <a href={WHATSAPP_URL} target="_blank" rel="noreferrer" className="rounded-md bg-[#25D366] px-3 py-2 text-xs font-semibold text-white">Chat</a>
                <Link to="/contact" className="rounded-md border px-3 py-2 text-xs font-semibold">Request Quote</Link>
                <Link to="/book" className="rounded-md bg-navy px-3 py-2 text-xs font-semibold text-primary-foreground">Book Now</Link>
              </div>
            </article>
          ))}
        </div>
          <div className="mx-auto mt-14 max-w-7xl px-4 sm:px-6 lg:px-8">
            <h2 className="font-display text-2xl font-semibold text-navy">Explore our specialist ushering services</h2>
            <p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground">Explore the dedicated service pages for details about the specific responsibilities and planning information relevant to each type of event.</p>
            <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {[
                ["Wedding ushering", "/services/wedding-ushering", "Guest welcoming, seating guidance and ceremony support."],
                ["Corporate event ushering", "/services/corporate-event-ushering", "Professional reception, attendee direction and event flow."],
                ["Conference ushering", "/services/conference-ushering", "Delegate registration, session-room guidance and seating."],
                ["Graduation ushering", "/services/graduation-ushering", "Guidance for graduates, families and invited guests."],
                ["VIP and protocol ushering", "/services/vip-protocol-ushering", "Reserved seating, formal reception and protocol-led assistance."],
                ["Brand activation ushering", "/services/brand-activation-ushering", "Visitor welcome, queue guidance and promotional event support."],
              ].map(([title, href, description]) => (
                <Link key={href} to={href as any} className="rounded-xl border bg-white p-5 transition-shadow hover:shadow-luxury">
                  <h3 className="font-display text-lg font-semibold text-navy">{title}</h3>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">{description}</p>
                  <span className="mt-4 inline-block text-xs font-semibold text-navy">Explore service →</span>
                </Link>
              ))}
            </div>
          </div>
      </section>
    </PublicLayout>
  );
}
