export const verificationConfig = {
  version:"mirrorproof-1.0.0",
  formulaVersion:"1.0",
  weights:{colour:.30,pattern:.25,silhouette:.20,length:.15,preservation:.10},
  minimums:{width:512,height:384,confidence:60,pose:55,torsoVisibility:.72,blurVariance:35},
  labels:[{min:90,label:"Highly reliable"},{min:75,label:"Mostly reliable"},{min:60,label:"Noticeable differences"},{min:0,label:"Significant visual mismatch"}],
} as const;
