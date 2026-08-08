"use client";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useState } from "react";
import { Camera, ScanSearch, Shirt } from "lucide-react";

const steps=[
  {title:"Create the preview",copy:"Upload a clear photo, choose one upper-body garment, and generate a YouCam virtual try-on.",icon:Shirt},
  {title:"Return after delivery",copy:"Open the saved verification ID and add one real photo wearing the delivered garment.",icon:Camera},
  {title:"Compare what changed",copy:"Review five explainable visual metrics, analysis confidence, and catalogue recommendations.",icon:ScanSearch},
];
export function LandingSteps(){const [active,setActive]=useState(0);const reduce=useReducedMotion();return <div className="grid gap-5 lg:grid-cols-[.8fr_1.2fr]">
  <div className="grid gap-2">{steps.map((step,index)=><button key={step.title} onClick={()=>setActive(index)} className={`focus-ring flex items-center gap-4 rounded-[14px] border p-4 text-left transition ${active===index?"border-[#2447d8] bg-white":"border-transparent hover:bg-white/70"}`}><span className={`grid size-10 place-items-center rounded-[11px] ${active===index?"bg-[#2447d8] text-white":"bg-[#e4e8ed] text-[#4b5360]"}`}><step.icon size={20}/></span><span><strong className="block">{step.title}</strong><span className="mt-1 block text-sm text-[#69707d]">Step {index+1}</span></span></button>)}</div>
  <div className="grid min-h-72 place-items-center overflow-hidden rounded-[14px] border border-[#d9dee5] bg-[#111318] p-8 text-white"><AnimatePresence mode="wait"><motion.div key={active} initial={reduce?false:{opacity:0,y:12}} animate={{opacity:1,y:0}} exit={reduce?undefined:{opacity:0,y:-8}} transition={{duration:.3}} className="max-w-lg"><div className="text-[5rem] font-semibold leading-none text-[#7891ff]">0{active+1}</div><h3 className="mt-5 text-3xl font-semibold tracking-[-.045em]">{steps[active].title}</h3><p className="mt-3 max-w-md text-base leading-7 text-[#c9ced8]">{steps[active].copy}</p></motion.div></AnimatePresence></div>
  </div>}
