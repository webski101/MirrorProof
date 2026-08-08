# YouCam Clothes VTO integration notes

Last verified against the official YouCam/Perfect Corp documentation on 8 August 2026.

## Authentication and server

- Authentication is HTTP Bearer authentication: `Authorization: Bearer <API_KEY>`.
- Production documentation server: `https://yce-api-01.makeupar.com`.
- MirrorProof reads the key only in server code through `YOUCAM_API_KEY` and permits a server override through `YOUCAM_API_BASE_URL`.

## Exact upload workflow

1. POST JSON to `/s2s/v2.0/file` with `files`, an array of `{ content_type, file_name, file_size }`.
2. The response contains `data.files[].file_id` and one or more `requests` containing `method`, `url`, and `headers`.
3. PUT the exact image bytes to the returned presigned URL using the returned `Content-Type` and `Content-Length` headers.
4. Pass the resulting `file_id` into the task creation request. The upload URL and image bytes must never be logged.

The current overview page documents `/s2s/v2.0/file`. A downloadable OpenAPI snapshot observed by search tooling still contained version-specific legacy file paths; MirrorProof follows the current rendered V4 integration guide and isolates the path in one adapter constant so it can be updated safely.

## Clothes VTO V4

- Create: `POST /s2s/v2.0/task/cloth-v4`
- Poll: `GET /s2s/v2.0/task/cloth-v4/{task_id}`
- Required source: exactly one of `src_file_id` or `src_file_url`.
- Required reference: exactly one of `ref_file_id` or `ref_file_url`.
- `garment_category` is required when a reference image is provided.
- Optional `change_shoes` defaults to `true` and only affects `full_body` or `lower_body`.

Confirmed V4 category values: `full_body`, `lower_body`, `upper_body`, `shoes`, `auto`, `outer`. MirrorProof currently sends only `upper_body` or `outer` because the MVP supports upper-body garments and jackets.

Task creation returns `{ status: 200, data: { task_id: string } }`. The task ID can be queried for 24 hours according to the schema description.

The documentation instructs polling at the returned or documented polling interval until `task_status` is `success` or `error`; missed polling can allow a task to expire and later return `InvalidTaskId`. MirrorProof uses capped exponential backoff with an overall timeout. The overview success example returns `data.results.url` with `data.task_status: "success"`; the currently expanded V4 GET panel shows a simplified top-level `url` valid for two hours. The parser accepts both completed shapes and tolerates null or collection placeholders while processing. Result URLs remain temporary in the current browser-local session flow.

## Image requirements

- Formats: JPEG/JPG or PNG.
- File size: less than 10 MB.
- Recommended dimensions: 1024 x 768.
- Minimum documented recommendation: 512 x 384; the preprocess error table also states the long side must be at least 128 px.
- Maximum side: 4096 px.
- One front-facing person, face unobstructed, standing, with shoulders visible.
- Product references must be a front-facing single garment, not a composite image.

## Errors

HTTP/application errors include `InvalidAccessToken`, `InvalidParameters`, `CreditInsufficiency`, `BadRequest`, `InvalidTaskId`, rate limiting (429), and task timeout (500). Processing codes include `exceed_max_filesize`, `error_below_min_image_size`, `error_pose`, `error_invalid_ref`, `error_apply_region_mismatch`, `error_invalid_src`, `invalid_parameter`, `error_download_image`, `error_nsfw_content_detected`, `error_editing_failed`, and `unknown_internal_error`.

Sources: [AI Clothes VTO reference](https://docs.perfectcorp.com/reference/ai_clothes), [API playground](https://yce.perfectcorp.com/api-console/en/api-playground/ai-clothes/), [product overview](https://yce.perfectcorp.com/ai-api/products/ai-clothes-changer-api), and [hackathon page](https://youcam-api.devpost.com/).
