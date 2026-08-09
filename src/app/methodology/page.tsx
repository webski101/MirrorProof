import { AlertTriangle, Camera, Droplets, Eye, Ruler, ScanSearch, ShieldCheck, Waves } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";

const metrics = [
  [Droplets, "Colour consistency", "30%", "Normalized colour distributions in the central garment region."],
  [Waves, "Pattern and texture", "25%", "Garment-region edge density and visible structure."],
  [ScanSearch, "Silhouette consistency", "20%", "Horizontal and vertical edge profiles after normalization."],
  [Ruler, "Garment length", "15%", "Relative lower-torso coverage using row profiles."],
  [Eye, "Person preservation", "10%", "Visible upper identity-region consistency when available."],
] as const;

const labels = [["90–100", "Highly reliable"], ["75–89", "Mostly reliable"], ["60–74", "Noticeable differences"], ["0–59", "Significant visual mismatch"]] as const;

export default function MethodologyPage() {
  return <main className="method-document">
    <header className="method-document__header"><p className="dossier-label">Methodology · current engine</p><h1 className="display method-document__title mt-5">Useful evidence, honest limits.</h1><p className="mt-7 max-w-2xl text-lg leading-8 text-[var(--color-muted)]">MirrorProof measures visible consistency between a virtual clothing preview and a distinct physical-wearing photo. It does not measure physical fit.</p></header>

    <section className="method-section">
      <div className="method-section__intro"><h2>How the comparison works</h2><p>The engine first confirms the images are distinct and usable. Only then does it calculate a score.</p></div>
      <ol className="method-steps">{["Validate image signature, dimensions, lighting, and sharpness", "Reject a downloaded preview reused as the reality photo", "Correct orientation and normalize both images", "Compare central garment colour and edge profiles", "Calculate five weighted visible-consistency metrics", "Generate deterministic explanations and confidence"].map((item) => <li key={item}>{item}</li>)}</ol>
    </section>

    <section className="method-section">
      <div className="method-section__intro"><h2>Versioned score formula</h2><p>The weights live in one configuration file and are stored with the engine version for each result.</p></div>
      <div className="formula-ledger">{metrics.map(([Icon, title, weight, copy]) => <article className="formula-row" key={title}><div className="flex items-center justify-between gap-3"><span className="formula-row__weight tnum">{weight}</span><Icon className="text-[var(--color-accent)]" size={18}/></div><div><h3 className="mt-3 text-sm font-bold">{title}</h3><p>{copy}</p></div></article>)}</div>
    </section>

    <section className="method-section">
      <div className="method-section__intro"><h2>Confidence before score</h2><p>Input conditions shape whether the system is confident enough to show a comparison at all.</p></div>
      <div className="limit-pair"><article className="notice notice--accent"><Camera className="mt-1 shrink-0"/><span><strong className="block">Input quality</strong>Framing, torso visibility, resolution, sharpness, lighting, profile alignment, and obstruction risk shape confidence.</span></article><article className="notice notice--warning"><AlertTriangle className="mt-1 shrink-0"/><span><strong className="block">Not physical fit</strong>The score cannot determine comfort, exact sizing, fabric quality, stretch, construction, medical suitability, or movement.</span></article></div>
    </section>

    <section className="method-section">
      <div className="method-section__intro"><h2>Transient comparison</h2><p>The live comparison route processes the submitted comparison images in server memory and does not upload them to Supabase.</p></div>
      <div><div className="notice notice--accent"><ShieldCheck className="mt-1 shrink-0"/><span>YouCam separately processes the source photo and garment image to generate the virtual preview.</span></div><dl className="mt-7">{labels.map(([range, label]) => <div className="data-row" key={range}><dt className="tnum">{range}</dt><dd>{label}</dd></div>)}</dl></div>
    </section>

    <div className="pt-10"><ButtonLink href="/try-on">Start a verification</ButtonLink></div>
  </main>;
}
