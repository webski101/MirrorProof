import { AlertTriangle, Camera, Droplets, Eye, Ruler, ScanSearch, ShieldCheck, Waves } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";

const metrics = [
  [Droplets, "Colour consistency", "30%", "Compares normalized RGB distributions in the central garment region."],
  [Waves, "Pattern and texture", "25%", "Compares garment-region edge density and structure."],
  [ScanSearch, "Silhouette consistency", "20%", "Compares horizontal and vertical edge profiles after normalization."],
  [Ruler, "Garment length", "15%", "Compares relative lower-torso coverage using row profiles."],
  [Eye, "Person preservation", "10%", "Checks visible upper identity-region consistency against the original when available."],
] as const;

export default function MethodologyPage() {
  return <main>
    <section className="shell py-16 md:py-24">
      <p className="label-caps text-[#2447d8]">Methodology</p>
      <h1 className="display mt-5 max-w-4xl text-6xl md:text-8xl">A useful estimate, with honest limits.</h1>
      <p className="mt-7 max-w-2xl text-lg leading-8 text-[#626a77]">MirrorProof measures visible consistency between a virtual clothing preview and a distinct real wearing photo. It does not measure physical fit.</p>
    </section>

    <section className="border-y border-[#d9dee5] bg-white py-20">
      <div className="shell grid gap-12 lg:grid-cols-[.8fr_1.2fr]">
        <div><h2 className="text-3xl font-semibold tracking-[-.04em]">How comparison works</h2><p className="mt-4 leading-7 text-[#626a77]">The engine first confirms that the images differ and are suitable. Only then does it calculate a score.</p></div>
        <ol className="grid gap-3 md:grid-cols-2">{["Validate image signature, dimensions, lighting, and sharpness", "Reject a downloaded preview reused as the reality photo", "Correct orientation and normalize both images", "Compare central garment colour and edge profiles", "Calculate five weighted visual-consistency metrics", "Generate deterministic explanations and confidence"].map((item, index) => <li key={item} className="surface flex gap-4 p-5"><span className="text-sm font-bold text-[#2447d8]">{String(index + 1).padStart(2, "0")}</span><span className="text-sm leading-6">{item}</span></li>)}</ol>
      </div>
    </section>

    <section className="shell py-20">
      <h2 className="text-4xl font-semibold tracking-[-.04em]">Versioned score formula</h2>
      <p className="mt-4 max-w-2xl leading-7 text-[#626a77]">Weights live in one configuration file and are stored with the engine version for every result.</p>
      <div className="mt-9 grid gap-4 md:grid-cols-5">{metrics.map(([Icon, title, weight, copy]) => <article key={title} className="surface p-5"><Icon className="text-[#2447d8]"/><div className="mt-8 text-3xl font-semibold tracking-[-.04em]">{weight}</div><h3 className="mt-3 font-bold">{title}</h3><p className="mt-2 text-xs leading-5 text-[#69707d]">{copy}</p></article>)}</div>
    </section>

    <section className="bg-[#e8ebef] py-20">
      <div className="shell grid gap-6 md:grid-cols-2">
        <article className="surface p-7"><Camera className="text-[#2447d8]"/><h2 className="mt-6 text-2xl font-semibold tracking-[-.04em]">Confidence before score</h2><p className="mt-3 text-sm leading-6 text-[#626a77]">Framing, torso visibility, resolution, sharpness, lighting, profile alignment, and obstruction risk shape analysis confidence. MirrorProof withholds low-confidence scores.</p></article>
        <article className="surface p-7"><AlertTriangle className="text-[#9a5d05]"/><h2 className="mt-6 text-2xl font-semibold tracking-[-.04em]">What it does not measure</h2><p className="mt-3 text-sm leading-6 text-[#626a77]">The score cannot determine comfort, exact sizing, fabric quality, stretch, construction quality, medical suitability, or how a garment feels while moving.</p></article>
      </div>
    </section>

    <section className="shell py-20">
      <div className="grid gap-10 lg:grid-cols-[1fr_1fr]">
        <div><ShieldCheck className="text-[#2447d8]"/><h2 className="mt-6 text-4xl font-semibold tracking-[-.04em]">Transient comparison</h2><p className="mt-4 leading-7 text-[#626a77]">The live comparison route processes images in server memory and does not upload the original or reality photo to Supabase. The YouCam service separately processes the source photo to generate the virtual preview.</p></div>
        <div className="rounded-[14px] border border-[#d9dee5] bg-white p-7"><h3 className="font-bold">Reliability labels</h3><dl className="mt-5 grid gap-4 text-sm">{[["90 to 100", "Highly reliable"], ["75 to 89", "Mostly reliable"], ["60 to 74", "Noticeable differences"], ["0 to 59", "Significant visual mismatch"]].map(([range, label]) => <div key={range} className="flex items-center justify-between gap-4"><dt className="text-[#69707d]">{range}</dt><dd className="font-semibold">{label}</dd></div>)}</dl></div>
      </div>
      <ButtonLink className="mt-10" href="/try-on">Start a verification</ButtonLink>
    </section>
  </main>;
}
