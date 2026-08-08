import { calculateOverall, reliabilityLabel } from "@/lib/verification/score";
import { explain } from "@/lib/verification/explanations";
import { analysisConfidence, confidenceDecision, type QualitySignals } from "@/lib/verification/quality";
import { verificationConfig } from "@/lib/verification/config";
import type { VerificationMetrics } from "@/lib/types";
export function buildVerificationResult(metrics:VerificationMetrics,quality:QualitySignals){const confidence=analysisConfidence(quality);const decision=confidenceDecision(confidence);if(!decision.accepted)return decision;const overall=calculateOverall(metrics);return {...metrics,overall,confidence,label:reliabilityLabel(overall),explanation:explain(metrics,quality.lighting),engineVersion:verificationConfig.version};}
