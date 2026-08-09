"use client";

import Image from "next/image";
import { useState } from "react";
import { Columns2, Eye, Layers3 } from "lucide-react";

const isUnoptimized = (src: string) => src.startsWith("blob:") || src.startsWith("http");

export function BeforeAfter({ previewSrc, realitySrc }: { previewSrc: string; realitySrc: string }) {
  const [value, setValue] = useState(52);
  const [overlay, setOverlay] = useState(false);
  return <div>
    <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
      <div><p className="dossier-label">Visual comparison</p><div className="mt-1 text-sm font-semibold">Drag between preview and reality</div></div>
      <button className={`btn focus-ring button-press ${overlay ? "btn--primary" : "btn--outline"}`} onClick={() => setOverlay(!overlay)}>{overlay ? <Layers3 size={15}/> : <Eye size={15}/>}Torso aid</button>
    </div>
    <div className="comparison-stage">
      <Image src={realitySrc} alt="Real wearing photo" fill sizes="(max-width: 1024px) 100vw, 55vw" unoptimized={isUnoptimized(realitySrc)} className="object-cover"/>
      <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - value}% 0 0)` }}>
        <Image src={previewSrc} alt="Virtual preview" fill sizes="(max-width: 1024px) 100vw, 55vw" unoptimized={isUnoptimized(previewSrc)} className="object-cover"/>
      </div>
      <div className="comparison-stage__divider" style={{ left: `${value}%` }}><span className="comparison-stage__handle"><Columns2 size={18}/></span></div>
      {overlay && <div className="comparison-stage__aid pointer-events-none"><span className="absolute bottom-2 left-2 bg-[var(--color-ink)] px-2 py-1 text-[10px] font-bold text-[var(--color-paper)]">Visual aid only</span></div>}
      <input aria-label="Compare virtual preview and reality" className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0" type="range" min="15" max="85" value={value} onChange={(event) => setValue(Number(event.target.value))}/>
      <span className="comparison-stage__tag comparison-stage__tag--left">Preview</span>
      <span className="comparison-stage__tag comparison-stage__tag--right">Reality</span>
    </div>
  </div>;
}
