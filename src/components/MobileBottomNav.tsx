import { Link, useRouterState } from "@tanstack/react-router";
import { BriefcaseBusiness, CalendarCheck, House, Images } from "lucide-react";

const ITEMS = [
  { to: "/", label: "Home", Icon: House },
  { to: "/services", label: "Services", Icon: BriefcaseBusiness },
  { to: "/gallery", label: "Gallery", Icon: Images },
  { to: "/book", label: "Book", Icon: CalendarCheck },
] as const;

export function MobileBottomNav() {
  const pathname = useRouterState({ select: (state) => state.location.pathname });

  return (
    <nav
      aria-label="Main mobile navigation"
      className="mobile-bottom-nav fixed inset-x-0 bottom-0 z-40 grid grid-cols-4 border-t border-border/70 bg-white/95 px-2 pt-2 backdrop-blur-lg md:hidden"
    >
      {ITEMS.map(({ to, label, Icon }) => {
        const active = to === "/"
          ? pathname === "/"
          : pathname === to || pathname.startsWith(`${to}/`);

        return (
          <Link
            key={to}
            to={to}
            aria-current={active ? "page" : undefined}
            className={`flex min-h-14 flex-col items-center justify-center gap-1 rounded-lg text-[11px] font-semibold transition-colors ${active ? "text-navy" : "text-muted-foreground hover:text-navy"}`}
          >
            <Icon className={`h-5 w-5 ${active ? "text-gold" : ""}`} strokeWidth={active ? 2.4 : 1.9} />
            <span>{label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
