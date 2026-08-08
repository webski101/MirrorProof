# Methodology

MirrorProof produces a visual consistency estimate, not a physical-fit claim. It validates image signatures, dimensions, lighting, and sharpness; rejects duplicate preview uploads; corrects orientation; and normalizes imagery with Sharp. The current MVP supports upper-body garments and outerwear. A MediaPipe pose adapter exists as an experimental module, but the live comparison route does not currently depend on it.

Version `mirrorproof-1.0.0` weights colour 30%, pattern/texture 25%, silhouette 20%, relative garment length 15%, and person preservation 10%. Colour uses normalized RGB histograms in the central garment region. Pattern uses edge-density distributions, silhouette uses horizontal and vertical edge profiles, length compares lower-torso row profiles, and preservation compares the visible upper identity region against the original image when available.

Confidence is based on framing heuristics, torso visibility, resolution, sharpness, lighting, profile alignment, and obstruction risk. Below 60, the engine withholds the score and asks for a better image. Labels are 90 to 100 Highly reliable, 75 to 89 Mostly reliable, 60 to 74 Noticeable differences, and below 60 Significant visual mismatch.

Live comparison images are processed transiently in server memory. This comparison step does not upload the original or reality photo to Supabase. Session metadata and browser object URLs remain local to the current browser unless a separate persistence feature is explicitly enabled.

Different cameras, lighting, pose, fabric movement, image compression, styling, and obstructions can affect the estimate. MirrorProof cannot assess comfort, exact sizing, stretch, fabric quality, construction, medical suitability, or movement.
