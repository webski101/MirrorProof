"use client";
/* eslint-disable react-hooks/set-state-in-effect -- browser storage hydrates after mount */

import { useEffect, useMemo, useState } from "react";
import { ArrowUpRight, BadgeCheck, CircleGauge, Eye, PackageSearch, ScanLine } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { LiveBadge } from "@/components/live-badge";
import { ButtonLink } from "@/components/ui/button";
import { getSessions } from "@/lib/session-store";
import { badgeEligibility } from "@/lib/verification/badge";
import { formatDate } from "@/lib/utils";
import type { MetricKey, VerificationSession } from "@/lib/types";

const metricKeys: MetricKey[] = ["colour", "pattern", "silhouette", "length", "preservation"];
const badgeClass = {"MirrorProof Verified": "status-mark--verified", "Review recommended": "status-mark--review", "Insufficient evidence": "status-mark--neutral", "Verification unavailable": "status-mark--neutral"};

export function RetailerDashboard() {
  const [sessions, setSessions] = useState<VerificationSession[]>([]);
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {setSessions(getSessions()); setLoaded(true);}, []);
  const verified = useMemo(() => sessions.filter((session) => session.status === "verified" && session.result), [sessions]);
  const summaries = useMemo(() => {
    const groups = new Map<string, VerificationSession[]>();
    for (const session of verified) groups.set(session.garmentName, [...(groups.get(session.garmentName) ?? []), session]);
    return [...groups.entries()].map(([name, entries]) => {
      const results = entries.flatMap((entry) => entry.result ? [entry.result] : []);
      const average = (values: number[]) => Math.round(values.reduce((sum, value) => sum + value, 0) / values.length);
      const metrics = Object.fromEntries(metricKeys.map((key) => [key, average(results.map((result) => result[key]))])) as Record<MetricKey, number>;
      const weakest = metricKeys.reduce((lowest, key) => metrics[key] < metrics[lowest] ? key : lowest, metricKeys[0]);
      const overall = average(results.map((result) => result.overall));
      const confidence = average(results.map((result) => result.confidence));
      return {name, count: results.length, overall, confidence, weakest, badge: badgeEligibility({count: results.length, overall, confidence, metrics: metricKeys.map((key) => metrics[key])})};
    }).sort((a, b) => b.count - a.count);
  }, [verified]);

  if (!loaded) return <main className="shell py-20">Loading live analytics…</main>;
  const averageScore = verified.length ? Math.round(verified.reduce((sum, session) => sum + session.result!.overall, 0) / verified.length) : 0;
  const verifiedProducts = summaries.filter((summary) => summary.badge === "MirrorProof Verified").length;
  const reviewProducts = summaries.filter((summary) => summary.badge === "Review recommended").length;
  const stats: Array<{label: string; value: string; note: string; Icon: LucideIcon}> = [
    {label: "Completed comparisons", value: String(verified.length), note: "Live results in this browser", Icon: Eye},
    {label: "Average reliability", value: verified.length ? String(averageScore) : "—", note: "Across completed comparisons", Icon: CircleGauge},
    {label: "Verified garments", value: String(verifiedProducts), note: "Requires at least 3 results", Icon: BadgeCheck},
    {label: "Garments requiring review", value: String(reviewProducts), note: "Based only on live evidence", Icon: PackageSearch},
  ];

  return <main className="app-page"><div className="shell">
    <header className="app-intro"><div><LiveBadge label="Live browser data"/><h1 className="display mt-6">Performance, without samples.</h1></div><div><p>Every number below comes from completed image comparisons stored in this browser. Empty means no evidence yet.</p><ButtonLink className="mt-6" href="/try-on" variant="outline">New verification <ArrowUpRight size={16}/></ButtonLink></div></header>

    <section className="stats-ledger mt-8">{stats.map(({label, value, note, Icon}) => <article className="stat-cell" key={label}><div className="flex items-center justify-between gap-3 text-sm text-[var(--color-muted)]"><span>{label}</span><Icon size={18} className="text-[var(--color-accent)]"/></div><div className="stat-cell__value tnum">{value}</div><div className="stat-cell__note">{note}</div></article>)}</section>

    {verified.length === 0 ? <section className="empty-dossier mt-8"><div className="max-w-md"><ScanLine className="mx-auto text-[var(--color-accent)]" size={38}/><h2 className="display mt-6 text-5xl">No evidence yet.</h2><p className="mt-4 leading-7 text-[var(--color-muted)]">Create a YouCam preview, then upload a distinct photo of the person wearing the physical garment. This view populates only after the comparison completes.</p><ButtonLink className="mt-7" href="/try-on">Start first verification</ButtonLink></div></section> : <>
      <section className="py-12"><div className="grid gap-5 md:grid-cols-[minmax(0,1fr)_minmax(16rem,.55fr)] md:items-end"><h2 className="display text-5xl">Evidence by product.</h2><p className="max-w-md text-xs leading-6 text-[var(--color-muted)]">Badge policy: 3 valid results, average score 85, confidence 75, and no metric below 70.</p></div>
        <div className="mt-7 overflow-x-auto"><table className="evidence-table"><thead><tr><th>Garment</th><th>Evidence</th><th>Score</th><th>Confidence</th><th>Weakest</th><th>Status</th></tr></thead><tbody>{summaries.map((summary) => <tr key={summary.name}><td data-label="Garment" className="font-semibold">{summary.name}</td><td data-label="Evidence" className="tnum">{summary.count}</td><td data-label="Score" className="tnum font-bold">{summary.overall}</td><td data-label="Confidence" className="tnum">{summary.confidence}%</td><td data-label="Weakest" className="capitalize">{summary.weakest}</td><td data-label="Status"><span className={`status-mark ${badgeClass[summary.badge]}`}>{summary.badge}</span></td></tr>)}</tbody></table></div>
      </section>
      <section className="pb-16"><p className="dossier-label">Recent comparisons</p><div className="recent-evidence mt-5">{verified.slice(0, 6).map((session) => <a href={`/sessions/${session.id}/result`} className="recent-evidence__item focus-ring" key={session.id}><span className="text-xs font-bold text-[var(--color-accent)]">{session.id}</span><span><strong>{session.garmentName}</strong><span className="mt-1 block text-sm text-[var(--color-muted)]">Reliability {session.result!.overall}</span></span><span className="text-xs text-[var(--color-muted)]">{formatDate(session.createdAt)}</span></a>)}</div></section>
    </>}
  </div></main>;
}
