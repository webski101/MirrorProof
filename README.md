# MirrorProof

**See it virtually. Verify it in reality.**

MirrorProof is a live-only trust layer for AI clothing virtual try-on. A shopper uploads their own person and garment photos, creates a YouCam preview, saves a browser-local verification session, then returns with a new physical-wearing photo. MirrorProof compares visible colour, pattern, silhouette, relative garment length, and person preservation to produce an explainable Preview Reliability Score.

MirrorProof provides a visual consistency estimate. It does not guarantee sizing, comfort, fabric quality, construction, medical suitability, or physical fit.

## Runtime behavior

There is no simulated runtime mode and no seeded score path. Preview generation always calls YouCam Clothes VTO V4. Verification always analyzes the submitted images. Retailer analytics remain empty until genuine completed comparisons exist in the current browser.

```mermaid
flowchart LR
  Shopper[Shopper uploads two images] --> Routes[Next.js route handlers]
  Routes --> YouCam[YouCam Clothes VTO V4]
  YouCam --> Upload[Presigned image upload]
  YouCam --> Poll[Task polling]
  Poll --> Session[Browser-local live session]
  Shopper --> Verify[Sharp normalization + duplicate gate]
  Verify --> Score[Versioned image-derived metrics]
  Score --> Session
  Session --> Retailer[Live browser analytics]
```

## Prerequisites

- Node.js 20.9 or newer
- pnpm 11 or newer
- A valid YouCam API key
- Optional Supabase project with Postgres and private Storage

## Install and run

```powershell
pnpm install
Copy-Item .env.example .env.local
pnpm dev
```

Open `http://localhost:3000`.

## Environment variables

```env
YOUCAM_API_KEY=
YOUCAM_API_BASE_URL=https://yce-api-01.makeupar.com
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
IMAGE_RETENTION_DAYS=30
```

`YOUCAM_API_KEY` and `SUPABASE_SERVICE_ROLE_KEY` are read only in server modules. Never prefix them with `NEXT_PUBLIC_`.

## Live workflow

1. Upload a clear person photo and consent to YouCam processing.
2. Upload a clean photo of one upper-body garment and choose its category.
3. MirrorProof sends both images to the server, which performs the documented YouCam presigned-upload and V4 task flow.
4. Save the returned YouCam preview as a browser-local verification session.
5. After obtaining the physical garment, upload a different photo of the same person wearing it.
6. The verification route compares the images transiently in server memory and returns an image-derived score or a specific quality error.

API failures are shown as failures. The application never substitutes a placeholder preview or prewritten score.

## Supabase setup

```bash
supabase link --project-ref <project-ref>
supabase db push
```

The migrations create product, session, and result tables, an aggregate reliability view, row-level-security defaults, and a private `verification-images` bucket. Current photo persistence is intentionally not enabled; doing so requires an explicit retention and access-control decision.

## Main routes

- `/` product overview
- `/try-on` live preview creation
- `/sessions/[id]` saved live verification session
- `/sessions/[id]/verify` physical-photo upload and quality checks
- `/sessions/[id]/result` image-derived comparison result
- `/retailer` analytics calculated from live browser sessions
- `/methodology` scoring, confidence, privacy, and limits

## Testing and quality checks

```bash
pnpm lint
pnpm typecheck
pnpm test
pnpm exec playwright install chromium
pnpm build
pnpm test:e2e
```

Vitest covers scoring, confidence, image comparison, response schemas, upload sequencing, task creation, polling, failures, and timeouts. Paid YouCam calls are mocked in automated tests only. Playwright intercepts the two network endpoints so test runs cannot consume YouCam credits; those mocks are not present in application runtime code.

## Privacy and deletion

- Clear consent is required before both personal-image stages.
- The live comparison route does not persist original or physical-wearing photos to Supabase.
- JPEG/PNG MIME type and file signatures are validated by the normalization layer.
- Server image decoding corrects orientation and produces normalized pixels without retaining uploaded metadata.
- Logs exclude image bytes, secrets, and signed URLs.
- A browser-local session can be deleted from its session page.
- YouCam result URLs are temporary.

See [docs/PRIVACY.md](docs/PRIVACY.md).

## Known limitations

- The MVP supports shirts, tops, jackets, and other upper-body garments.
- Production metric calibration requires a larger consented paired-image dataset.
- Camera, lighting, pose, fabric motion, compression, and styling can change visual similarity.
- Browser object URLs do not survive every browser restart; durable private persistence is not enabled yet.
- The MediaPipe adapter is experimental and is not used by the live comparison route.
- The current flow polls synchronously; production scale should use verified webhooks when available.

## Documentation

- [Architecture](docs/ARCHITECTURE.md)
- [Methodology](docs/METHODOLOGY.md)
- [Privacy](docs/PRIVACY.md)
- [Devpost description](docs/DEVPOST_DESCRIPTION.md)
- [YouCam integration notes](docs/YOUCAM_INTEGRATION_NOTES.md)

## License

MIT.
