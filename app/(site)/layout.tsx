import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { WhatsAppIcon } from "@/components/Icons";
import { getSession } from "@/lib/auth";
import { site } from "@/lib/data";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession();
  return (
    <>
      <SiteHeader role={session?.profile?.role ?? null} />
      {children}
      <SiteFooter />
      <a href={site.whatsapp} className="whatsapp-float" target="_blank" rel="noopener noreferrer" aria-label="Chat with us on WhatsApp">
        <WhatsAppIcon />
      </a>
    </>
  );
}
