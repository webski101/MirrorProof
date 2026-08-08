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

const stages = ["Validating image quality", "Preparing comparison regions", "Calculating visual metrics", "Checking analysis confidence", "Preparing result card"];
type ComparisonError = { error?: string; tips?: string[] };

export function VerifyFlow() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [session, setSession] = useState<VerificationSession>();
  const [loaded, setLoaded] = useState(false);
  const [image, setImage] = useState<string>();
  const [consent, setConsent] = useState(false);
  const [running, setRunning] = useState(false);
  const [stage, setStage] = useState(0);
  const [error, setError] = useState<string>();
  const [tips, setTips] = useState<string[]>([]);

  useEffect(() => { setSession(getSession(id)); setLoaded(true); }, [id]);

  const run = async () => {
    if (!session || !image) return;
    setRunning(true);
    setError(undefined);
    setTips([]);
    try {
      setStage(0);
      const reality = await fetch(image).then((response) => response.blob());
      const form = new FormData();
      form.append("previewUrl", session.previewImage);
      form.append("reality", reality, "reality.jpg");
      if (session.personImage) {
        try {
          const original = await fetch(session.personImage).then((response) => response.blob());
          form.append("original", original, "original.jpg");
        } catch {
          // A refreshed browser can invalidate a local object URL; comparison can continue without it.
        }
      }
      setStage(1);
      await new Promise((resolve) => setTimeout(resolve, 180));
      setStage(2);
      const response = await fetch("/api/verification", { method: "POST", body: form });
      const payload = await response.json() as VerificationResult & ComparisonError;
      if (!response.ok) {
        setTips(payload.tips ?? []);
        throw new Error(payload.error ?? "The images could not be compared.");
      }
      setStage(3);
      verifySession(id, image, payload);
      await new Promise((resolve) => setTimeout(resolve, 220));
      setStage(4);
      await new Promise((resolve) => setTimeout(resolve, 260));
      router.push(`/sessions/${id}/result`);
    } catch (value) {
      setError(value instanceof Error ? value.message : "The images could not be compared.");
      setRunning(false);
    }
  };

  if (!loaded) return <main className="shell py-20">Loading verification...</main>;
  if (!session) return <main className="shell py-20"><h1 className="display text-5xl">Session not found.</h1><p className="mt-4 max-w-xl text-[#626a77]">This browser does not have that live session. Create a new YouCam preview to continue.</p><ButtonLink className="mt-7" href="/try-on">Create live preview</ButtonLink></main>;

  return <main className="shell py-12">
    <div className="max-w-3xl">
      <LiveBadge label="Live image analysis"/>
      <p className="label-caps mt-5 text-[#69707d]">Verification {id}</p>
      <h1 className="display mt-3 text-5xl md:text-7xl">Show us reality.</h1>
      <p className="mt-5 max-w-2xl text-lg leading-8 text-[#626a77]">Upload a new camera photo taken while physically wearing the garment. We compare its visible appearance with the saved YouCam preview.</p>
    </div>

    <div className="mt-9 surface p-5 md:p-8">
      {!running ? <div className="grid gap-8 lg:grid-cols-[1.1fr_.9fr]">
        <UploadZone image={image} onChange={(value) => { setImage(value); setError(undefined); setTips([]); }} label="Upload real wearing photo"/>
        <aside>
          <h2 className="text-2xl font-semibold tracking-[-.035em]">Help the engine compare fairly</h2>
          <div className="mt-6 grid gap-4">{["Use a different, newly captured photo", "Stand straight and face the camera", "Include both shoulders and your hips", "Use bright, even lighting", "Keep arms away from the garment"].map((item) => <div key={item} className="flex gap-3 text-sm leading-6"><span className="mt-1 grid size-5 shrink-0 place-items-center rounded-full bg-[#e8edff] text-[#2447d8]"><Check size={13}/></span>{item}</div>)}</div>
          <div className="mt-7 flex gap-3 rounded-[12px] bg-[#eef1f5] p-4 text-sm leading-6"><ShieldCheck className="mt-0.5 shrink-0 text-[#2447d8]" size={18}/><span><strong className="block">Transient analysis</strong>Images are compared in server memory and are not uploaded to Supabase by this step.</span></div>
          <label className="mt-4 flex cursor-pointer gap-3 rounded-[12px] bg-[#eef1f5] p-4 text-sm leading-6"><input className="mt-1 size-4 accent-[#2447d8]" type="checkbox" checked={consent} onChange={(event) => setConsent(event.target.checked)}/><span><strong className="block">I consent to this comparison</strong>The photo will be analyzed for visible clothing consistency and image quality.</span></label>
          {error && <div role="alert" className="mt-4 rounded-[12px] border border-[#e2b9ad] bg-[#fff3ef] p-4 text-sm leading-6 text-[#7a2e1d]"><strong className="block">Comparison not completed</strong>{error}{tips.length > 0 && <ul className="mt-2 list-disc space-y-1 ps-5">{tips.map((tip) => <li key={tip}>{tip}</li>)}</ul>}</div>}
          <Button disabled={!image || !consent} onClick={run} className="mt-6 w-full"><ScanSearch size={18}/>Run live comparison</Button>
        </aside>
      </div> : <div className="mx-auto max-w-2xl py-14 text-center" aria-live="polite">
        <div className="mx-auto grid size-16 place-items-center rounded-[14px] bg-[#e8edff] text-[#2447d8]"><LoaderCircle className="animate-spin"/></div>
        <h2 className="mt-6 text-3xl font-semibold tracking-[-.04em]">Comparing preview and reality</h2>
        <p className="mt-3 text-[#69707d]">This score is being derived from the images in this live session.</p>
        <div className="mt-9 grid gap-3 text-left">{stages.map((item, index) => <div key={item} className={`flex items-center gap-3 rounded-[12px] p-4 ${index === stage ? "bg-[#f1f4ff] text-[#1733ac]" : index < stage ? "bg-white" : "text-[#8a919c]"}`}><span className={`grid size-6 place-items-center rounded-full ${index < stage ? "bg-[#176d4a] text-white" : "bg-[#dfe3e8]"}`}>{index < stage ? <Check size={14}/> : index + 1}</span><span className="text-sm font-semibold">{item}</span></div>)}</div>
        <div className="mt-7 flex gap-3 rounded-[12px] border border-[#e1c17e] bg-[#fff8e7] p-4 text-left text-sm leading-6"><AlertCircle className="mt-0.5 shrink-0 text-[#9a5d05]" size={18}/>A score is shown only when the inputs differ and the quality checks support a meaningful visual comparison.</div>
      </div>}
    </div>
    <div className="mt-8 text-right"><button onClick={() => router.push(`/sessions/${id}`)} className="focus-ring rounded-md text-sm font-semibold text-[#2447d8]">Return to session <ArrowRight className="inline" size={15}/></button></div>
  </main>;
}
