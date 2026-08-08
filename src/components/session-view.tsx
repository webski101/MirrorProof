"use client";
/* eslint-disable react-hooks/set-state-in-effect -- browser storage hydrates after mount */

import Image from "next/image";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Calendar, CheckCircle2, Copy, ShieldAlert, Trash2 } from "lucide-react";
import { deleteSession, getSession } from "@/lib/session-store";
import type { VerificationSession } from "@/lib/types";
import { formatDate } from "@/lib/utils";
import { Button, ButtonLink } from "@/components/ui/button";
import { LiveBadge } from "@/components/live-badge";
import { DownloadPreviewButton } from "@/components/download-preview-button";

const isUnoptimized = (src: string) => src.startsWith("blob:") || src.startsWith("http");

export function SessionView() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [session, setSession] = useState<VerificationSession>();
  const [loaded, setLoaded] = useState(false);
  const [copied, setCopied] = useState(false);
  useEffect(() => { setSession(getSession(id)); setLoaded(true); }, [id]);

  if (!loaded) return <main className="shell py-20">Loading session...</main>;
  if (!session) return <main className="shell py-20"><h1 className="display text-5xl">Session not found.</h1><p className="mt-4 max-w-xl text-[#626a77]">This browser does not contain that live verification.</p><ButtonLink className="mt-7" href="/try-on">Create live preview</ButtonLink></main>;

  const remove = () => { deleteSession(session.id); router.push("/"); };
  return <main className="shell py-12">
    <div className="flex flex-wrap items-end justify-between gap-5">
      <div><LiveBadge label="Live YouCam result"/><p className="label-caps mt-5 text-[#69707d]">Verification {session.id}</p><h1 className="display mt-3 text-5xl md:text-7xl">Preview saved.</h1></div>
      <div className="flex flex-wrap items-start gap-2"><DownloadPreviewButton source={session.previewImage} name={`mirrorproof-${session.id}-preview`}/><Button variant="outline" onClick={async()=>{await navigator.clipboard.writeText(location.href);setCopied(true)}}><Copy size={16}/>{copied?"Copied":"Copy link"}</Button><Button variant="ghost" onClick={remove}><Trash2 size={16}/>Delete</Button></div>
    </div>
    <div className="mt-9 grid gap-6 lg:grid-cols-[1fr_.85fr]">
      <div className="surface overflow-hidden"><div className="grid md:grid-cols-3">{[{src:session.personImage ?? "",label:"Person photo"},{src:session.garmentImage,label:"Garment photo"},{src:session.previewImage,label:"YouCam preview"}].map(({src,label})=><figure key={label} className="border-b border-[#d9dee5] last:border-0 md:border-b-0 md:border-r"><div className="relative aspect-[.82]">{src && <Image src={src} alt={label} fill sizes="(max-width: 768px) 100vw, 33vw" unoptimized={isUnoptimized(src)} className="object-cover"/>}</div><figcaption className="p-4 text-sm font-semibold">{label}</figcaption></figure>)}</div></div>
      <aside className="surface p-6">
        <div className="flex items-center gap-2 text-sm font-semibold text-[#176d4a]"><CheckCircle2 size={18}/>Ready for reality</div>
        <h2 className="mt-5 text-2xl font-semibold tracking-[-.04em]">{session.garmentName}</h2>
        <p className="mt-2 text-sm leading-6 text-[#69707d]">Your live YouCam preview is the baseline for the later physical-wearing comparison.</p>
        <dl className="mt-7 grid gap-4 border-t border-[#d9dee5] pt-6 text-sm"><div className="flex justify-between"><dt className="text-[#69707d]">Created</dt><dd className="flex items-center gap-2 font-medium"><Calendar size={15}/>{formatDate(session.createdAt)}</dd></div><div className="flex justify-between"><dt className="text-[#69707d]">Status</dt><dd className="font-medium">Awaiting physical photo</dd></div><div className="flex justify-between"><dt className="text-[#69707d]">Source</dt><dd className="font-medium">Live YouCam API</dd></div></dl>
        <div className="mt-7 rounded-[12px] bg-[#eef1f5] p-4 text-sm leading-6"><ShieldAlert size={18} className="mb-2 text-[#2447d8]"/>MirrorProof compares visible appearance. It does not guarantee sizing, comfort, or physical fit.</div>
        <ButtonLink className="mt-6 w-full" href={`/sessions/${session.id}/verify`}>Upload physical wearing photo</ButtonLink>
      </aside>
    </div>
  </main>;
}
