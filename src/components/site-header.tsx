"use client";
import { Menu, X } from "lucide-react";
import { useState } from "react";
import { Logo } from "@/components/logo";
import { ButtonLink } from "@/components/ui/button";
import Link from "next/link";

const links = [["How it works","/methodology"],["For retailers","/retailer"]];
export function SiteHeader() {
  const [open,setOpen]=useState(false);
  return <header className="sticky top-0 z-50 border-b border-[#d9dee5]/90 bg-[#f4f6f8]/90 backdrop-blur-xl"><div className="shell flex h-[68px] items-center justify-between">
    <Logo/><nav className="hidden items-center gap-7 md:flex">{links.map(([label,href])=><Link className="focus-ring rounded-md text-sm font-medium text-[#525966] hover:text-black" key={href} href={href}>{label}</Link>)}<ButtonLink href="/try-on">Start verification</ButtonLink></nav>
    <button className="focus-ring grid size-11 place-items-center rounded-[12px] border border-[#cfd5dd] bg-white md:hidden" aria-label="Toggle menu" onClick={()=>setOpen(!open)}>{open?<X/>:<Menu/>}</button>
  </div>{open&&<nav className="shell grid gap-2 pb-4 md:hidden">{links.map(([label,href])=><Link onClick={()=>setOpen(false)} className="rounded-[12px] px-4 py-3 font-medium hover:bg-white" key={href} href={href}>{label}</Link>)}<ButtonLink href="/try-on">Start verification</ButtonLink></nav>}</header>;
}
