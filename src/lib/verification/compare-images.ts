import "server-only";

import sharp from "sharp";
import { buildVerificationResult } from "@/lib/verification";
import type { VerificationMetrics, VerificationResult } from "@/lib/types";
import type { QualitySignals } from "@/lib/verification/quality";

const WIDTH = 256;
const HEIGHT = 384;
const CHANNELS = 3;

type DecodedImage = {
  pixels: Buffer;
  sourceWidth: number;
  sourceHeight: number;
  grey: Float32Array;
  edges: Float32Array;
};

export class VerificationImageError extends Error {
  constructor(public code: string, message: string, public tips: string[] = [], public status = 422) {
    super(message);
    this.name = "VerificationImageError";
  }
}

function clamp(value: number) {
  return Math.max(0, Math.min(100, Math.round(value)));
}

async function decodeImage(bytes: Buffer): Promise<DecodedImage> {
  if (bytes.byteLength > 10_000_000) throw new VerificationImageError("image_too_large", "Each image must be smaller than 10 MB.");
  const source = sharp(bytes, { failOn: "error" }).rotate();
  const metadata = await source.metadata();
  if (!metadata.width || !metadata.height || Math.min(metadata.width, metadata.height) < 128) {
    throw new VerificationImageError("image_too_small", "The image resolution is too low for a reliable comparison.", ["Use an image at least 512 × 384 pixels."]);
  }
  if (!["jpeg", "png", "webp"].includes(metadata.format ?? "")) {
    throw new VerificationImageError("unsupported_image", "Use a JPEG, PNG, or WebP image.");
  }
  const { data } = await source
    .resize(WIDTH, HEIGHT, { fit: "cover", position: "centre" })
    .removeAlpha()
    .toColourspace("srgb")
    .raw()
    .toBuffer({ resolveWithObject: true });
  const grey = new Float32Array(WIDTH * HEIGHT);
  for (let index = 0; index < grey.length; index += 1) {
    const offset = index * CHANNELS;
    grey[index] = data[offset] * 0.299 + data[offset + 1] * 0.587 + data[offset + 2] * 0.114;
  }
  const edges = new Float32Array(grey.length);
  for (let y = 1; y < HEIGHT - 1; y += 1) {
    for (let x = 1; x < WIDTH - 1; x += 1) {
      const index = y * WIDTH + x;
      const dx = grey[index + 1] - grey[index - 1];
      const dy = grey[index + WIDTH] - grey[index - WIDTH];
      edges[index] = Math.min(255, Math.hypot(dx, dy));
    }
  }
  return { pixels: data, sourceWidth: metadata.width, sourceHeight: metadata.height, grey, edges };
}

function regionBounds(region: "torso" | "face" | "full") {
  if (region === "torso") return { x0: 0.18, x1: 0.82, y0: 0.28, y1: 0.9 };
  if (region === "face") return { x0: 0.24, x1: 0.76, y0: 0.02, y1: 0.34 };
  return { x0: 0, x1: 1, y0: 0, y1: 1 };
}

function histogram(image: DecodedImage, region: "torso" | "face" | "full") {
  const bounds = regionBounds(region);
  const bins = new Float64Array(48);
  let samples = 0;
  for (let y = Math.floor(bounds.y0 * HEIGHT); y < Math.floor(bounds.y1 * HEIGHT); y += 2) {
    for (let x = Math.floor(bounds.x0 * WIDTH); x < Math.floor(bounds.x1 * WIDTH); x += 2) {
      const offset = (y * WIDTH + x) * CHANNELS;
      bins[Math.min(15, image.pixels[offset] >> 4)] += 1;
      bins[16 + Math.min(15, image.pixels[offset + 1] >> 4)] += 1;
      bins[32 + Math.min(15, image.pixels[offset + 2] >> 4)] += 1;
      samples += 1;
    }
  }
  const denominator = Math.max(1, samples * 3);
  return Array.from(bins, (value) => value / denominator);
}

function histogramIntersection(left: number[], right: number[]) {
  return clamp(left.reduce((sum, value, index) => sum + Math.min(value, right[index]), 0) * 300);
}

function edgeHistogram(image: DecodedImage) {
  const bins = new Float64Array(12);
  let samples = 0;
  const bounds = regionBounds("torso");
  for (let y = Math.floor(bounds.y0 * HEIGHT); y < Math.floor(bounds.y1 * HEIGHT); y += 2) {
    for (let x = Math.floor(bounds.x0 * WIDTH); x < Math.floor(bounds.x1 * WIDTH); x += 2) {
      const magnitude = image.edges[y * WIDTH + x];
      bins[Math.min(11, Math.floor(magnitude / 22))] += 1;
      samples += 1;
    }
  }
  return Array.from(bins, (value) => value / Math.max(1, samples));
}

function cosine(left: number[], right: number[]) {
  let dot = 0;
  let leftMagnitude = 0;
  let rightMagnitude = 0;
  for (let index = 0; index < left.length; index += 1) {
    dot += left[index] * right[index];
    leftMagnitude += left[index] ** 2;
    rightMagnitude += right[index] ** 2;
  }
  if (!leftMagnitude || !rightMagnitude) return 0;
  return clamp((dot / Math.sqrt(leftMagnitude * rightMagnitude)) * 100);
}

function edgeProfiles(image: DecodedImage) {
  const rows = new Array<number>(HEIGHT).fill(0);
  const columns = new Array<number>(WIDTH).fill(0);
  for (let y = Math.floor(HEIGHT * 0.2); y < Math.floor(HEIGHT * 0.94); y += 1) {
    for (let x = Math.floor(WIDTH * 0.12); x < Math.floor(WIDTH * 0.88); x += 1) {
      const value = image.edges[y * WIDTH + x];
      rows[y] += value;
      columns[x] += value;
    }
  }
  return { rows, columns };
}

function meanAbsoluteDifference(left: Float32Array, right: Float32Array) {
  let total = 0;
  for (let index = 0; index < left.length; index += 4) total += Math.abs(left[index] - right[index]);
  return total / Math.ceil(left.length / 4) / 255 * 100;
}

function imageQuality(image: DecodedImage) {
  let brightness = 0;
  let edgeTotal = 0;
  for (let index = 0; index < image.grey.length; index += 4) {
    brightness += image.grey[index];
    edgeTotal += image.edges[index];
  }
  const samples = Math.ceil(image.grey.length / 4);
  const meanBrightness = brightness / samples;
  const lighting = clamp(100 - Math.max(0, 48 - meanBrightness) * 1.5 - Math.max(0, meanBrightness - 210) * 1.5);
  const sharpness = clamp(edgeTotal / samples * 4.2);
  const resolution = clamp(Math.min(image.sourceWidth / 512, image.sourceHeight / 384) * 100);
  return { lighting, sharpness, resolution };
}

function buildMetrics(preview: DecodedImage, reality: DecodedImage, original?: DecodedImage): VerificationMetrics {
  const previewProfiles = edgeProfiles(preview);
  const realityProfiles = edgeProfiles(reality);
  const colour = histogramIntersection(histogram(preview, "torso"), histogram(reality, "torso"));
  const pattern = clamp(histogramIntersection(edgeHistogram(preview), edgeHistogram(reality)) * 0.55 + cosine(edgeHistogram(preview), edgeHistogram(reality)) * 0.45);
  const silhouette = clamp(cosine(previewProfiles.columns, realityProfiles.columns) * 0.55 + cosine(previewProfiles.rows, realityProfiles.rows) * 0.45);
  const length = cosine(previewProfiles.rows.slice(Math.floor(HEIGHT * 0.48)), realityProfiles.rows.slice(Math.floor(HEIGHT * 0.48)));
  const preservationReference = original ?? reality;
  const preservation = histogramIntersection(histogram(preview, "face"), histogram(preservationReference, "face"));
  return { colour, pattern, silhouette, length, preservation };
}

export async function compareVerificationImages(input: { preview: Buffer; reality: Buffer; original?: Buffer }): Promise<VerificationResult> {
  const [preview, reality, original] = await Promise.all([
    decodeImage(input.preview),
    decodeImage(input.reality),
    input.original ? decodeImage(input.original) : Promise.resolve(undefined),
  ]);
  const difference = meanAbsoluteDifference(preview.grey, reality.grey);
  if (difference < 1.25) {
    throw new VerificationImageError(
      "duplicate_images",
      "The reality photo appears identical or nearly identical to the virtual preview.",
      ["Upload a new camera photo taken while physically wearing the garment.", "Do not upload the downloaded YouCam preview."],
    );
  }
  const previewProfiles = edgeProfiles(preview);
  const realityProfiles = edgeProfiles(reality);
  const realityQuality = imageQuality(reality);
  const metrics = buildMetrics(preview, reality, original);
  const quality: QualitySignals = {
    pose: 84,
    torsoVisibility: reality.sourceHeight >= reality.sourceWidth ? 88 : 72,
    resolution: realityQuality.resolution,
    sharpness: realityQuality.sharpness,
    lighting: realityQuality.lighting,
    poseMatch: clamp(cosine(previewProfiles.columns, realityProfiles.columns) * 0.6 + cosine(previewProfiles.rows, realityProfiles.rows) * 0.4),
    obstruction: 82,
  };
  const result = buildVerificationResult(metrics, quality);
  if (!("overall" in result)) {
    throw new VerificationImageError("low_confidence", result.message, result.tips);
  }
  return result;
}
