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
  colour: ["Colour consistency", "RGB distributions aligned after brightness normalization."],
  pattern: ["Pattern and texture", "Edge-density structure remained consistent."],
  silhouette: ["Silhouette consistency", "Horizontal and vertical edge profiles were compared."],
  length: ["Garment length", "Relative lower-torso coverage was compared."],
  preservation: ["Person preservation", "Visible identity-region colour remained consistent."],
} as const;

const isUnoptimized = (src: string) => src.startsWith("blob:") || src.startsWith("http");
const isRetiredPrototypeResult = (session: VerificationSession) => {
  const result = session.result;
  return !!result && result.overall === 87 && result.colour === 94 && result.pattern === 91
    && result.silhouette === 82 && result.length === 76 && result.preservation === 93
    && result.confidence === 88;
};

export function ResultView() {
  const { id } = useParams<{ id: string }>();
  const [session, setSession] = useState<VerificationSession>();
  const [loaded, setLoaded] = useState(false);
  const [copied, setCopied] = useState(false);
  useEffect(() => { setSession(getSession(id)); setLoaded(true); }, [id]);
  if (!loaded) return <main className="shell py-20">Loading result...</main>;
  if (!session) return <main className="shell py-20"><h1 className="display text-5xl">Session not found.</h1><p className="mt-4 max-w-xl text-[#626a77]">This browser does not contain that live verification.</p><ButtonLink className="mt-7" href="/try-on">Create live preview</ButtonLink></main>;
  if (isRetiredPrototypeResult(session)) return <main className="shell py-20"><h1 className="display text-5xl">Old score removed.</h1><p className="mt-4 max-w-xl text-[#626a77]">This session contains the retired sample score. MirrorProof will not present it as real evidence. Upload a distinct physical wearing photo to calculate a fresh result.</p><ButtonLink className="mt-7" href={`/sessions/${session.id}/verify`}>Upload physical photo</ButtonLink></main>;
  if (!session.result) return <main className="shell py-20"><h1 className="display text-5xl">Result unavailable.</h1><p className="mt-4 text-[#626a77]">Run the comparison again with a real wearing photo.</p></main>;
  const result = session.result;

  const share = async () => {
    if (navigator.share) await navigator.share({ title: `MirrorProof ${session.id}`, text: `${result.label}: ${result.overall}/100`, url: location.href });
    else {
      await navigator.clipboard.writeText(location.href);
      setCopied(true);
    }
  };

  return <main className="shell py-12">
    <div className="flex flex-wrap items-start justify-between gap-5">
      <div>
        <LiveBadge label="Live image analysis"/>
        <p className="label-caps mt-5 text-[#69707d]">Verification {session.id}</p>
        <h1 className="display mt-3 text-5xl md:text-7xl">Preview reliability.</h1>
        <p className="mt-5 max-w-2xl text-lg leading-8 text-[#626a77]">A visual consistency estimate for {session.garmentName}. This is not a physical fit or sizing assessment.</p>
      </div>
      <div className="flex flex-wrap items-start gap-2">
        <DownloadPreviewButton source={session.previewImage} name={`mirrorproof-${session.id}-preview`}/>
        <Button variant="outline" onClick={async () => { await navigator.clipboard.writeText(location.href); setCopied(true); }}>{copied ? <CheckCircle2 size={16}/> : <Copy size={16}/>} {copied ? "Copied" : "Copy link"}</Button>
        <Button variant="dark" onClick={share}><Share2 size={16}/>Share result</Button>
      </div>
    </div>

    <section className="mt-10 grid gap-6 lg:grid-cols-[1.15fr_.85fr]">
      <div className="surface p-4 md:p-6">
        <BeforeAfter previewSrc={session.previewImage} realitySrc={session.realImage!}/>
        <div className="mt-5 grid grid-cols-3 gap-2">
          {[[session.garmentImage, "Garment"], [session.previewImage, "YouCam preview"], [session.realImage!, "Physical photo"]].map(([src, label]) => <figure className="overflow-hidden rounded-[12px] border border-[#d9dee5]" key={label}><div className="relative aspect-square"><Image src={src} alt={label} fill sizes="(max-width: 768px) 33vw, 18vw" unoptimized={isUnoptimized(src)} className="object-cover"/></div><figcaption className="p-2 text-center text-[11px] font-semibold">{label}</figcaption></figure>)}
        </div>
      </div>
      <aside className="surface flex flex-col items-center p-7 text-center">
        <ScoreOrbit score={result.overall} label={result.label}/>
        <div className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#e8f4ee] px-3 py-1.5 text-xs font-bold text-[#176d4a]"><CheckCircle2 size={14}/>Analysis confidence: {result.confidence}%</div>
        <h2 className="mt-7 text-2xl font-semibold tracking-[-.04em]">{result.label}</h2>
        <p className="mt-3 text-sm leading-6 text-[#626a77]">{result.explanation[0] ?? "The visible garment regions were compared successfully."}</p>
        <div className="mt-7 w-full rounded-[12px] border border-[#bbc6f7] bg-[#f3f5ff] p-4 text-left">
          <div className="flex items-center gap-2 text-sm font-bold text-[#1733ac]"><BadgeCheck size={18}/>Individual comparison complete</div>
          <p className="mt-2 text-sm text-[#566078]">A single comparison does not issue or change a retailer-level product badge.</p>
        </div>
      </aside>
    </section>

    <section className="py-16">
      <h2 className="text-3xl font-semibold tracking-[-.04em]">What shaped the score</h2>
      <div className="mt-7 grid gap-4 md:grid-cols-5">{Object.entries(metricMeta).map(([key, [title, copy]]) => <article className="surface p-5" key={key}><div className="text-4xl font-semibold tracking-[-.04em]">{result[key as keyof typeof metricMeta]}</div><h3 className="mt-5 text-sm font-bold">{title}</h3><p className="mt-2 text-xs leading-5 text-[#69707d]">{copy}</p></article>)}</div>
      <div className="mt-6 grid gap-3 md:grid-cols-3">{result.explanation.map((text) => <p key={text} className="flex gap-3 rounded-[12px] bg-white p-4 text-sm leading-6"><CheckCircle2 className="mt-0.5 shrink-0 text-[#176d4a]" size={18}/>{text}</p>)}</div>
    </section>

    <section className="grid gap-5 border-t border-[#d9dee5] py-12 md:grid-cols-2">
      <div className="flex gap-3"><Info className="mt-1 shrink-0 text-[#2447d8]"/><div><h2 className="font-bold">What this measures</h2><p className="mt-2 text-sm leading-6 text-[#626a77]">Visible colour distribution, edge texture, outline, relative garment coverage, and identity-region consistency.</p></div></div>
      <div className="flex gap-3"><AlertTriangle className="mt-1 shrink-0 text-[#9a5d05]"/><div><h2 className="font-bold">Important limitations</h2><p className="mt-2 text-sm leading-6 text-[#626a77]">Lighting, camera angle, pose, fabric movement, and image quality can affect the estimate. It cannot assess comfort, material quality, or sizing.</p></div></div>
    </section>
    <div className="flex flex-wrap justify-between gap-3 pb-10"><ButtonLink variant="outline" href={`/sessions/${session.id}/verify`}>Try another photo</ButtonLink><ButtonLink href="/retailer">View retailer insights</ButtonLink></div>
  </main>;
}
