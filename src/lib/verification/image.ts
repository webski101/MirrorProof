import "server-only";
import sharp from "sharp";
export async function normalizeImage(bytes:Buffer){const image=sharp(bytes,{failOn:"error"}).rotate();const meta=await image.metadata();if(!["jpeg","png"].includes(meta.format??""))throw new Error("Unsupported image signature. Use JPEG or PNG.");if((meta.width??0)<128||(meta.height??0)<128)throw new Error("Image resolution is too low.");return image.removeAlpha().resize(768,1024,{fit:"cover",position:"centre"}).withMetadata({orientation:1}).jpeg({quality:90}).toBuffer();}
