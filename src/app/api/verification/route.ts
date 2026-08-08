import { NextResponse } from "next/server";
import { compareVerificationImages, VerificationImageError } from "@/lib/verification/compare-images";
import { parseAllowedResultUrl } from "@/lib/youcam/result-url";

export const runtime = "nodejs";

async function readFile(value: FormDataEntryValue | null, required: boolean) {
  if (!(value instanceof File)) {
    if (required) throw new VerificationImageError("missing_image", "Add both the saved preview and a real wearing photo.");
    return undefined;
  }
  if (!value.type.startsWith("image/")) throw new VerificationImageError("unsupported_image", "Only image uploads can be compared.");
  return Buffer.from(await value.arrayBuffer());
}

async function fetchPreview(value: FormDataEntryValue | null) {
  if (typeof value !== "string") throw new VerificationImageError("missing_preview", "The saved YouCam preview could not be found.");
  let url: URL;
  try { url = parseAllowedResultUrl(value); } catch { throw new VerificationImageError("invalid_preview", "The preview must come from YouCam or configured private storage."); }
  const response = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(15_000) });
  if (!response.ok) throw new VerificationImageError("expired_preview", "The temporary YouCam preview has expired.", ["Generate a new preview, then run the comparison before its URL expires."]);
  const contentLength = Number(response.headers.get("content-length") ?? 0);
  if (contentLength > 10_000_000) throw new VerificationImageError("image_too_large", "The preview exceeds the 10 MB comparison limit.");
  const bytes = Buffer.from(await response.arrayBuffer());
  if (bytes.byteLength > 10_000_000) throw new VerificationImageError("image_too_large", "The preview exceeds the 10 MB comparison limit.");
  return bytes;
}

export async function POST(request: Request) {
  try {
    const form = await request.formData();
    const [preview, reality, original] = await Promise.all([
      fetchPreview(form.get("previewUrl")),
      readFile(form.get("reality"), true),
      readFile(form.get("original"), false),
    ]);
    const result = await compareVerificationImages({ preview, reality: reality!, original });
    return NextResponse.json(result);
  } catch (error) {
    const known = error instanceof VerificationImageError
      ? error
      : new VerificationImageError("comparison_failed", "The images could not be compared. Try clear JPEG or PNG photos.", [], 500);
    console.error("verification.failed", { code: known.code, status: known.status });
    return NextResponse.json({ error: known.message, code: known.code, tips: known.tips }, { status: known.status });
  }
}
