-- Phase 2: event portfolio metadata and SEO-ready image descriptions.
-- Existing gallery rows are preserved. We intentionally do not invent event dates,
-- locations, client identities, titles or descriptions for legacy uploads.

ALTER TABLE public.gallery_images
  ADD COLUMN IF NOT EXISTS event_title text,
  ADD COLUMN IF NOT EXISTS event_slug text,
  ADD COLUMN IF NOT EXISTS event_description text,
  ADD COLUMN IF NOT EXISTS services_demonstrated text[] NOT NULL DEFAULT '{}'::text[],
  ADD COLUMN IF NOT EXISTS alt_text text;

CREATE INDEX IF NOT EXISTS idx_gallery_images_event_slug
  ON public.gallery_images (event_slug)
  WHERE event_slug IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_gallery_images_event_published
  ON public.gallery_images (event_slug, display_order DESC)
  WHERE event_slug IS NOT NULL AND event_description IS NOT NULL;

COMMENT ON COLUMN public.gallery_images.event_title IS
  'Portfolio showcase title; not a customer booking or scheduled event record.';
COMMENT ON COLUMN public.gallery_images.event_description IS
  'Accurate description of the ushering work demonstrated by the portfolio photographs.';
COMMENT ON COLUMN public.gallery_images.services_demonstrated IS
  'Services visibly demonstrated by this portfolio example; no booking date or location.';
COMMENT ON COLUMN public.gallery_images.alt_text IS
  'Accurate, image-specific alternative text. May be completed for legacy images in admin.';
