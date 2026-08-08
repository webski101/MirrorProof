# Inspiration

Virtual try-on is persuasive before purchase, but its story usually ends at the generated image. We wanted to close the loop after delivery.

# What it does

MirrorProof saves a YouCam virtual try-on as a verification session, compares it with a real wearing photo, and produces an explainable Preview Reliability Score. Retailers see aggregate product reliability, weak metrics, badge eligibility, and catalogue recommendations.

# How we built it

We used Next.js App Router, TypeScript, Tailwind CSS, owned UI components, a prepared Supabase schema and storage adapter, YouCam Clothes VTO V4, Sharp, Zod, Recharts, Vitest, and Playwright. A MediaPipe pose adapter is included as experimental groundwork but is not required by the live comparison route.

# How YouCam API is used

The server requests presigned file uploads, uploads the shopper and garment images, creates a `/s2s/v2.0/task/cloth-v4` task, polls documented terminal states with capped backoff, validates responses, and returns the temporary result to the browser session.

# Challenges we ran into

Photo comparisons are easily distorted by pose, lighting, crop, and obstruction. We added duplicate rejection, a confidence gate, normalized image regions, and deterministic colour and edge-profile metrics. We also isolated the live adapter because in-progress and completed V4 responses use different result placeholders.

# Accomplishments

We built a two-stage shopper journey, deterministic multi-metric analysis, transparent badge policy, privacy controls, live-only YouCam generation, browser-local retailer analytics, and recoverable processing states.

# What we learned

Trust comes from showing limitations and evidence, not only a polished AI image. Aggregate failures can be as useful to a retailer as individual successes are to shoppers.

# What’s next for MirrorProof

Calibrate metrics on consented paired datasets, add webhook completion, scheduled retention cleanup, more garment categories after validation, retailer exports, and A/B testing for catalogue improvements.

# Built with

Next.js, React, TypeScript, Tailwind CSS, YouCam API, Supabase, Sharp, Zod, Recharts, Vitest, Playwright, and pnpm.
