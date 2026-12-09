import { createFileRoute } from "@tanstack/react-router";
import { createPublicClient } from "@/lib/public-client.server";
import { SITE_URL } from "@/lib/site-config";

const xmlEscape = (value: string) => value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");

export const Route = createFileRoute("/image-sitemap.xml")({
  server: {
    handlers: {
      GET: async () => {
        let entries: string[] = [];
        try {
          const supabase = createPublicClient();
          const { data, error } = await supabase.from("gallery_images")
            .select("image_url,alt_text,caption,category,event_slug,event_description")
            .order("display_order", { ascending: false }).limit(1000);
          if (!error) {
            const seen = new Set<string>();
            entries = (data ?? []).filter((image) => {
              if (!image.image_url || seen.has(image.image_url)) return false;
              seen.add(image.image_url);
              return true;
            }).map((image) => {
              const page = image.event_slug && image.event_description && image.event_description.length >= 120
                ? `${SITE_URL}/events/${encodeURIComponent(image.event_slug)}`
                : `${SITE_URL}/gallery`;
              const title = image.alt_text || image.caption || `${image.category} event ushering photograph`;
              return `  <url><loc>${xmlEscape(page)}</loc><image:image><image:loc>${xmlEscape(image.image_url)}</image:loc><image:title>${xmlEscape(title)}</image:title></image:image></url>`;
            });
          }
        } catch {
          // Return a valid empty image sitemap if the gallery table is temporarily unavailable.
        }
        const xml = [
          '<?xml version="1.0" encoding="UTF-8"?>',
          '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">',
          ...entries,
          '</urlset>',
        ].join("\n");
        return new Response(xml, {
          headers: { "Content-Type": "application/xml; charset=utf-8", "Cache-Control": "public, max-age=3600" },
        });
      },
    },
  },
});
