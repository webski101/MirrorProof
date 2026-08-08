# Contributing

Use Node 20.9 or newer and pnpm. Create a focused branch, keep API keys in `.env.local`, and never add personal image fixtures. Before opening a pull request, run `pnpm lint`, `pnpm typecheck`, `pnpm test`, and `pnpm build`. Any scoring change must update the engine version, methodology, tests, and migration strategy. Any YouCam contract change must be verified against official documentation and recorded in `docs/YOUCAM_INTEGRATION_NOTES.md`.
