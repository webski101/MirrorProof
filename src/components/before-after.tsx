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
      <div className="text-sm font-semibold">Preview and reality slider</div>
      <button className={`focus-ring inline-flex items-center gap-2 rounded-[10px] border px-3 py-2 text-xs font-semibold ${overlay ? "border-[#2447d8] bg-[#e8edff] text-[#1733ac]" : "border-[#d0d6de] bg-white"}`} onClick={() => setOverlay(!overlay)}>{overlay ? <Layers3 size={15}/> : <Eye size={15}/>}Torso aid</button>
    </div>
    <div className="relative aspect-[4/3] overflow-hidden rounded-[14px] border border-[#cdd3dc] bg-[#dfe3e8]">
      <Image src={realitySrc} alt="Real wearing photo" fill sizes="(max-width: 1024px) 100vw, 55vw" unoptimized={isUnoptimized(realitySrc)} className="object-cover"/>
      <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - value}% 0 0)` }}>
        <Image src={previewSrc} alt="Virtual preview" fill sizes="(max-width: 1024px) 100vw, 55vw" unoptimized={isUnoptimized(previewSrc)} className="object-cover"/>
      </div>
      <div className="absolute inset-y-0 w-0.5 bg-white shadow" style={{ left: `${value}%` }}><span className="absolute left-1/2 top-1/2 grid size-10 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white text-[#2447d8] shadow-lg"><Columns2 size={18}/></span></div>
      {overlay && <div className="pointer-events-none absolute left-[28%] top-[18%] h-[58%] w-[44%] rounded-[14px] border-2 border-dashed border-[#7891ff] bg-[#7891ff]/10"><span className="absolute bottom-2 left-2 rounded-md bg-[#111318]/80 px-2 py-1 text-[10px] font-bold text-white">Visual aid only</span></div>}
      <input aria-label="Compare virtual preview and reality" className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0" type="range" min="15" max="85" value={value} onChange={(event) => setValue(Number(event.target.value))}/>
      <span className="absolute left-3 top-3 rounded-[8px] bg-white/90 px-2 py-1 text-xs font-bold">Preview</span>
      <span className="absolute right-3 top-3 rounded-[8px] bg-white/90 px-2 py-1 text-xs font-bold">Reality</span>
    </div>
  </div>;
}
