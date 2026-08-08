"use client";
import { FilesetResolver, PoseLandmarker, type NormalizedLandmark } from "@mediapipe/tasks-vision";

let landmarker:PoseLandmarker|undefined;
export async function detectPose(image:HTMLImageElement,options:{wasmRoot:string;modelPath:string}):Promise<NormalizedLandmark[]>{if(!landmarker){const vision=await FilesetResolver.forVisionTasks(options.wasmRoot);landmarker=await PoseLandmarker.createFromOptions(vision,{baseOptions:{modelAssetPath:options.modelPath},runningMode:"IMAGE",numPoses:1});}return landmarker.detect(image).landmarks[0]??[];}
export function torsoBox(points:NormalizedLandmark[]){const chosen=[points[11],points[12],points[23],points[24]].filter(Boolean);if(chosen.length<4)return null;const xs=chosen.map(x=>x.x),ys=chosen.map(x=>x.y);const pad=.06;return {x:Math.max(0,Math.min(...xs)-pad),y:Math.max(0,Math.min(...ys)-pad),width:Math.min(1,Math.max(...xs)+pad)-Math.max(0,Math.min(...xs)-pad),height:Math.min(1,Math.max(...ys)+pad)-Math.max(0,Math.min(...ys)-pad)};}
