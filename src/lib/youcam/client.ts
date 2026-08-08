import "server-only";
import { toYouCamError, YouCamError } from "@/lib/youcam/errors";

export function getYouCamConfig(){const apiKey=process.env.YOUCAM_API_KEY;const baseUrl=process.env.YOUCAM_API_BASE_URL||"https://yce-api-01.makeupar.com";if(!apiKey)throw new YouCamError("MissingApiKey","Live mode is not configured. Add YOUCAM_API_KEY on the server.",503);return {apiKey,baseUrl};}
export async function youCamFetch(path:string,init:RequestInit={}){const {apiKey,baseUrl}=getYouCamConfig();const response=await fetch(`${baseUrl}${path}`,{...init,headers:{Authorization:`Bearer ${apiKey}`,"Content-Type":"application/json",...init.headers},cache:"no-store"});const requestId=response.headers.get("x-request-id")??"not-provided";const payload=await response.json().catch(()=>null);console.info("youcam.request",{path,status:response.status,requestId});if(!response.ok)throw toYouCamError(payload,response.status);return payload;}
