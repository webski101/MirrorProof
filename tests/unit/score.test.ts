import { describe, expect, it } from "vitest";
import { calculateOverall, reliabilityLabel, validateWeights } from "@/lib/verification/score";
import { badgeEligibility } from "@/lib/verification/badge";
import { explain } from "@/lib/verification/explanations";
import { analysisConfidence, confidenceDecision } from "@/lib/verification/quality";
import { recommendation } from "@/lib/verification/recommendations";

describe("verification scoring",()=>{
 it("calculates the configured weighted score",()=>expect(calculateOverall({colour:94,pattern:91,silhouette:82,length:76,preservation:93})).toBe(88));
 it("validates weights",()=>{expect(validateWeights({a:.6,b:.4})).toBe(true);expect(validateWeights({a:.6,b:.5})).toBe(false)});
 it.each([[95,"Highly reliable"],[80,"Mostly reliable"],[65,"Noticeable differences"],[40,"Significant visual mismatch"]])("labels %s",(score,label)=>expect(reliabilityLabel(score)).toBe(label));
 it("applies the transparent badge policy",()=>{expect(badgeEligibility({count:2,overall:99,confidence:99,metrics:[99]})).toBe("Insufficient evidence");expect(badgeEligibility({count:5,overall:88,confidence:82,metrics:[85,78,91]})).toBe("MirrorProof Verified");expect(badgeEligibility({count:5,overall:88,confidence:82,metrics:[85,62,91]})).toBe("Review recommended")});
 it("creates deterministic explanations",()=>expect(explain({colour:92,pattern:90,silhouette:82,length:65,preservation:91})).toEqual(expect.arrayContaining(["The colour and pattern were reproduced consistently.","The real garment appears longer than the virtual preview."])));
 it("rejects low confidence",()=>{const value=analysisConfidence({pose:30,torsoVisibility:35,resolution:80,sharpness:40,lighting:30,poseMatch:25,obstruction:30});expect(confidenceDecision(value).accepted).toBe(false)});
 it("recommends action from the weakest metric",()=>expect(recommendation({code:"MP-004",count:8,colour:90,pattern:82,silhouette:77,length:54})).toContain("garment-length"));
});
