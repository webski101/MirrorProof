import Link from "next/link";
import { Logo } from "@/components/logo";

export function SiteFooter(){return <footer className="border-t border-[#d9dee5] py-10"><div className="shell grid gap-8 md:grid-cols-[1fr_auto] md:items-end"><div><Logo/><p className="mt-4 max-w-md text-sm leading-6 text-[#626a77]">Visual comparison for virtual try-on. MirrorProof does not determine sizing, comfort, fabric quality, or medical fit.</p></div><nav className="flex flex-wrap gap-5 text-sm font-medium"><Link href="/methodology">Methodology</Link><Link href="/retailer">Retailer dashboard</Link><Link href="/try-on">Start verification</Link></nav></div></footer>}
