import type { Metadata } from "next";
import "./globals.css";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";

export const metadata: Metadata = { title:"MirrorProof | Virtual-to-reality clothing verification", description:"See it virtually. Verify it in reality." };
export default function RootLayout({children}:{children:React.ReactNode}) { return <html lang="en" data-scroll-behavior="smooth"><body><SiteHeader/>{children}<SiteFooter/></body></html>; }
