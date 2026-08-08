import { NextResponse } from "next/server";
import { parseAllowedResultUrl } from "@/lib/youcam/result-url";

export const runtime = "nodejs";

const MAX_DOWNLOAD_BYTES = 15_000_000;
const extensionFor = (contentType: string) => contentType.includes("png") ? "png" : contentType.includes("webp") ? "webp" : "jpg";
const safeName = (value: string | null) => (value ?? "mirrorproof-preview").replace(/[^a-zA-Z0-9_-]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80) || "mirrorproof-preview";

export async function GET(request: Request) {
  try {
    const requestUrl = new URL(request.url);
    const source = requestUrl.searchParams.get("url");
    if (!source) return NextResponse.json({ error: "The preview URL is missing." }, { status: 400 });
    const url = parseAllowedResultUrl(source);
    const response = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(20_000) });
    if (!response.ok) return NextResponse.json({ error: "The temporary preview is unavailable or has expired." }, { status: 410 });

    const contentType = response.headers.get("content-type")?.split(";")[0].trim().toLowerCase() ?? "";
    if (!contentType.startsWith("image/")) return NextResponse.json({ error: "The remote file is not an image." }, { status: 415 });
    const contentLength = Number(response.headers.get("content-length") ?? 0);
    if (contentLength > MAX_DOWNLOAD_BYTES) return NextResponse.json({ error: "The preview is too large to download." }, { status: 413 });
    const bytes = new Uint8Array(await response.arrayBuffer());
    if (bytes.byteLength > MAX_DOWNLOAD_BYTES) return NextResponse.json({ error: "The preview is too large to download." }, { status: 413 });

    const filename = `${safeName(requestUrl.searchParams.get("name"))}.${extensionFor(contentType)}`;
    return new Response(bytes, {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Content-Length": String(bytes.byteLength),
        "Content-Disposition": `attachment; filename="${filename}"`,
        "Cache-Control": "private, no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return NextResponse.json({ error: "This preview cannot be downloaded from its current URL." }, { status: 400 });
  }
}
