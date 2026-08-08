import { z } from "zod";

export const youCamErrorSchema = z.object({
  status:z.number(),
  error:z.string().optional(),
  error_code:z.string(),
});
export const uploadResponseSchema = z.object({
  status:z.number().optional(),
  data:z.object({ files:z.array(z.object({
    content_type:z.string(), file_name:z.string(), file_id:z.string(),
    requests:z.array(z.object({ method:z.string(), url:z.url(), headers:z.record(z.string(), z.union([z.string(),z.number()])) }))
  })) })
});
export const createTaskResponseSchema = z.object({ status:z.number(), data:z.object({ task_id:z.string().min(1) }) });
const documentedStatusData = z.object({
  status:z.number(),
  data:z.object({
    // YouCam may return queued/processing states before reaching a terminal state.
    task_status:z.string().min(1),
    error:z.unknown().nullable().optional(),
    // While processing, the API may return null or a placeholder collection here.
    results:z.unknown().optional(),
  }),
});
const simplifiedV4Result = z.object({ url:z.url() });
export const taskResultSchema = z.object({ url:z.url() });
export const taskStatusResponseSchema = z.union([documentedStatusData,simplifiedV4Result]);
