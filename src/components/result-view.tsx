"use client";
/* eslint-disable react-hooks/set-state-in-effect -- browser storage hydrates after mount */

import Image from "next/image";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { AlertTriangle, BadgeCheck, CheckCircle2, Copy, Info, Share2 } from "lucide-react";
import { BeforeAfter } from "@/components/before-after";
import { LiveBadge } from "@/components/live-badge";
import { ScoreOrbit } from "@/components/score-orbit";
import { Button, ButtonLink } from "@/components/ui/button";
import { DownloadPreviewButton } from "@/components/download-preview-button";
import { getSession } from "@/lib/session-store";
import type { VerificationSession } from "@/lib/types";

const metricMeta = {
  colour: ["Colour consistency", "Brightness-normalized colour distributions."],
  pattern: ["Pattern and texture", "Garment-region edge-density structure."],
  silhouette: ["Silhouette consistency", "Horizontal and vertical edge profiles."],
  length: ["Garment length", "Relative lower-torso garment coverage."],
  preservation: ["Person preservation", "Visible identity-region consistency."],
} as const;

const isUnoptimized = (src: string) => src.startsWith("blob:") || src.startsWith("http");
const isRetiredPrototypeResult = (session: VerificationSession) => {
  const result = session.result;
  return !!result && result.overall === 87 && result.colour === 94 && result.pattern === 91 && result.silhouette === 82 && result.length === 76 && result.preservation === 93 && result.confidence === 88;
};

export function ResultView() {
  const {id} = useParams<{id: string}>();
  const [session, setSession] = useState<VerificationSession>();
  const [loaded, setLoaded] = useState(false);
  const [copied, setCopied] = useState(false);
  useEffect(() => {setSession(getSession(id)); setLoaded(true);}, [id]);
  if (!loaded) return <main className="shell py-20">Loading result…</main>;
  if (!session) return <main className="shell py-20"><h1 className="display text-5xl">Session not found.</h1><p className="mt-4 max-w-xl text-[var(--color-muted)]">This browser does not contain that live verification.</p><ButtonLink className="mt-7" href="/try-on">Create live preview</ButtonLink></main>;
  if (isRetiredPrototypeResult(session)) return <main className="shell py-20"><h1 className="display text-5xl">Old score removed.</h1><p className="mt-4 max-w-xl text-[var(--color-muted)]">This session contains the retired sample score. MirrorProof will not present it as real evidence. Upload a distinct physical wearing photo to calculate a fresh result.</p><ButtonLink className="mt-7" href={`/sessions/${session.id}/verify`}>Upload physical photo</ButtonLink></main>;
  if (!session.result) return <main className="shell py-20"><h1 className="display text-5xl">Result unavailable.</h1><p className="mt-4 text-[var(--color-muted)]">Run the comparison again with a real wearing photo.</p></main>;
  const result = session.result;

  const share = async () => {
    if (navigator.share) await navigator.share({title: `MirrorProof ${session.id}`, text: `${result.label}: ${result.overall}/100`, url: location.href});
    else {await navigator.clipboard.writeText(location.href); setCopied(true);}
  };

  return <main className="app-page"><div className="shell">
    <header className="result-hero">
      <div><LiveBadge label="Live image analysis"/><h1 className="display result-hero__title mt-6">The preview, examined.</h1><p className="mt-4 text-sm text-[var(--color-muted)]">Verification {session.id}</p><p className="mt-5 max-w-2xl text-lg leading-8 text-[var(--color-muted)]">A visible-consistency estimate for {session.garmentName}. This is not a physical-fit or sizing assessment.</p></div>
      <div className="session-actions"><DownloadPreviewButton source={session.previewImage} name={`mirrorproof-${session.id}-preview`}/><Button variant="outline" onClick={async () => {await navigator.clipboard.writeText(location.href); setCopied(true);}}>{copied ? <CheckCircle2 size={16}/> : <Copy size={16}/>} {copied ? "Copied" : "Copy link"}</Button><Button variant="dark" onClick={share}><Share2 size={16}/>Share result</Button></div>
    </header>

    <section className="result-layout">
      <div>
        <BeforeAfter previewSrc={session.previewImage} realitySrc={session.realImage!}/>
        <div className="thumbnail-ledger mt-4">{[[session.garmentImage, "Garment"], [session.previewImage, "YouCam preview"], [session.realImage!, "Physical photo"]].map(([src, label]) => <figure key={label}><div className="relative aspect-square"><Image src={src} alt={label} fill sizes="(max-width: 768px) 33vw, 18vw" unoptimized={isUnoptimized(src)} className="object-cover"/></div><figcaption>{label}</figcaption></figure>)}</div>
      </div>
      <aside className="result-score">
        <ScoreOrbit score={result.overall} label={result.label}/>
        <div className="live-badge mt-6">Analysis confidence {result.confidence}%</div>
        <h2 className="display mt-7 text-4xl">{result.label}</h2>
        <p className="mt-4 max-w-sm text-sm leading-7 text-[var(--color-muted)]">{result.explanation[0] ?? "The visible garment regions were compared successfully."}</p>
        <div className="notice notice--accent mt-7 w-full text-left"><BadgeCheck className="mt-1 shrink-0" size={18}/><span><strong className="block">Individual comparison complete</strong>A single result does not issue or change a retailer-level product badge.</span></div>
      </aside>
    </section>

    <section className="py-16"><p className="dossier-label">Score composition</p><h2 className="display mt-4 text-5xl">What shaped the result.</h2>
      <div className="metric-ledger mt-8">{Object.entries(metricMeta).map(([key, [title, copy]]) => <article className="metric-row" key={key}><div className="metric-row__score tnum">{result[key as keyof typeof metricMeta]}</div><div><h3>{title}</h3><p>{copy}</p></div></article>)}</div>
      <div className="explanation-list mt-7">{result.explanation.map((text) => <p key={text}><CheckCircle2 className="mt-0.5 shrink-0 text-[var(--color-success)]" size={18}/>{text}</p>)}</div>
    </section>

    <section className="grid gap-8 border-t border-[var(--color-rule)] py-12 md:grid-cols-2">
      <div className="flex gap-3"><Info className="mt-1 shrink-0 text-[var(--color-accent)]"/><div><h2 className="font-bold">What this measures</h2><p className="mt-2 text-sm leading-7 text-[var(--color-muted)]">Visible colour distribution, edge texture, outline, relative garment coverage, and identity-region consistency.</p></div></div>
      <div className="flex gap-3"><AlertTriangle className="mt-1 shrink-0 text-[var(--color-warning)]"/><div><h2 className="font-bold">Important limitations</h2><p className="mt-2 text-sm leading-7 text-[var(--color-muted)]">Lighting, angle, pose, fabric movement, and image quality can affect the estimate. It cannot assess comfort, material quality, or sizing.</p></div></div>
    </section>
    <div className="flex flex-wrap justify-between gap-3 pb-12"><ButtonLink variant="outline" href={`/sessions/${session.id}/verify`}>Try another photo</ButtonLink><ButtonLink href="/retailer">View retailer evidence</ButtonLink></div>
  </div></main>;
}
