"use client";
/* eslint-disable react-hooks/set-state-in-effect -- browser session storage hydrates after mount */

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { AlertCircle, ArrowRight, Check, LoaderCircle, ScanSearch, ShieldCheck } from "lucide-react";
import { UploadZone } from "@/components/upload-zone";
import { Button, ButtonLink } from "@/components/ui/button";
import { LiveBadge } from "@/components/live-badge";
import { getSession, verifySession } from "@/lib/session-store";
import type { VerificationResult, VerificationSession } from "@/lib/types";

const stages = ["Validate image quality", "Prepare comparison regions", "Calculate visual metrics", "Check analysis confidence", "Prepare result"];
type ComparisonError = {error?: string; tips?: string[]};

export function VerifyFlow() {
  const {id} = useParams<{id: string}>();
  const router = useRouter();
  const [session, setSession] = useState<VerificationSession>();
  const [loaded, setLoaded] = useState(false);
  const [image, setImage] = useState<string>();
  const [consent, setConsent] = useState(false);
  const [running, setRunning] = useState(false);
  const [stage, setStage] = useState(0);
  const [error, setError] = useState<string>();
  const [tips, setTips] = useState<string[]>([]);
  useEffect(() => {setSession(getSession(id)); setLoaded(true);}, [id]);

  const run = async () => {
    if (!session || !image) return;
    setRunning(true); setError(undefined); setTips([]);
    try {
      setStage(0);
      const reality = await fetch(image).then((response) => response.blob());
      const form = new FormData();
      form.append("previewUrl", session.previewImage);
      form.append("reality", reality, "reality.jpg");
      if (session.personImage) {
        try { const original = await fetch(session.personImage).then((response) => response.blob()); form.append("original", original, "original.jpg"); } catch { /* refreshed blob URLs may be unavailable */ }
      }
      setStage(1); await new Promise((resolve) => setTimeout(resolve, 180)); setStage(2);
      const response = await fetch("/api/verification", {method: "POST", body: form});
      const payload = await response.json() as VerificationResult & ComparisonError;
      if (!response.ok) {setTips(payload.tips ?? []); throw new Error(payload.error ?? "The images could not be compared.");}
      setStage(3); verifySession(id, image, payload); await new Promise((resolve) => setTimeout(resolve, 220)); setStage(4); await new Promise((resolve) => setTimeout(resolve, 260)); router.push(`/sessions/${id}/result`);
    } catch (value) {setError(value instanceof Error ? value.message : "The images could not be compared."); setRunning(false);}
  };

  if (!loaded) return <main className="shell py-20">Loading verification…</main>;
  if (!session) return <main className="shell py-20"><h1 className="display text-5xl">Session not found.</h1><p className="mt-4 max-w-xl text-[var(--color-muted)]">This browser does not have that live session. Create a new YouCam preview to continue.</p><ButtonLink className="mt-7" href="/try-on">Create live preview</ButtonLink></main>;

  return <main className="app-page"><div className="shell">
    <header className="app-intro"><div><LiveBadge label="Live image analysis"/><h1 className="display mt-6">Bring the reality.</h1><p className="mt-4 text-sm">Verification {id}</p></div><p>Upload a new photo taken while physically wearing the garment. MirrorProof compares its visible appearance with the saved preview.</p></header>

    <div className="workbench">
      <section className="workbench-panel">
        {!running ? <div className="grid gap-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(19rem,.85fr)]">
          <UploadZone image={image} onChange={(value) => {setImage(value); setError(undefined); setTips([]);}} label="Upload physical wearing photo"/>
          <aside><p className="dossier-label">Comparison image</p><h2 className="display mt-4 text-4xl">Make the difference measurable.</h2>
            <div className="guide-list mt-7">{["Use a different, newly captured photo", "Stand straight and face the camera", "Include both shoulders and your hips", "Use bright, even lighting", "Keep arms away from the garment"].map((item) => <div key={item} className="guide-list__item"><Check size={15}/><span>{item}</span></div>)}</div>
            <div className="notice notice--accent mt-6"><ShieldCheck className="mt-1 shrink-0" size={18}/><span><strong className="block">Transient analysis</strong>The comparison runs in server memory and does not upload this step’s images to Supabase.</span></div>
            <label className="consent-row mt-4"><input type="checkbox" checked={consent} onChange={(event) => setConsent(event.target.checked)}/><span><strong className="block">I consent to this comparison</strong>The photo will be analyzed for visible clothing consistency and image quality.</span></label>
            {error && <div role="alert" className="notice notice--error mt-4"><AlertCircle className="mt-1 shrink-0" size={18}/><span><strong className="block">Comparison not completed</strong>{error}{tips.length > 0 && <ul className="mt-2 list-disc space-y-1 ps-5">{tips.map((tip) => <li key={tip}>{tip}</li>)}</ul>}</span></div>}
            <Button disabled={!image || !consent} onClick={run} className="mt-6 w-full"><ScanSearch size={18}/>Run comparison</Button>
          </aside>
        </div> : <div className="mx-auto max-w-2xl py-12 text-center" aria-live="polite"><LoaderCircle className="mx-auto animate-spin text-[var(--color-accent)]" size={36}/><p className="dossier-label mt-7">Image-derived analysis</p><h2 className="display mt-4 text-5xl">Comparing preview and reality.</h2><p className="mt-4 text-[var(--color-muted)]">The score is being derived from the images in this live session.</p>
          <div className="processing-list mt-9">{stages.map((item, index) => <div className="processing-row" data-state={index === stage ? "active" : index < stage ? "complete" : "pending"} key={item}><span className="processing-row__marker">{index < stage ? <Check size={13}/> : index + 1}</span><span className="text-sm font-semibold">{item}</span></div>)}</div>
          <div className="notice notice--warning mt-7 text-left"><AlertCircle className="mt-1 shrink-0" size={18}/>A score appears only when the inputs differ and quality checks support a meaningful comparison.</div>
        </div>}
      </section>
      <div className="text-right"><button onClick={() => router.push(`/sessions/${id}`)} className="editorial-link focus-ring">Return to session <ArrowRight size={15}/></button></div>
    </div>
  </div></main>;
}
