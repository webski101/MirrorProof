import { describe, expect, it } from "vitest";
import sharp from "sharp";
import { compareVerificationImages } from "@/lib/verification/compare-images";

async function fixture(colour: string, shift = 0) {
  const lines = Array.from({ length: 18 }, (_, index) => `<path d="M120 ${300 + index * 16 + shift} H392" stroke="#d6def7" stroke-width="3"/>`).join("");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="768">
    <rect width="512" height="768" fill="#e7e4df"/>
    <circle cx="256" cy="150" r="78" fill="#5c3d30"/>
    <path d="M170 120 Q256 40 342 120" stroke="#111318" stroke-width="32" fill="none"/>
    <rect x="110" y="245" width="292" height="430" rx="52" fill="${colour}"/>
    <path d="M256 245 V675" stroke="#111318" stroke-width="8"/>
    ${lines}
  </svg>`;
  return sharp(Buffer.from(svg)).png().toBuffer();
}

describe("image-derived verification", () => {
  it("rejects a preview reused as the reality photo", async () => {
    const preview = await fixture("#2447d8");
    await expect(compareVerificationImages({ preview, reality: preview })).rejects.toMatchObject({ code: "duplicate_images" });
  });

  it("returns bounded metrics for two distinct wearing images", async () => {
    const original = await fixture("#17191f");
    const preview = await fixture("#2447d8");
    const reality = await fixture("#3155d2", 9);
    const result = await compareVerificationImages({ original, preview, reality });
    expect(result.overall).toBeGreaterThanOrEqual(0);
    expect(result.overall).toBeLessThanOrEqual(100);
    expect(result.confidence).toBeGreaterThanOrEqual(60);
    expect(result.engineVersion).toMatch(/^mirrorproof-/);
  });
});
