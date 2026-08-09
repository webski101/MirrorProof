"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useState } from "react";

const steps = [
  {title: "Create the preview", copy: "Upload a clear person photo and one upper-body garment. The live YouCam API returns the virtual try-on."},
  {title: "Return after delivery", copy: "Keep the verification in this browser. Later, add a newly captured photo wearing the physical garment."},
  {title: "Compare what changed", copy: "MirrorProof calculates five visible-consistency metrics and shows where the preview aligned or differed."},
];

export function LandingSteps() {
  const [active, setActive] = useState(0);
  const reduce = useReducedMotion();

  return <div className="step-showcase">
    <div className="step-showcase__tabs" role="tablist" aria-label="MirrorProof workflow">
      {steps.map((step, index) => <button key={step.title} type="button" role="tab" aria-selected={active === index} onClick={() => setActive(index)} className="step-showcase__tab focus-ring">
        <span className="step-showcase__number tnum">0{index + 1}</span>
        <strong className="block whitespace-nowrap">{step.title}</strong>
      </button>)}
    </div>
    <div className="step-showcase__stage" role="tabpanel">
      <AnimatePresence mode="wait">
        <motion.div key={active} initial={reduce ? false : {opacity: 0, y: 12}} animate={{opacity: 1, y: 0}} exit={reduce ? undefined : {opacity: 0, y: -8}} transition={{duration: 0.3}} className="max-w-xl">
          <div className="step-showcase__stage-number tnum">0{active + 1}</div>
          <h3 className="display mt-8 text-4xl md:text-6xl">{steps[active].title}</h3>
          <p className="mt-5 max-w-lg text-base leading-7 text-[var(--color-paper-3)]">{steps[active].copy}</p>
        </motion.div>
      </AnimatePresence>
    </div>
  </div>;
}
