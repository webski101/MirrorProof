"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { AlertCircle, ArrowLeft, ArrowRight, Check, ImageIcon, LoaderCircle, Lock, Sparkles } from "lucide-react";
import { createSession } from "@/lib/session-store";
import { Button } from "@/components/ui/button";
import { LiveBadge } from "@/components/live-badge";
import { UploadZone } from "@/components/upload-zone";
import { DownloadPreviewButton } from "@/components/download-preview-button";

const labels = ["Photo", "Garment", "Review", "Generate", "Save"];
const progress = ["Validating images", "Uploading securely", "YouCam virtual try-on", "Receiving result", "Completed"];

type StartResponse = {
  taskId?: string;
  state?: string;
  resultUrl?: string;
  error?: string;
};

export function TryOnFlow() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [person, setPerson] = useState<string>();
  const [personFile, setPersonFile] = useState<File>();
  const [garment, setGarment] = useState<string>();
  const [garmentFile, setGarmentFile] = useState<File>();
  const [garmentName, setGarmentName] = useState("");
  const [garmentCategory, setGarmentCategory] = useState<"upper_body" | "outer">("outer");
  const [consent, setConsent] = useState(false);
  const [processing, setProcessing] = useState(0);
  const [previewImage, setPreviewImage] = useState<string>();
  const [error, setError] = useState<string>();

  const next = () => { setError(undefined); setStep((current) => Math.min(current + 1, 4)); };
  const back = () => { setError(undefined); setStep((current) => Math.max(current - 1, 0)); };

  const generate = async () => {
    if (!personFile || !garmentFile) {
      setError("Add both a person photo and a garment photo before generating.");
      return;
    }
    setError(undefined);
    setStep(3);
    setProcessing(0);
    try {
      const data = new FormData();
      data.append("person", personFile, personFile.name);
      data.append("garment", garmentFile, garmentFile.name);
      data.append("category", garmentCategory);
      setProcessing(1);
      const response = await fetch("/api/youcam/start", { method: "POST", body: data });
      const payload = await response.json() as StartResponse;
      if (!response.ok) throw new Error(payload.error ?? "YouCam generation failed.");
      if (!payload.resultUrl) throw new Error("YouCam completed without returning a preview image.");
      setProcessing(3);
      setPreviewImage(payload.resultUrl);
      await new Promise((resolve) => setTimeout(resolve, 220));
      setProcessing(4);
      await new Promise((resolve) => setTimeout(resolve, 180));
      setStep(4);
    } catch (value) {
      setError(value instanceof Error ? value.message : "Generation failed. Check the images and try again.");
      setStep(2);
    }
  };

  const save = () => {
    if (!person || !garment || !previewImage) return;
    const session = createSession({
      personImage: person,
      garmentImage: garment,
      garmentName: garmentName.trim() || garmentFile?.name || "Uploaded garment",
      garmentCategory,
      previewImage,
    });
    router.push(`/sessions/${session.id}`);
  };

  return <div className="shell py-12">
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        <LiveBadge label="Live YouCam processing"/>
        <h1 className="display mt-4 text-5xl md:text-7xl">Create your preview.</h1>
        <p className="mt-4 max-w-2xl text-[#626a77]">Upload your own person and garment photos. Every generated preview is returned by the live YouCam API.</p>
      </div>
      <div className="text-sm text-[#69707d]">Step {step + 1} of 5</div>
    </div>

    <div className="mb-8 grid grid-cols-5 gap-1" aria-label="Try-on progress">
      {labels.map((label, index) => <div key={label}>
        <div className={`h-1.5 rounded-full ${index <= step ? "bg-[#2447d8]" : "bg-[#d9dee5]"}`}/>
        <span className={`mt-2 hidden text-xs sm:block ${index === step ? "font-bold text-[#111318]" : "text-[#737b87]"}`}>{label}</span>
      </div>)}
    </div>

    {error && <div role="alert" className="mb-5 flex gap-3 rounded-[12px] border border-[#e2b9ad] bg-[#fff3ef] p-4 text-sm leading-6 text-[#7a2e1d]"><AlertCircle className="mt-0.5 shrink-0" size={18}/><span><strong className="block">Could not generate the preview</strong>{error}</span></div>}

    <div className="surface p-5 md:p-8">
      {step === 0 && <div className="grid gap-8 lg:grid-cols-[1.2fr_.8fr]">
        <UploadZone image={person} onChange={(value, file) => { setPerson(value); setPersonFile(file); }} label="Upload a person photo"/>
        <div>
          <h2 className="text-2xl font-semibold tracking-[-.035em]">Photo guidance</h2>
          <div className="mt-6 grid gap-4">
            {["Use a clear, front-facing image", "Keep shoulders and upper body visible", "Use bright, even lighting", "Keep arms relaxed and avoid obstructions", "Do not upload sensitive or inappropriate images"].map((item) => <div key={item} className="flex gap-3 text-sm leading-6"><span className="mt-1 grid size-5 shrink-0 place-items-center rounded-full bg-[#e7ecff] text-[#2447d8]"><Check size={13}/></span>{item}</div>)}
          </div>
          <label className="mt-7 flex cursor-pointer gap-3 rounded-[12px] bg-[#eef1f5] p-4 text-sm leading-6">
            <input type="checkbox" checked={consent} onChange={(event) => setConsent(event.target.checked)} className="mt-1 size-4 accent-[#2447d8]"/>
            <span><strong className="block">I consent to image processing</strong>My person and garment photos will be sent to YouCam for this live preview. MirrorProof does not save the originals to Supabase.</span>
          </label>
          <Button className="mt-6 w-full" disabled={!person || !consent} onClick={next}>Add garment <ArrowRight size={17}/></Button>
        </div>
      </div>}

      {step === 1 && <div className="grid gap-8 lg:grid-cols-[1.2fr_.8fr]">
        <UploadZone image={garment} onChange={(value, file) => { setGarment(value); setGarmentFile(file); if (!garmentName) setGarmentName(file.name.replace(/\.[^.]+$/, "")); }} label="Upload the garment photo"/>
        <div>
          <h2 className="text-2xl font-semibold tracking-[-.035em]">Describe the garment</h2>
          <p className="mt-3 text-sm leading-6 text-[#69707d]">Use a clean product photo showing one upper-body garment, preferably on a plain background.</p>
          <label className="mt-7 block text-sm font-semibold">Garment name<input value={garmentName} onChange={(event) => setGarmentName(event.target.value)} maxLength={120} placeholder="Blue cropped jacket" className="focus-ring mt-2 min-h-11 w-full rounded-[11px] border border-[#cfd5dd] bg-white px-3 font-normal"/></label>
          <fieldset className="mt-6"><legend className="text-sm font-semibold">Garment category</legend><div className="mt-3 grid grid-cols-2 gap-3">{([['outer','Jacket / outerwear'],['upper_body','Shirt / top']] as const).map(([value,label]) => <label key={value} className={`cursor-pointer rounded-[12px] border p-4 text-sm font-semibold ${garmentCategory === value ? "border-[#2447d8] bg-[#f3f5ff] text-[#1733ac]" : "border-[#d9dee5]"}`}><input className="sr-only" type="radio" name="category" value={value} checked={garmentCategory === value} onChange={() => setGarmentCategory(value)}/>{label}</label>)}</div></fieldset>
          <div className="mt-8 flex justify-between gap-3"><Button variant="outline" onClick={back}><ArrowLeft size={17}/>Back</Button><Button disabled={!garment || !garmentName.trim()} onClick={next}>Review inputs <ArrowRight size={17}/></Button></div>
        </div>
      </div>}

      {step === 2 && <div>
        <h2 className="text-2xl font-semibold tracking-[-.035em]">Review before generation</h2>
        <div className="mt-7 grid gap-5 md:grid-cols-2">
          <figure className="overflow-hidden rounded-[14px] border border-[#d9dee5] bg-[#eef1f4]"><div className="relative aspect-[4/3]">{person ? <Image src={person} alt="Person input" fill sizes="(max-width: 768px) 100vw, 50vw" unoptimized className="object-cover"/> : <ImageIcon/>}</div><figcaption className="p-4 text-sm font-semibold">Your person photo</figcaption></figure>
          <figure className="overflow-hidden rounded-[14px] border border-[#d9dee5] bg-[#eef1f4]"><div className="relative aspect-[4/3]">{garment ? <Image src={garment} alt="Garment input" fill sizes="(max-width: 768px) 100vw, 50vw" unoptimized className="object-cover"/> : <ImageIcon/>}</div><figcaption className="p-4"><span className="block text-sm font-semibold">{garmentName}</span><span className="text-xs text-[#69707d]">YouCam category: {garmentCategory}</span></figcaption></figure>
        </div>
        <div className="mt-6 flex items-center gap-2 rounded-[12px] bg-[#eef1f5] p-4 text-sm"><Lock size={17} className="text-[#2447d8]"/>Your YouCam API key stays on the server and is never sent to the browser.</div>
        <div className="mt-8 flex justify-between"><Button variant="outline" onClick={back}><ArrowLeft size={17}/>Back</Button><Button onClick={generate}><Sparkles size={17}/>Generate live preview</Button></div>
      </div>}

      {step === 3 && <div className="mx-auto max-w-2xl py-10 text-center" aria-live="polite">
        <div className="mx-auto grid size-16 place-items-center rounded-[14px] bg-[#e8edff] text-[#2447d8]"><LoaderCircle className="animate-spin"/></div>
        <h2 className="mt-6 text-3xl font-semibold tracking-[-.04em]">Creating your live preview</h2>
        <p className="mt-2 text-[#69707d]">YouCam is securely processing the two images you uploaded.</p>
        <div className="mt-9 grid gap-3 text-left">{progress.map((item, index) => <div key={item} className={`flex items-center gap-3 rounded-[12px] border p-4 ${index === processing ? "border-[#2447d8] bg-[#f5f7ff]" : index < processing ? "border-[#d9dee5] bg-white" : "border-transparent text-[#8a919c]"}`}><span className={`grid size-6 place-items-center rounded-full ${index < processing ? "bg-[#176d4a] text-white" : index === processing ? "bg-[#2447d8] text-white" : "bg-[#dfe3e8]"}`}>{index < processing ? <Check size={14}/> : index + 1}</span><span className="text-sm font-semibold">{item}</span></div>)}</div>
      </div>}

      {step === 4 && previewImage && <div className="grid gap-8 lg:grid-cols-[1.1fr_.9fr]">
        <div className="relative min-h-[480px] overflow-hidden rounded-[14px]"><Image src={previewImage} alt="Live YouCam virtual try-on result" fill sizes="(max-width: 1024px) 100vw, 55vw" unoptimized className="object-cover"/></div>
        <div className="flex flex-col justify-center">
          <LiveBadge label="Returned by YouCam"/>
          <h2 className="mt-5 text-4xl font-semibold tracking-[-.04em]">Your live preview is ready.</h2>
          <p className="mt-4 leading-7 text-[#626a77]">Save it now, then upload a newly captured wearing photo after you have the physical garment.</p>
          <div className="mt-7 grid gap-3 sm:grid-cols-2"><Button onClick={save}>Save verification <ArrowRight size={17}/></Button><DownloadPreviewButton source={previewImage} name="mirrorproof-youcam-preview"/></div>
          <Button className="mt-3" variant="ghost" onClick={() => setStep(2)}>Generate again</Button>
        </div>
      </div>}
    </div>
  </div>;
}
