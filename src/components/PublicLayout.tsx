import type { ReactNode } from "react";
import { SiteHeader } from "./SiteHeader";
import { SiteFooter } from "./SiteFooter";
import { WhatsAppButton } from "./WhatsAppButton";
import { ChatWidget } from "./ChatWidget";
import { MobileBottomNav } from "./MobileBottomNav";

export function PublicLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen min-w-0 w-full flex-col bg-background pb-[calc(4.5rem+env(safe-area-inset-bottom))] md:pb-0">
      <SiteHeader />
      <main className="min-w-0 w-full flex-1">{children}</main>
      <SiteFooter />
      <WhatsAppButton />
      <ChatWidget />
      <MobileBottomNav />
    </div>
  );
}
