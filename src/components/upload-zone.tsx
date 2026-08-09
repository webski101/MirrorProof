"use client";

import Image from "next/image";
import { Camera, RefreshCw, Upload } from "lucide-react";
import { useRef } from "react";

export function UploadZone({image, onChange, label = "Upload photo"}: {image?: string; onChange: (value: string, file: File) => void; label?: string}) {
  const input = useRef<HTMLInputElement>(null);
  const select = (file?: File) => { if (file) onChange(URL.createObjectURL(file), file); };

  return <div className="upload-zone">
    {image ? <>
      <Image src={image} alt="Selected upload preview" fill sizes="(max-width: 1024px) 100vw, 55vw" unoptimized className="object-cover"/>
      <button type="button" onClick={() => input.current?.click()} className="btn btn--outline focus-ring button-press upload-zone__replace"><RefreshCw size={16}/>Replace photo</button>
    </> : <button type="button" onClick={() => input.current?.click()} className="upload-zone__empty focus-ring">
      <span>
        <span className="upload-zone__glyph"><Camera/></span>
        <strong className="mt-6 block font-[family-name:var(--font-display)] text-3xl font-semibold">{label}</strong>
        <span className="mt-2 block text-sm text-[var(--color-muted)]">JPEG or PNG · under 10 MB</span>
        <span className="editorial-link mt-6"><Upload size={16}/>Choose image</span>
      </span>
    </button>}
    <input ref={input} hidden type="file" accept="image/jpeg,image/png" onChange={(event) => select(event.target.files?.[0])}/>
  </div>;
}
