import { afterEach, describe, expect, it, vi } from "vitest";
import { GET } from "@/app/api/youcam/download/route";

describe("preview download route", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("returns an approved remote image as an attachment", async () => {
    const bytes = new Uint8Array([137, 80, 78, 71]);
    const remoteFetch = vi.fn().mockResolvedValue(new Response(bytes, { headers: { "content-type": "image/png", "content-length": String(bytes.byteLength) } }));
    vi.stubGlobal("fetch", remoteFetch);
    const source = encodeURIComponent("https://mirrorproof-results.s3.amazonaws.com/result.png");
    const response = await GET(new Request(`http://localhost/api/youcam/download?url=${source}&name=MirrorProof%20MP123`));

    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toBe("image/png");
    expect(response.headers.get("content-disposition")).toBe('attachment; filename="MirrorProof-MP123.png"');
    expect(new Uint8Array(await response.arrayBuffer())).toEqual(bytes);
  });

  it("rejects URLs outside the approved result hosts", async () => {
    const remoteFetch = vi.fn();
    vi.stubGlobal("fetch", remoteFetch);
    const source = encodeURIComponent("https://example.com/result.png");
    const response = await GET(new Request(`http://localhost/api/youcam/download?url=${source}`));

    expect(response.status).toBe(400);
    expect(remoteFetch).not.toHaveBeenCalled();
  });
});
