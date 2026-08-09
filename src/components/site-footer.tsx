import Link from "next/link";
import { Logo } from "@/components/logo";

export function SiteFooter() {
  return <footer className="site-footer">
    <div className="shell site-footer__grid">
      <p className="site-footer__statement">Virtual fashion should answer to reality.</p>
      <div className="site-footer__meta">
        <Logo/>
        <p className="max-w-md text-sm leading-7 text-[var(--color-muted)]">MirrorProof estimates visible image consistency. It does not determine sizing, comfort, fabric quality, construction, or medical fit.</p>
        <nav aria-label="Footer navigation" className="site-footer__links">
          <Link href="/methodology">Methodology</Link>
          <Link href="/retailer">Retailer view</Link>
          <Link href="/try-on">Start verification</Link>
        </nav>
      </div>
    </div>
  </footer>;
}
