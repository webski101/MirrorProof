import "server-only";
import { youCamFetch } from "@/lib/youcam/client";
import { createTaskResponseSchema } from "@/lib/youcam/schemas";
import { YOUCAM_CLOTHES_V4_PATH, type YouCamGarmentCategory } from "@/lib/youcam/types";
import { YouCamError } from "@/lib/youcam/errors";

export async function createClothesTask(input:{srcFileId:string;refFileId:string;garmentCategory:YouCamGarmentCategory}){const payload=await youCamFetch(YOUCAM_CLOTHES_V4_PATH,{method:"POST",body:JSON.stringify({src_file_id:input.srcFileId,ref_file_id:input.refFileId,garment_category:input.garmentCategory,change_shoes:false})});const parsed=createTaskResponseSchema.safeParse(payload);if(!parsed.success)throw new YouCamError("UnexpectedTaskResponse");return parsed.data.data.task_id;}
