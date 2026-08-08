import "server-only";
import { uploadResponseSchema } from "@/lib/youcam/schemas";
import { youCamFetch } from "@/lib/youcam/client";
import { YOUCAM_FILE_PATH, type UploadDescriptor } from "@/lib/youcam/types";
import { YouCamError } from "@/lib/youcam/errors";

export async function uploadToYouCam(file:UploadDescriptor){if(file.size>=10_000_000)throw new YouCamError("exceed_max_filesize",undefined,400);const payload=await youCamFetch(YOUCAM_FILE_PATH,{method:"POST",body:JSON.stringify({files:[{content_type:file.type==="image/jpeg"?"image/jpg":file.type,file_name:file.name,file_size:file.size}]})});const parsed=uploadResponseSchema.safeParse(payload);if(!parsed.success)throw new YouCamError("UnexpectedUploadResponse");const item=parsed.data.data.files[0];const request=item.requests[0];if(!item||!request)throw new YouCamError("MissingUploadRequest");const response=await fetch(request.url,{method:request.method,headers:Object.fromEntries(Object.entries(request.headers).map(([k,v])=>[k,String(v)])),body:Buffer.from(file.bytes)});if(!response.ok)throw new YouCamError("UploadFailed","The image upload did not complete. Please retry.",502);return item.file_id;}
