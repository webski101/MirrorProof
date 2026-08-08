"use client";

import { HERO_ASSET } from "@/lib/data";
import type { VerificationResult, VerificationSession } from "@/lib/types";

const KEY = "mirrorproof:sessions";

export function getSessions(): VerificationSession[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return [];
    const stored = JSON.parse(raw) as Array<Partial<VerificationSession> & { demoMode?: boolean }>;
    return stored
      .filter((session) => session.demoMode !== true && typeof session.id === "string" && typeof session.previewImage === "string")
      .map((session) => ({
        id: session.id!,
        createdAt: session.createdAt ?? new Date().toISOString(),
        status: session.status ?? "awaiting_reality",
        personImage: session.personImage,
        garmentImage: session.garmentImage ?? HERO_ASSET,
        garmentName: session.garmentName ?? "Previously selected garment",
        garmentCategory: session.garmentCategory ?? "outer",
        previewImage: session.previewImage!,
        realImage: session.realImage,
        result: session.result,
      }));
  } catch { return []; }
}

export function getSession(id: string): VerificationSession | undefined {
  return getSessions().find((session) => session.id === id);
}

export function createSession(input: Pick<VerificationSession, "personImage" | "garmentImage" | "garmentName" | "garmentCategory" | "previewImage">): VerificationSession {
  const id = `MP${crypto.randomUUID().replaceAll("-", "").slice(0, 6).toUpperCase()}`;
  const session: VerificationSession = { id, ...input, createdAt:new Date().toISOString(), status:"awaiting_reality" };
  localStorage.setItem(KEY, JSON.stringify([session, ...getSessions()]));
  return session;
}

export function verifySession(id: string, realImage: string, result: VerificationResult): VerificationSession {
  const sessions = getSessions();
  const existing = sessions.find((item) => item.id === id);
  if (!existing) throw new Error("This live verification session is no longer available in this browser.");
  const updated: VerificationSession = { ...existing, status:"verified", realImage, result:{...result} };
  localStorage.setItem(KEY, JSON.stringify([updated, ...sessions.filter((item)=>item.id!==id)]));
  return updated;
}

export function deleteSession(id: string) {
  localStorage.setItem(KEY, JSON.stringify(getSessions().filter((item)=>item.id!==id)));
}
