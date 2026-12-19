import { SITE_URL } from "@/lib/site-config";
import { createFileRoute, Link } from "@tanstack/react-router";
import { MessageCircle, ArrowLeft } from "lucide-react";
import { PublicLayout } from "@/components/PublicLayout";

const SERVICE_PAGES = {
  "wedding-ushering": {
    title: "Wedding Ushers in Nairobi & Kenya | Smart Ushering KE",
    description: "Book professional wedding ushers in Nairobi and across Kenya for guest reception, seating guidance and ceremony-to-reception transitions. Request an affordable wedding ushering quotation based on your plans.",
    intro: "A wedding brings together guests who may be unfamiliar with the venue, seating arrangements or programme. A well-briefed ushering team gives guests a helpful point of contact and supports the couple, family and event organisers.",
    sections: [
      ["Welcoming and receiving guests", "Ushers can welcome arriving guests, offer directions and help them understand where to go next. A warm first interaction helps guests feel expected and supported."],
      ["Seating and guest direction", "Depending on the couple's plan, ushers can guide guests to designated seating, help keep access routes clear and direct guests who need assistance."],
      ["Ceremony and reception support", "The organiser can brief ushers on the programme, key transitions and areas where guests may need guidance. The team works to those instructions rather than assuming a fixed event schedule."],
      ["Planning your wedding ushering", "When requesting a quote, share your wedding date, venue or location, estimated guest numbers and the tasks you want the ushers to handle. Smart Ushering can then discuss the team and package suited to your arrangements."]
    ],
    questions: ["How many ushers should I book?", "Can ushers work at my chosen venue?", "What should I share when requesting a wedding ushering quote?"]
  },
  "corporate-event-ushering": {
    title: "Corporate Event Ushers & Staffing in Kenya | Smart Ushering KE",
    description: "Professional corporate event ushers in Nairobi and Kenya support business functions with guest reception, attendee direction, registration assistance and coordinated movement between event areas.",
    intro: "Corporate functions need a professional welcome and clear guest information. Ushers help attendees know where to register, where sessions are taking place and whom to approach for assistance.",
    sections: [
      ["Guest reception", "Ushers welcome attendees, provide directions and help create a consistent arrival experience for staff, clients, partners and invited guests."],
      ["Registration and attendee guidance", "Where required, the team can assist with registration desks, attendee lists, badges or directing guests to the correct area. The organiser provides the registration process and briefing."],
      ["Room and programme transitions", "Ushers can help guide attendees between meeting rooms, sessions, refreshment areas and other designated spaces according to the event plan."],
      ["Requesting corporate event support", "Tell us the event date, location, expected attendance, programme format and the support you need. We will discuss the appropriate ushering arrangement."]
    ],
    questions: ["Can ushers assist with registration?", "Can you support a multi-session programme?", "What information is needed for a corporate quote?"]
  },
  "conference-ushering": {
    title: "Conference Ushers & Registration Support in Nairobi | Smart Ushering KE",
    description: "Conference ushering and registration support in Nairobi and across Kenya, helping delegates find check-in points, session rooms, seating and event facilities.",
    intro: "Conferences often involve several sessions, different attendee groups and a programme that changes throughout the day. Clear directions and a prepared ushering team help delegates move through the experience with less confusion.",
    sections: [
      ["Delegate arrival and registration", "Ushers can welcome delegates, point them to registration and explain where to collect event materials when these are provided by the organiser."],
      ["Session-room direction", "A briefing can cover room names, session tracks, reserved areas and accessibility routes so delegates receive consistent directions."],
      ["Seating and venue flow", "Ushers can guide attendees to available or designated seating and help maintain clear movement around entrances and session spaces."],
      ["Planning conference ushering", "Share the conference date, venue, estimated delegates, number of rooms, registration requirements and programme outline when requesting a quote."]
    ],
    questions: ["Can ushers guide delegates between rooms?", "Can the team assist at registration?", "What details should conference organisers prepare?"]
  },
  "graduation-ushering": {
    title: "Graduation Event Ushers in Kenya | Smart Ushering KE",
    description: "Graduation event ushers in Kenya help institutions welcome graduates, families and invited guests, guide seating groups and support orderly ceremony movement.",
    intro: "Graduation ceremonies bring together graduates, families, academic staff and invited guests. Clear guest direction is especially useful when different groups have separate arrival or seating arrangements.",
    sections: [
      ["Welcoming families and invited guests", "Ushers can welcome guests and direct them to the appropriate entrance, waiting area or seating section using the organiser's approved plan."],
      ["Graduate and guest direction", "The organiser can brief ushers on separate graduate arrangements, reserved seating, procession routes and areas that should remain clear."],
      ["Supporting ceremony flow", "Ushers can assist with orderly movement before and after the ceremony and help guests locate facilities or designated collection points."],
      ["Requesting graduation support", "Provide the ceremony date, location, expected number of guests and graduates, venue layout and any special protocol instructions."]
    ],
    questions: ["Can ushers guide graduates and families separately?", "Can you support a large ceremony?", "What should an institution include in its brief?"]
  },
  "vip-protocol-ushering": {
    title: "VIP Protocol & Guest Management Services in Kenya | Smart Ushering KE",
    description: "VIP protocol services and guest management in Kenya, including formal guest reception, reserved seating guidance and discreet assistance aligned with the organiser's protocol brief.",
    intro: "Formal functions may involve invited dignitaries, reserved seating, protocol requirements and carefully planned guest movement. Ushers need clear instructions from the host or protocol lead before the event.",
    sections: [
      ["Receiving invited guests", "Ushers can welcome invited guests and direct them to the designated host, reception point or waiting area."],
      ["Reserved seating and guest movement", "The event organiser supplies the approved seating plan and precedence instructions. Ushers help guests follow those arrangements."],
      ["Discreet event assistance", "A professional approach means being attentive, clear and respectful while avoiding unnecessary interruption to guests or proceedings."],
      ["Preparing the protocol brief", "Share the event date, venue, expected guest groups, seating plan, order of precedence and the protocol lead's instructions when requesting a quote."]
    ],
    questions: ["Can you follow a host's seating and protocol plan?", "Who provides precedence instructions?", "What information is needed before the event?"]
  },
  "brand-activation-ushering": {
    title: "Brand Activation & Promotional Event Staff in Kenya | Smart Ushering KE",
    description: "Brand activation staff in Kenya support visitor welcome, queue guidance and customer direction at product launches, exhibitions and promotional events.",
    intro: "A brand activation needs visitors to understand where to enter, how to participate and where to go next. Ushers can support the visitor journey while following the campaign team's instructions.",
    sections: [
      ["Visitor welcome and direction", "Ushers can welcome visitors, explain the basic flow provided by the campaign team and direct people to activity or information points."],
      ["Queue and access guidance", "The team can help guide queues and keep entry and exit areas clear in line with the venue's safety arrangements."],
      ["Supporting campaign teams", "Ushers can coordinate with brand representatives and event supervisors so visitors are directed to the right staff for campaign questions."],
      ["Requesting activation support", "Share the activation dates, location, expected visitor traffic, activity layout and the responsibilities you want the ushers to cover."]
    ],
    questions: ["Can ushers help direct queues?", "Can the team support a product activation?", "What details should a campaign brief include?"]
  }
} as const;

type ServiceSlug = keyof typeof SERVICE_PAGES;

export const Route = createFileRoute("/services/$slug")({
  head: ({ params }) => {
    const page = SERVICE_PAGES[params.slug as ServiceSlug];
    return {
      meta: [
        { title: page ? `${page.title} | Smart Ushering Kenya` : "Ushering Services | Smart Ushering Kenya" },
        { name: "description", content: page?.description ?? "Professional event ushering and guest management services across Kenya." },
        { name: "robots", content: page ? "index,follow" : "noindex,follow" },
        { property: "og:title", content: page?.title ?? "Ushering Services | Smart Ushering Kenya" },
        { property: "og:description", content: page?.description ?? "Professional event ushering and guest management services across Kenya." },
        { property: "og:type", content: "website" },
        { property: "og:url", content: `${SITE_URL}/services/${params.slug}` },
        { name: "twitter:card", content: "summary" },
      ],
      links: [{ rel: "canonical", href: `${SITE_URL}/services/${params.slug}` }],
      scripts: page ? [{
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Service",
          name: page.title,
          description: page.description,
          provider: { "@type": "LocalBusiness", "@id": `${SITE_URL}/#business`, name: "Smart Ushering", url: SITE_URL },
          areaServed: { "@type": "Country", name: "Kenya" },
          serviceType: "Event ushering and guest management",
        }),
      }] : [],
    };
  },
  component: Page,
});

function Page() {
  const { slug } = Route.useParams();
  const page = SERVICE_PAGES[slug as ServiceSlug];
  if (!page) return <PublicLayout><div className="mx-auto max-w-3xl px-4 py-20 text-center"><h1 className="font-display text-2xl font-semibold text-navy">Service page not found</h1><Link to="/services" className="mt-5 inline-block text-sm underline">View all services</Link></div></PublicLayout>;
  const waText = `Hello Smart Ushering, I would like to enquire about ${page.title}. Please share your packages and what details you need about my event.`;
  return (
    <PublicLayout>
      <article className="bg-cream">
        <header className="gradient-navy py-16 text-primary-foreground"><div className="mx-auto max-w-4xl px-4 sm:px-6"><Link to="/services" className="inline-flex items-center gap-2 text-xs text-primary-foreground/75"><ArrowLeft className="h-4 w-4" /> All services</Link><p className="mt-6 text-xs font-semibold uppercase tracking-[0.2em] text-gold">Smart Ushering Services</p><h1 className="mt-3 font-display text-3xl font-bold sm:text-5xl">{page.title}</h1><p className="mt-5 max-w-3xl text-base leading-7 text-primary-foreground/85">{page.description}</p></div></header>
        <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
          <p className="text-base leading-8 text-foreground">{page.intro}</p>
          <div className="mt-8 grid gap-5">{page.sections.map(([heading, body]) => <section key={heading} className="rounded-xl border bg-white p-6"><h2 className="font-display text-xl font-semibold text-navy">{heading}</h2><p className="mt-3 text-sm leading-7 text-muted-foreground">{body}</p></section>)}</div>
          <section className="mt-10 rounded-2xl border bg-white p-6"><h2 className="font-display text-xl font-semibold text-navy">Planning questions</h2><div className="mt-4 space-y-4">{page.questions.map((question) => <p key={question} className="border-b pb-3 text-sm text-foreground last:border-0">{question}</p>)}</div><p className="mt-2 text-xs text-muted-foreground">For a tailored quotation, share your event date, location, expected attendance and the specific duties you need covered.</p></section>
          <div className="mt-8 flex flex-wrap gap-3"><a href={`https://wa.me/254112836281?text=${encodeURIComponent(waText)}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-md bg-[#25D366] px-5 py-3 text-sm font-semibold text-white"><MessageCircle className="h-4 w-4" /> Enquire on WhatsApp</a><Link to="/pricing" className="rounded-md border border-navy px-5 py-3 text-sm font-semibold text-navy">View pricing</Link><Link to="/book" className="rounded-md bg-navy px-5 py-3 text-sm font-semibold text-white">Request a booking</Link></div>
        </div>
      </article>
    </PublicLayout>
  );
}
