export type MetricKey = "colour" | "pattern" | "silhouette" | "length" | "preservation";
export type VerificationMetrics = Record<MetricKey, number>;
export type VerificationResult = VerificationMetrics & {
  overall: number;
  confidence: number;
  label: string;
  explanation: string[];
  engineVersion: string;
};

export type VerificationSession = {
  id: string;
  createdAt: string;
  status: "preview_ready" | "awaiting_reality" | "verified";
  personImage?: string;
  garmentImage: string;
  garmentName: string;
  garmentCategory: "upper_body" | "outer";
  previewImage: string;
  realImage?: string;
  result?: VerificationResult;
};
