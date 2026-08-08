# Architecture

```mermaid
flowchart LR
  UI[Next.js App Router UI] --> API[Route handlers]
  API --> YC[YouCam V4 adapter]
  YC --> FS[Presigned file upload]
  YC --> TASK[Async task polling]
  API --> STORE[Optional Supabase adapter + schema]
  API --> CV[Verification engine]
  CV --> IMG[Sharp normalization + duplicate gate]
  CV --> PROFILE[Colour and edge profiles]
  CV --> SCORE[Versioned scoring]
  STORE --> RET[Retailer aggregates]
```

MirrorProof is one live-only Next.js application. Server route handlers own secret-bearing work. Sessions and completed comparison metadata currently use browser storage; the SQL migration and private-storage adapter are prepared boundaries, not an enabled photo-retention path. Verification images are compared transiently in server memory.
