import { NextResponse } from "next/server";
import { z } from "zod";
const schema=z.object({garmentName:z.string().trim().min(1).max(120),garmentCategory:z.enum(["upper_body","outer"])});
export async function POST(request:Request){const parsed=schema.safeParse(await request.json().catch(()=>null));if(!parsed.success)return NextResponse.json({error:"Add a garment name and supported category."},{status:400});return NextResponse.json({id:`MP${crypto.randomUUID().replaceAll("-","").slice(0,10).toUpperCase()}`,...parsed.data,status:"preview_ready",createdAt:new Date().toISOString()},{status:201});}
