import { SITE_URL } from "@/lib/site-config";
import { createFileRoute, Link } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { ArrowLeft, MessageCircle } from "lucide-react";
import { PublicLayout } from "@/components/PublicLayout";
import { supabase } from "@/integrations/supabase/client";

type PortfolioImage = {
  id: string;
  category: string;
  image_url: string;
  caption: string | null;
  alt_text: string | null;
  event_title: string | null;
  event_slug: string | null;
  event_description: string | null;
  services_demonstrated: string[] | null;
};

const portfolioQuery = (slug: string) => queryOptions({
  queryKey: ["portfolio-event", slug],
  queryFn: async () => {
    const { data, error } = await supabase.from("gallery_images").select("*").eq("event_slug", slug).not("event_description", "is", null).order("display_order", { ascending: false });
    if (error) throw new Error(error.message);
    const rows = (data ?? []) as PortfolioImage[];
    if (!rows.length || !rows[0].event_title || !rows[0].event_description || rows[0].event_description.length < 120) throw new Error("Portfolio page not found");
    return rows;
  },
});

export const Route = createFileRoute("/events/$slug")({
  head: ({ loaderData }: { loaderData?: PortfolioImage[] }) => {
    const first = loaderData?.[0];
    const title = first?.event_title ?? "Event Ushering Portfolio";
    const description = first?.event_description?.slice(0, 300) ?? "Examples of professional event ushering and guest management by Smart Ushering Kenya.";
    return {
      meta: [
        { title: `${title} — Smart Ushering Kenya` },
        { name: "description", content: description },
        { name: "robots", content: first ? "index,follow,max-image-preview:large" : "noindex,follow" },
        { property: "og:title", content: `${title} — Smart Ushering Kenya` },
        { property: "og:description", content: description },
        { property: "og:type", content: "article" },
        { property: "og:url", content: first?.event_slug ? `${SITE_URL}/events/${first.event_slug}` : SITE_URL },
        ...(first?.image_url ? [{ property: "og:image", content: first.image_url }] : []),
        { name: "twitter:card", content: "summary_large_image" },
      ],
      links: first?.event_slug ? [{ rel: "canonical", href: `${SITE_URL}/events/${first.event_slug}` }] : [],
      scripts: first ? [{
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: title,
          description,
          url: `${SITE_URL}/events/${first.event_slug}`,
          mainEntity: (loaderData ?? []).map((image) => ({
            "@type": "ImageObject",
            contentUrl: image.image_url,
            name: image.alt_text || image.caption || title,
            caption: image.caption || undefined,
          })),
        }),
      }] : [],
    };
  },
  loader: ({ params, context }) => context.queryClient.ensureQueryData(portfolioQuery(params.slug)),
  component: Page,
  errorComponent: () => <PublicLayout><div className="mx-auto max-w-2xl px-4 py-20 text-center"><h1 className="font-display text-2xl font-semibold text-navy">Portfolio page not found</h1><p className="mt-3 text-sm text-muted-foreground">This portfolio example may have been unpublished or updated.</p><Link to="/gallery" className="mt-6 inline-flex items-center gap-2 rounded-md bg-navy px-5 py-3 text-sm font-semibold text-white"><ArrowLeft className="h-4 w-4" /> Back to gallery</Link></div></PublicLayout>,
});

function Page() {
  const { slug } = Route.useParams();
  const images = useSuspenseQuery(portfolioQuery(slug)).data;
  const first = images[0];
  const title = first.event_title ?? "Event Ushering Portfolio";
  const description = first.event_description ?? "";
  const services = Array.from(new Set(images.flatMap((image) => image.services_demonstrated ?? [])));
  return (
    <PublicLayout>
      <article className="bg-cream">
        <header className="gradient-navy py-14 text-primary-foreground">
          <div className="mx-auto max-w-5xl px-4 sm:px-6">
            <Link to="/gallery" className="inline-flex items-center gap-2 text-xs text-primary-foreground/75 hover:text-white"><ArrowLeft className="h-4 w-4" /> All portfolio photographs</Link>
            <p className="mt-6 text-xs font-semibold uppercase tracking-[0.2em] text-gold">{first.category} ushering portfolio</p>
            <h1 className="mt-2 max-w-4xl font-display text-3xl font-bold sm:text-5xl">{title}</h1>
            <p className="mt-5 max-w-3xl text-base leading-7 text-primary-foreground/85">{description}</p>
          </div>
        </header>
        <div className="mx-auto grid max-w-5xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-[minmax(0,1fr)_280px]">
          <div>
            <h2 className="font-display text-2xl font-semibold text-navy">Photographs from this portfolio</h2>
            <p className="mt-2 text-sm text-muted-foreground">Each photograph has its own enquiry reference, so you can tell us exactly which example caught your attention.</p>
            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              {images.map((image) => {
                const imageTitle = image.caption || image.alt_text || title;
                const message = [
                  "Hello Smart Ushering, I saw this photograph in your portfolio and would like to enquire about similar ushering services for my event.",
                  "",
                  `Portfolio reference: ${title}`,
                  `Photograph reference: ${imageTitle}`,
                  `Exact image URL: ${image.image_url}`,
                  `Portfolio page: ${SITE_URL}/events/${slug}`,
                  "",
                  "Please share your packages, pricing and what details you need from me about my event.",
                ].join("\n");
                return <figure key={image.id} className="overflow-hidden rounded-xl border bg-white">
                  <a href={image.image_url} target="_blank" rel="noreferrer"><img src={image.image_url} alt={image.alt_text || image.caption || `${first.category} ushering photograph by Smart Ushering`} loading="lazy" className="aspect-[4/3] w-full object-cover" /></a>
                  {image.caption && <figcaption className="p-3 text-xs text-muted-foreground">{image.caption}</figcaption>}
                  <div className="px-3 pb-3"><a href={`https://wa.me/254112836281?text=${encodeURIComponent(message)}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full bg-[#25D366] px-4 py-2 text-xs font-semibold text-white"><MessageCircle className="h-4 w-4" /> Enquire about this photo</a></div>
                </figure>;
              })}
            </div>
          </div>
          <aside className="h-fit rounded-2xl border bg-white p-6">
            <h2 className="font-display text-lg font-semibold text-navy">Services demonstrated</h2>
            {services.length ? <ul className="mt-4 space-y-2 text-sm text-muted-foreground">{services.map((service) => <li key={service}>• {service}</li>)}</ul> : <p className="mt-3 text-sm text-muted-foreground">This portfolio example demonstrates Smart Ushering's {first.category.toLowerCase()} support.</p>}
            <div className="mt-6 border-t pt-5">
              <h3 className="font-display text-base font-semibold text-navy">Planning an event?</h3>
              <p className="mt-2 text-xs leading-5 text-muted-foreground">Tell us your event date, location and ushering requirements when you enquire. We provide services according to each customer's arrangements.</p>
              <Link to="/book" className="mt-4 block rounded-md bg-navy px-4 py-3 text-center text-sm font-semibold text-white">Request a booking</Link>
            </div>
          </aside>
        </div>
      </article>
    </PublicLayout>
  );
}
