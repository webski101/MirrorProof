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
  const {id} = useParams<{id: string}>();
  const router = useRouter();
  const [session, setSession] = useState<VerificationSession>();
  const [loaded, setLoaded] = useState(false);
  const [copied, setCopied] = useState(false);
  useEffect(() => {setSession(getSession(id)); setLoaded(true);}, [id]);

  if (!loaded) return <main className="shell py-20">Loading session…</main>;
  if (!session) return <main className="shell py-20"><h1 className="display text-5xl">Session not found.</h1><p className="mt-4 max-w-xl text-[var(--color-muted)]">This browser does not contain that live verification.</p><ButtonLink className="mt-7" href="/try-on">Create live preview</ButtonLink></main>;

  const remove = () => {deleteSession(session.id); router.push("/");};

  return <main className="app-page"><div className="shell">
    <header className="app-intro">
      <div><LiveBadge label="Live YouCam result"/><h1 className="display mt-6">Preview archived.</h1><p className="mt-4 text-sm text-[var(--color-muted)]">Verification {session.id}</p></div>
      <div><p>The virtual result is saved in this browser and waiting for a distinct physical-wearing photo.</p><div className="session-actions mt-6"><DownloadPreviewButton source={session.previewImage} name={`mirrorproof-${session.id}-preview`}/><Button variant="outline" onClick={async () => {await navigator.clipboard.writeText(location.href); setCopied(true);}}><Copy size={16}/>{copied ? "Copied" : "Copy link"}</Button><Button variant="ghost" onClick={remove}><Trash2 size={16}/>Delete</Button></div></div>
    </header>

    <div className="workbench lg:grid-cols-[minmax(0,1.2fr)_minmax(19rem,.8fr)]">
      <section className="image-ledger">
        {[{src: session.personImage ?? "", label: "Person photo"}, {src: session.garmentImage, label: "Garment photo"}, {src: session.previewImage, label: "YouCam preview"}].map(({src, label}) => <figure key={label}><div className="relative aspect-[.82]">{src && <Image src={src} alt={label} fill sizes="(max-width: 768px) 100vw, 33vw" unoptimized={isUnoptimized(src)} className="object-cover"/>}</div><figcaption>{label}</figcaption></figure>)}
      </section>
      <aside className="session-dossier">
        <div className="live-badge"><CheckCircle2 size={16}/>Ready for reality</div>
        <h2 className="display mt-6 text-4xl">{session.garmentName}</h2>
        <p className="mt-4 text-sm leading-7 text-[var(--color-muted)]">The YouCam image above is the baseline for the later physical comparison.</p>
        <dl className="mt-7 text-sm"><div className="data-row"><dt>Created</dt><dd className="flex items-center gap-2"><Calendar size={15}/>{formatDate(session.createdAt)}</dd></div><div className="data-row"><dt>Status</dt><dd>Awaiting physical photo</dd></div><div className="data-row"><dt>Source</dt><dd>Live YouCam API</dd></div></dl>
        <div className="notice notice--accent mt-7"><ShieldAlert className="mt-1 shrink-0" size={18}/><span>MirrorProof compares visible appearance. It does not guarantee sizing, comfort, or physical fit.</span></div>
        <ButtonLink className="mt-7 w-full" href={`/sessions/${session.id}/verify`}>Add physical photo</ButtonLink>
      </aside>
    </div>
  </div></main>;
}
