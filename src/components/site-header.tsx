"use client";

import { ArrowUpRight, Menu, X } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Logo } from "@/components/logo";
import { ButtonLink } from "@/components/ui/button";

const links = [
  ["How it works", "/methodology"],
  ["Retailer view", "/retailer"],
  ["Create a preview", "/try-on"],
] as const;

export function SiteHeader() {
  const [open, setOpen] = useState(false);

  return <header className="site-header">
    <div className="shell site-header__bar">
      <Logo/>
      <div className="site-header__actions">
        <button className="btn btn--ghost focus-ring button-press" type="button" aria-expanded={open} aria-controls="site-menu" onClick={() => setOpen(!open)}>
          {open ? <X size={17}/> : <Menu size={17}/>}<span className="hidden sm:inline">Menu</span>
        </button>
        <ButtonLink href="/try-on">Start<span className="hidden sm:inline"> verification</span></ButtonLink>
      </div>
    </div>
    {open && <nav id="site-menu" aria-label="Primary navigation" className="site-header__menu">
      <div className="shell site-header__menu-grid">
        {links.map(([label, href]) => <Link onClick={() => setOpen(false)} className="site-header__menu-link focus-ring" key={href} href={href}>{label}<ArrowUpRight size={18}/></Link>)}
      </div>
    </nav>}
  </header>;
}
