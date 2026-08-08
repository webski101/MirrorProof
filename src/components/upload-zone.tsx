"use client";
import Image from "next/image";
import { Camera, RefreshCw, Upload } from "lucide-react";
import { useRef } from "react";

export function UploadZone({image,onChange,label="Upload photo"}:{image?:string;onChange:(value:string,file:File)=>void;label?:string}){
  const input=useRef<HTMLInputElement>(null);
  const select=(file?:File)=>{if(file)onChange(URL.createObjectURL(file),file);};
  return <div className="relative min-h-[370px] overflow-hidden rounded-[14px] border border-dashed border-[#aeb6c2] bg-[#eef1f4]">
    {image?<><Image src={image} alt="Selected upload preview" fill sizes="(max-width: 1024px) 100vw, 55vw" unoptimized className="object-cover"/><button type="button" onClick={()=>input.current?.click()} className="focus-ring absolute bottom-4 left-4 inline-flex items-center gap-2 rounded-[11px] border border-white/60 bg-white/95 px-4 py-2 text-sm font-semibold"><RefreshCw size={16}/>Replace photo</button></>:<button type="button" onClick={()=>input.current?.click()} className="focus-ring grid min-h-[370px] w-full place-items-center p-8 text-center"><span><span className="mx-auto grid size-14 place-items-center rounded-[14px] bg-white text-[#2447d8] shadow-sm"><Camera/></span><strong className="mt-5 block text-lg">{label}</strong><span className="mt-2 block text-sm text-[#68717d]">JPEG or PNG, under 10 MB</span><span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[#2447d8]"><Upload size={16}/>Choose image</span></span></button>}
    <input ref={input} hidden type="file" accept="image/jpeg,image/png" onChange={(e)=>select(e.target.files?.[0])}/>
  </div>
}
