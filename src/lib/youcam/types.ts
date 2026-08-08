export const YOUCAM_FILE_PATH = "/s2s/v2.0/file";
export const YOUCAM_CLOTHES_V4_PATH = "/s2s/v2.0/task/cloth-v4";

export type YouCamGarmentCategory = "full_body" | "lower_body" | "upper_body" | "shoes" | "auto" | "outer";
export type YouCamTaskState = "running" | "success" | "error";
export type UploadDescriptor = { name:string; type:"image/jpeg"|"image/png"; size:number; bytes:Uint8Array };
