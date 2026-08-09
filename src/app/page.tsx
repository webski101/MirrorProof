import Image from "next/image";
import { ArrowRight, Eye, ScanLine, ShieldCheck } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { LandingSteps } from "@/components/landing-steps";
import { LiveBadge } from "@/components/live-badge";

const evidence = [
  ["Overall reliability", "A weighted estimate calculated from the five visible-consistency metrics."],
  ["Analysis confidence", "Input-quality and alignment checks determine whether the comparison is usable."],
  ["Visible reasoning", "Colour, pattern, silhouette, garment length, and person preservation remain separate."],
  ["Honest limits", "The result does not claim sizing, comfort, construction quality, or physical fit."],
] as const;

export default function Home() {
  return <main>
    <section className="shell home-hero">
      <div className="home-hero__copy reveal">
        <LiveBadge label="Live image workflow"/>
        <h1 className="display home-hero__title mt-7">See it. Then prove it.</h1>
        <p className="home-hero__lede mt-7">MirrorProof compares a live YouCam preview with a later physical-wearing photo, so the generated image can be judged against what arrived.</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <ButtonLink href="/try-on">Start verification <ArrowRight size={17}/></ButtonLink>
          <ButtonLink href="/methodology" variant="outline">Read the method</ButtonLink>
        </div>
      </div>
      <figure className="contact-sheet">
        <div className="contact-sheet__image">
          <Image src="/images/mirrorproof-triptych.png" alt="Person photo, virtual garment preview, and physical comparison arranged side by side" fill priority sizes="(max-width: 960px) 100vw, 58vw" className="object-cover"/>
        </div>
        <figcaption className="contact-sheet__caption"><span>Original</span><span>Virtual preview</span><span>Reality</span></figcaption>
      </figure>
    </section>

    <section className="proof-strip" aria-label="Product principles">
      <div className="shell proof-strip__grid">
        <div className="proof-strip__item"><ShieldCheck size={19}/><span>Images processed with explicit consent</span></div>
        <div className="proof-strip__item"><ScanLine size={19}/><span>Five image-derived visual metrics</span></div>
        <div className="proof-strip__item"><Eye size={19}/><span>No sizing or physical-fit claim</span></div>
      </div>
    </section>

    <section className="shell split-section">
      <div className="split-section__copy-block">
        <h2 className="display split-section__title">A preview is only a promise.</h2>
        <p className="split-section__copy mt-7">Most virtual try-on tools stop when the generated image appears. MirrorProof keeps the thread open until there is a physical garment and a distinct photo to compare.</p>
      </div>
      <div className="split-section__proof"><LandingSteps/></div>
    </section>

    <section className="manifesto-band">
      <div className="shell manifesto-band__inner">
        <p className="dossier-label text-[var(--color-accent-soft)]">One score · visible reasoning</p>
        <p className="manifesto-band__statement mt-8">Confidence should come from <mark>evidence</mark>, not polish.</p>
      </div>
    </section>

    <section className="shell split-section split-section--reverse">
      <div className="split-section__copy-block">
        <h2 className="display split-section__title">One verdict. Nothing hidden.</h2>
        <p className="split-section__copy mt-7">Every completed comparison keeps its inputs, confidence, weighted score, component metrics, and plain-language limitations together.</p>
        <ButtonLink className="mt-8" href="/retailer" variant="outline">Open retailer view</ButtonLink>
      </div>
      <div className="split-section__proof evidence-list">
        {evidence.map(([title, copy]) => <div className="evidence-list__row" key={title}><strong>{title}</strong><span>{copy}</span></div>)}
      </div>
    </section>

    <section className="shell final-action editorial-rule">
      <p className="dossier-label">Begin with two images</p>
      <h2 className="display final-action__title mt-6">Turn a virtual look into a verifiable record.</h2>
      <p className="mt-7 max-w-xl text-lg leading-8 text-[var(--color-muted)]">Create the preview now. Return after the garment arrives to compare what was shown with what became real.</p>
      <ButtonLink className="mt-8" href="/try-on">Start verification <ArrowRight size={17}/></ButtonLink>
    </section>
  </main>;
}
