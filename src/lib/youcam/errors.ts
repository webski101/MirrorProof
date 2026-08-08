import { youCamErrorSchema } from "@/lib/youcam/schemas";

const safeMessages: Record<string,string> = {
  InvalidAccessToken:"YouCam authentication failed. Check the server API key.",
  InvalidApiKey:"YouCam authentication failed. Check the server API key.",
  CreditInsufficiency:"This YouCam account needs more processing units.",
  InvalidParameters:"One or more images or garment settings are unsupported.",
  InvalidTaskId:"This processing task expired or could not be found. Start a new try-on.",
  error_pose:"A clear front-facing person could not be detected.",
  error_nsfw_content_detected:"The image could not be processed by the safety filter.",
  exceed_max_filesize:"The image exceeds YouCam's size limits.",
};
export class YouCamError extends Error { constructor(public code:string, message?:string, public status=502){super(message??safeMessages[code]??"YouCam could not complete this request.");this.name="YouCamError";} }
export function toYouCamError(payload:unknown,status:number){const parsed=youCamErrorSchema.safeParse(payload);return parsed.success?new YouCamError(parsed.data.error_code,undefined,status):new YouCamError("UnexpectedResponse",undefined,status)}
