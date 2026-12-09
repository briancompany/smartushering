import { createFileRoute } from "@tanstack/react-router";
import { createPublicClient } from "@/lib/public-client.server";
import { SITE_URL } from "@/lib/site-config";

const STATIC_PATHS = [
  "/",
  "/services",
  "/services/wedding-ushering",
  "/services/corporate-event-ushering",
  "/services/conference-ushering",
  "/services/graduation-ushering",
  "/services/vip-protocol-ushering",
  "/services/brand-activation-ushering",
  "/pricing",
  "/book",
  "/gallery",
  "/reviews",
  "/guides",
  "/faq",
  "/contact",
];

const xmlEscape = (value: string) =>
  value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async () => {
        const urls = new Set(STATIC_PATHS.map((path) => `${SITE_URL}${path}`));

        try {
          const supabase = createPublicClient();
          const { data, error } = await supabase
            .from("articles")
            .select("slug")
            .eq("is_published", true)
            .order("published_at", { ascending: false })
            .limit(100);

          if (!error) {
            for (const article of data ?? []) {
              if (article.slug) urls.add(`${SITE_URL}/guides/${encodeURIComponent(article.slug)}`);
            }
          }
          const { data: portfolioRows, error: portfolioError } = await supabase
            .from("gallery_images")
            .select("event_slug,event_description")
            .not("event_slug", "is", null)
            .not("event_description", "is", null)
            .limit(1000);
          if (!portfolioError) {
            for (const row of portfolioRows ?? []) {
              if (row.event_slug && row.event_description && row.event_description.length >= 120) {
                urls.add(`${SITE_URL}/events/${encodeURIComponent(row.event_slug)}`);
              }
            }
          }
        } catch {
          // Keep static URLs available if dynamic content tables are temporarily unavailable.
        }

        const locs = [...urls].map((url) => `  <url><loc>${xmlEscape(url)}</loc></url>`);
        const xml = [
          '<?xml version="1.0" encoding="UTF-8"?>',
          '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
          ...locs,
          "</urlset>",
        ].join("\n");

        return new Response(xml, {
          headers: {
            "Content-Type": "application/xml; charset=utf-8",
            "Cache-Control": "public, max-age=3600",
          },
        });
      },
    },
  },
});
