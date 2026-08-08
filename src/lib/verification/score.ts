import { verificationConfig } from "@/lib/verification/config";
import type { VerificationMetrics } from "@/lib/types";

export function validateWeights(weights:Record<string,number>){const values=Object.values(weights);return values.every(x=>x>=0&&x<=1)&&Math.abs(values.reduce((a,b)=>a+b,0)-1)<1e-9;}
export function calculateOverall(metrics:VerificationMetrics){if(!validateWeights(verificationConfig.weights))throw new Error("Metric weights must total 1");const w=verificationConfig.weights;return Math.round(metrics.colour*w.colour+metrics.pattern*w.pattern+metrics.silhouette*w.silhouette+metrics.length*w.length+metrics.preservation*w.preservation);}
export function reliabilityLabel(score:number){return verificationConfig.labels.find(x=>score>=x.min)?.label??"Significant visual mismatch";}
