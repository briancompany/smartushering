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


-- Publish genuinely useful evergreen planning guides. These contain no invented
-- customer, event-date or venue claims and are safe to re-run.
INSERT INTO public.articles (slug, title, excerpt, body, author, is_published, published_at)
SELECT v.slug, v.title, v.excerpt, v.body, 'Smart Ushering Team', true, now()
FROM (VALUES
(
  'how-to-plan-event-guest-reception',
  'How to Plan Guest Reception for an Event',
  'A practical guide to planning a welcoming arrival, clear guest directions and an organised reception experience.',
  $guide1$A good guest reception begins before the first guest arrives. The organiser should decide how guests will enter, who will welcome them, where they should go next and who can answer questions. Ushers help put that plan into practice.

Start with the guest journey
Walk through the experience from the guest''s point of view. Consider the approach to the entrance, the welcome point, registration if required, the route to the main event area and the location of important facilities. Identify places where guests may hesitate or where queues could form.

Prepare clear instructions
Create a short event brief that explains the programme, entrances, seating areas, reserved sections, registration process and the person responsible for decisions. If the plan changes, identify who will communicate the update to the ushering team.

Plan the reception roles
Depending on the event, responsibilities may include welcoming guests, checking names against a list supplied by the organiser, directing guests, assisting with seating and referring questions to the right event representative. Avoid giving every usher every responsibility; clear role allocation makes support more consistent.

Make information easy to find
Use clear signs where appropriate and ensure the team knows the names of rooms, areas and key contacts. If guests have accessibility needs, agree the appropriate route and assistance in advance.

Brief the team before opening
Share the event schedule, role assignments, escalation contact and any special instructions. Allow time for the team to understand the layout and ask questions before guests arrive.

Review after the event
Ask the organiser what worked well and where guests needed more help. This feedback can improve future reception plans.

How professional ushers can help
Professional ushers can support the organiser by welcoming guests, giving directions, assisting with registration or seating where requested and helping maintain an orderly guest experience. The exact responsibilities should always be agreed in the event brief.$guide1$
),
(
  'how-many-event-ushers-do-i-need',
  'How Many Ushers Does an Event Need?',
  'Understand the practical factors that determine ushering team size instead of relying on a one-size-fits-all ratio.',
  $guide2$There is no single usher-to-guest ratio that works for every event. The right team size depends on what guests need help with, how the venue is arranged and how the programme is organised.

Consider the guest count
The number of expected guests is a starting point, not the only deciding factor. A small event with several separate entrances or reserved seating areas may need more points of assistance than a larger event with one straightforward arrival route.

Look at the venue layout
Count the entrances, registration points, rooms, levels and important decision points. Consider the distance between areas and whether guests will need guidance in more than one place at the same time.

List the responsibilities
Welcoming, registration, directing guests, seating assistance, queue guidance and protocol support are different tasks. If one person is expected to cover several distant areas, guests may be left without help. Assign roles according to the actual work.

Consider the programme
Events with several sessions, guest arrivals at different times or movement between rooms may need coverage across more of the programme. A single arrival period followed by a seated presentation has different needs.

Allow for special arrangements
Reserved seating, VIP reception, accessibility assistance, separate guest groups and controlled access can affect staffing requirements. The organiser should explain these needs when requesting a quote.

Prepare a simple staffing brief
Share the expected attendance, venue layout, number of entrances and rooms, programme outline and the tasks you want the ushers to perform. This gives the ushering provider enough context to discuss a suitable team.

The useful question is not only how many guests will attend. It is where support is needed, when it is needed and what each usher will be responsible for.$guide2$
),
(
  'conference-registration-and-delegate-flow-checklist',
  'Conference Registration and Delegate Flow Checklist',
  'A checklist for planning delegate arrival, registration, session directions, seating and movement between conference areas.',
  $guide3$Conference registration works best when the organiser has agreed the process before delegates arrive. A clear plan helps the registration team and ushers give consistent information.

Before the conference
Confirm the official event name, venue access arrangements, registration opening time, session rooms and the person responsible for programme changes. Prepare the delegate list or check-in process and decide how badges or materials will be distributed.

Organise the arrival area
Make the registration point easy to identify. If there are separate lines for speakers, delegates, exhibitors or invited guests, label them clearly and brief the team on who belongs in each group.

Prepare room directions
Use consistent room names on signs, schedules and staff briefings. Give ushers an approved room map and identify routes to restrooms, refreshments and other facilities that delegates may ask about.

Plan session transitions
If sessions run in parallel, make sure the team knows which session is in which room and when the next session begins. Agree how late arrivals should be directed without disrupting a presentation.

Keep a clear escalation route
Ushers should know which conference organiser can resolve registration problems, missing names, programme questions or access issues. They should not be expected to make decisions outside their brief.

After the conference
Collect feedback on queues, unclear directions, room changes and common delegate questions. Use these observations to improve the next event.

Where professional ushers fit
An ushering team can welcome delegates, direct them to registration, guide them to session rooms and assist with seating according to the organiser''s plan. The organiser remains responsible for the registration data, event programme and official attendee communications.$guide3$
),
(
  'wedding-guest-seating-and-arrival-plan',
  'Wedding Guest Arrival and Seating: A Planning Guide',
  'Plan the guest arrival journey, seating instructions and ushering brief for a smooth wedding celebration.',
  $guide4$Wedding guests may arrive in groups, come from different directions or need help finding the ceremony and reception areas. A simple arrival and seating plan helps everyone understand where to go.

Map the guest journey
Decide where guests should arrive, where they will be welcomed and how they will reach the ceremony or reception area. If the ceremony and reception use different spaces, plan how guests will be directed between them.

Agree the seating arrangements
Prepare the seating plan before briefing ushers. Identify reserved seats, family sections, accessible seating and any areas that should remain available for late arrivals. Make sure the person approving seating changes is known to the team.

Share the right information
Ushers need the event programme, venue layout, names of key contacts and clear instructions about how to handle questions. If seating is assigned, provide the approved information in a format the organiser is comfortable sharing.

Consider guest assistance
Think about elderly guests, guests with mobility needs, families with children and visitors unfamiliar with the venue. Agree how the team should offer assistance while respecting each guest''s preferences.

Coordinate the ceremony transition
Decide when guests should be seated, how late arrivals should be handled and who will signal the team when the ceremony is about to begin. For a separate reception, explain the route and timing.

What to share when requesting ushering services
Provide your wedding date, location, estimated guest numbers, venue layout if available, and the specific tasks you want the ushers to handle. These are details for your booking enquiry; they are not fixed details of a Smart Ushering portfolio example.

A prepared ushering team can help welcome guests, guide them to their seats and support the guest experience according to the couple''s arrangements.$guide4$
)
) AS v(slug, title, excerpt, body)
WHERE NOT EXISTS (SELECT 1 FROM public.articles a WHERE a.slug = v.slug);

-- Add practical FAQ entries without duplicating existing questions.
INSERT INTO public.faqs (question, answer, display_order, is_active)
SELECT v.question, v.answer, v.display_order, true
FROM (VALUES
('What information should I provide when booking ushers?', 'Share your event type, date, location, estimated guest numbers and the tasks you need help with. If available, a venue layout or programme can help us understand the arrangement.', 10),
('Do you have fixed event dates or venues?', 'No. Smart Ushering provides ushering services according to each customer''s requested event date and location. These details are discussed during the enquiry and booking process.', 11),
('Can I request ushers for a wedding?', 'Yes. We can discuss guest welcoming, seating assistance, guest direction and other responsibilities based on your wedding arrangements.', 12),
('Can ushers assist with conference registration?', 'Yes. Registration support and delegate direction can be discussed as part of your conference brief. The organiser provides the registration process and attendee information.', 13),
('How do you determine the number of ushers needed?', 'It depends on guest numbers, venue layout, entrances, programme flow and the responsibilities assigned to the team. Share these details so we can discuss an appropriate arrangement.', 14),
('Can I enquire about a photograph in your portfolio?', 'Yes. Use the WhatsApp enquiry link beside the photograph. It includes a reference to the exact image so our team can understand which example you are asking about.', 15),
('Do you provide services outside Nairobi?', 'Share the location of your event when enquiring. We can discuss the arrangements and any applicable transport considerations for your requested location.', 16),
('How do I get pricing?', 'Visit the pricing page for the current packages and charges, or contact us with your event requirements for a quote based on your arrangements.', 17)
) AS v(question, answer, display_order)
WHERE NOT EXISTS (SELECT 1 FROM public.faqs f WHERE lower(f.question) = lower(v.question));

ALTER TABLE public.gallery_images
  ADD COLUMN IF NOT EXISTS visual_hash text,
  ADD COLUMN IF NOT EXISTS similarity_review boolean NOT NULL DEFAULT false;

COMMENT ON COLUMN public.gallery_images.visual_hash IS
  '64-bit average-hash fingerprint used only to flag visually similar portfolio uploads for human review.';
COMMENT ON COLUMN public.gallery_images.similarity_review IS
  'True when a new upload resembles another stored image; review manually and preserve existing images unless an administrator decides otherwise.';

-- Give legacy photographs a truthful fallback description based only on their
-- existing category. Admins can replace this with a more precise visual description.
UPDATE public.gallery_images
SET alt_text = category || ' event ushering photograph by Smart Ushering'
WHERE alt_text IS NULL OR btrim(alt_text) = '';
