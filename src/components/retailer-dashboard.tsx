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
const badgeStyle = {"MirrorProof Verified":"bg-[#e8f4ee] text-[#176d4a]","Review recommended":"bg-[#fff3dc] text-[#8b5505]","Insufficient evidence":"bg-[#eef1f5] text-[#59616d]","Verification unavailable":"bg-[#f0f1f3] text-[#737b87]"};

export function RetailerDashboard() {
  const [sessions, setSessions] = useState<VerificationSession[]>([]);
  const [loaded, setLoaded] = useState(false);
  useEffect(() => { setSessions(getSessions()); setLoaded(true); }, []);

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
      const badge = badgeEligibility({ count: results.length, overall, confidence, metrics: metricKeys.map((key) => metrics[key]) });
      return { name, count: results.length, overall, confidence, weakest, badge };
    }).sort((a, b) => b.count - a.count);
  }, [verified]);

  if (!loaded) return <main className="shell py-20">Loading live analytics...</main>;
  const averageScore = verified.length ? Math.round(verified.reduce((sum, session) => sum + session.result!.overall, 0) / verified.length) : 0;
  const verifiedProducts = summaries.filter((summary) => summary.badge === "MirrorProof Verified").length;
  const reviewProducts = summaries.filter((summary) => summary.badge === "Review recommended").length;
  const stats: Array<{label:string;value:string;note:string;Icon:LucideIcon}> = [
    {label:"Completed comparisons",value:String(verified.length),note:"Live results in this browser",Icon:Eye},
    {label:"Average reliability",value:verified.length ? String(averageScore) : "—",note:"Across completed comparisons",Icon:CircleGauge},
    {label:"Verified garments",value:String(verifiedProducts),note:"Requires at least 3 results",Icon:BadgeCheck},
    {label:"Garments requiring review",value:String(reviewProducts),note:"Based only on live evidence",Icon:PackageSearch},
  ];

  return <main className="shell py-10">
    <div className="flex flex-wrap items-end justify-between gap-5"><div><LiveBadge label="Live browser data"/><h1 className="display mt-5 text-5xl md:text-7xl">Preview intelligence.</h1><p className="mt-4 max-w-2xl text-[#626a77]">Every number below comes from completed image comparisons in this browser. No sample records are included.</p></div><ButtonLink href="/try-on" variant="outline">New verification <ArrowUpRight size={16}/></ButtonLink></div>

    <section className="mt-9 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">{stats.map(({label,value,note,Icon})=><article key={label} className="surface p-5"><div className="flex items-center justify-between text-sm text-[#69707d]"><span>{label}</span><Icon size={18} className="text-[#2447d8]"/></div><div className="mt-7 text-4xl font-semibold tracking-[-.04em]">{value}</div><div className="mt-2 text-xs text-[#69707d]">{note}</div></article>)}</section>

    {verified.length === 0 ? <section className="mt-5 grid min-h-[360px] place-items-center rounded-[14px] border border-dashed border-[#b8c0cc] bg-white p-8 text-center"><div className="max-w-md"><span className="mx-auto grid size-14 place-items-center rounded-[14px] bg-[#e8edff] text-[#2447d8]"><ScanLine/></span><h2 className="mt-6 text-3xl font-semibold tracking-[-.04em]">No live results yet.</h2><p className="mt-3 leading-7 text-[#626a77]">Create a YouCam preview, then upload a new photo of the person physically wearing that garment. This dashboard will populate only after the live comparison completes.</p><ButtonLink className="mt-7" href="/try-on">Start first verification</ButtonLink></div></section> : <>
      <section className="mt-5 surface overflow-hidden"><div className="p-6"><h2 className="text-lg font-bold">Garment performance</h2><p className="mt-1 text-xs text-[#69707d]">Badge policy requires 3 valid results, 85 average score, 75 confidence, and no metric below 70.</p></div><div className="overflow-x-auto"><table className="w-full min-w-[720px] text-left text-sm"><thead className="bg-[#eef1f5] text-xs text-[#646c78]"><tr><th className="px-6 py-3">Garment</th><th className="px-4 py-3">Evidence</th><th className="px-4 py-3">Score</th><th className="px-4 py-3">Confidence</th><th className="px-4 py-3">Weakest</th><th className="px-4 py-3">Status</th></tr></thead><tbody>{summaries.map((summary)=><tr key={summary.name} className="border-t border-[#e2e5e9]"><td className="px-6 py-4 font-semibold">{summary.name}</td><td className="px-4 py-4">{summary.count}</td><td className="px-4 py-4 font-bold">{summary.overall}</td><td className="px-4 py-4">{summary.confidence}%</td><td className="px-4 py-4 capitalize">{summary.weakest}</td><td className="px-4 py-4"><span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-bold ${badgeStyle[summary.badge]}`}>{summary.badge}</span></td></tr>)}</tbody></table></div></section>
      <section className="py-12"><h2 className="text-2xl font-semibold tracking-[-.04em]">Recent live comparisons</h2><div className="mt-5 grid gap-3 md:grid-cols-3">{verified.slice(0, 6).map((session)=><a href={`/sessions/${session.id}/result`} className="surface focus-ring p-5 transition hover:border-[#2447d8]" key={session.id}><div className="flex justify-between gap-3"><span className="text-xs font-bold text-[#2447d8]">{session.id}</span><span className="text-xs text-[#69707d]">{formatDate(session.createdAt)}</span></div><h3 className="mt-5 font-bold">{session.garmentName}</h3><div className="mt-2 text-sm text-[#69707d]">Reliability score <strong className="text-[#111318]">{session.result!.overall}</strong></div></a>)}</div></section>
    </>}
  </main>;
}
