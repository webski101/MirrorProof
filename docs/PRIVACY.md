# Privacy and image handling

MirrorProof requests explicit consent before each personal-image workflow. Live try-on sends the source and garment images to YouCam under its documented limits. The later verification step decodes and normalizes the preview and reality image transiently in server memory; it does not upload the original or reality image to Supabase. API keys and the optional Supabase service role key are server-only. Logs contain request IDs, status transitions, and safe error codes, never image bytes, signed URLs, or secrets.

Current sessions are stored in browser localStorage and can be deleted from the session page. YouCam result URLs are temporary. `IMAGE_RETENTION_DAYS` is reserved for an optional future persistence path; enabling it requires explicit consent, private access controls, and scheduled deletion. MirrorProof has no simulated runtime path.
