# Design — MirrorProof

A locked design system for the complete application. Every page reads this file
before visual changes are made. Extend it intentionally; do not create local themes.

## Genre

Editorial — luxury fashion evidence lab.

## Macrostructure family

- Marketing pages: Split Studio with H2 diptych proof and alternating evidence panels.
- App pages: Workbench with task-first controls, large image stages, and compact dossiers.
- Content pages: Long Document with a 64-character measure and tabular evidence notes.

## Theme

- Paper: archival ivory, `oklch(96% 0.012 72)`.
- Ink: warm near-black, `oklch(19% 0.014 42)`.
- Accent: restrained oxblood, `oklch(42% 0.145 25)`.
- Axes: light / roman-serif / warm.
- Accent is reserved for primary actions, active progress, focus, and the score marker.

## Typography

- Display: Cormorant Garamond, weight 600–700, roman only.
- Body: Manrope, weight 400–700.
- Data: Manrope with tabular numerals and increased tracking.
- Display tracking: `-0.045em`; body measure: 48–68 characters.

## Spacing

Use the named 4-point scale in `tokens.css`. Page sections change rhythm deliberately;
app controls remain compact while marketing sections breathe.

## Motion

- One quiet entrance on the marketing thesis.
- Functional progress and comparison motion only inside workflows.
- Animate transform and opacity; reduced motion becomes an opacity crossfade under 150 ms.

## Microinteractions stance

- Silent success; explicit inline errors; no celebratory toasts.
- Focus is immediate and visible; touch targets are at least 44 px.
- Destructive actions stay recoverable where possible.

## CTA voice

- Primary: oxblood fill, compact rectangular silhouette, action-first copy.
- Secondary: ink hairline outline or underlined editorial link.
- Buttons never wrap and share the same 48 px control height as inputs.

## Per-page allowances

- Marketing may use the existing MirrorProof triptych as an editorial contact sheet.
- App pages use submitted images only; function carries the page.
- Methodology is typography-led and does not use decorative enrichment.

## What pages MUST share

- Edge-aligned navigation and mast-headed footer.
- Archival ivory, warm ink, and oxblood accent.
- Cormorant Garamond + Manrope.
- Hairline rules, squared controls, and restrained corner radii.
- Plain-language limitations beside every score or preview.

## What pages MAY differ on

- Marketing alternates proof left/right; workflows keep the active task dominant.
- Retailer analytics may be denser and tabular.
- Methodology may use a narrower reading measure.

## Exports

`tokens.css` is the canonical source. Tailwind v4 maps the same roles:

```css
@theme {
  --color-paper: oklch(96% 0.012 72);
  --color-paper-2: oklch(92.5% 0.017 72);
  --color-ink: oklch(19% 0.014 42);
  --color-muted: oklch(46% 0.014 52);
  --color-rule: oklch(78% 0.018 66);
  --color-accent: oklch(42% 0.145 25);
  --font-display: var(--font-cormorant), serif;
  --font-body: var(--font-manrope), sans-serif;
  --spacing-md: 1.5rem;
  --ease-out: cubic-bezier(0.16, 1, 0.3, 1);
}
```

DTCG: colour roles retain the same OKLCH strings; display/body are font-family
tokens; spacing values are dimension tokens. shadcn mapping: background = paper,
foreground = ink, primary = accent, muted = rule, ring = focus, radius = 0.375rem.

