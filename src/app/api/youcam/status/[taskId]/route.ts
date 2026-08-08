import { NextResponse } from "next/server";
import { getTaskStatus } from "@/lib/youcam/get-task-status";
import { YouCamError } from "@/lib/youcam/errors";
export async function GET(_:Request,{params}:{params:Promise<{taskId:string}>}){try{const {taskId}=await params;return NextResponse.json(await getTaskStatus(taskId));}catch(error){const known=error instanceof YouCamError?error:new YouCamError("UnexpectedError");return NextResponse.json({error:known.message,code:known.code},{status:known.status});}}
