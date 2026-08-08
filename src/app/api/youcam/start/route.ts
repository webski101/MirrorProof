import { NextResponse } from "next/server";
import { uploadToYouCam } from "@/lib/youcam/upload";
import { createClothesTask } from "@/lib/youcam/create-clothes-task";
import { pollTask } from "@/lib/youcam/get-task-status";
import { YouCamError } from "@/lib/youcam/errors";
import type { YouCamGarmentCategory } from "@/lib/youcam/types";

const supported=new Set<YouCamGarmentCategory>(["upper_body","outer"]);
export async function POST(request:Request){try{const body=await request.formData();const person=body.get("person"),garment=body.get("garment"),category=body.get("category") as YouCamGarmentCategory;if(!(person instanceof File)||!(garment instanceof File)||!supported.has(category))return NextResponse.json({error:"Add valid person and upper-body garment images."},{status:400});const toDescriptor=async(file:File)=>({name:file.name,type:(file.type==="image/png"?"image/png":"image/jpeg") as "image/png"|"image/jpeg",size:file.size,bytes:new Uint8Array(await file.arrayBuffer())});const [srcFileId,refFileId]=await Promise.all([uploadToYouCam(await toDescriptor(person)),uploadToYouCam(await toDescriptor(garment))]);const taskId=await createClothesTask({srcFileId,refFileId,garmentCategory:category});const result=await pollTask(taskId);return NextResponse.json({taskId,state:result.state,resultUrl:result.url});}catch(error){const known=error instanceof YouCamError?error:new YouCamError("UnexpectedError");console.error("youcam.start.failed",{code:known.code,status:known.status});return NextResponse.json({error:known.message,code:known.code},{status:known.status});}}
