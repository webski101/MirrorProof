import { describe, expect, it } from "vitest";
import { createTaskResponseSchema, taskStatusResponseSchema, uploadResponseSchema } from "@/lib/youcam/schemas";
describe("YouCam response validation",()=>{
 it("accepts a task ID",()=>expect(createTaskResponseSchema.parse({status:200,data:{task_id:"task-1"}}).data.task_id).toBe("task-1"));
 it("accepts the documented status envelope",()=>expect(taskStatusResponseSchema.safeParse({status:200,data:{task_status:"success",error:null,results:{url:"https://example.com/result.jpg"}}}).success).toBe(true));
 it("accepts queued and processing status envelopes",()=>{
  expect(taskStatusResponseSchema.safeParse({status:200,data:{task_status:"queued",results:null}}).success).toBe(true);
  expect(taskStatusResponseSchema.safeParse({status:200,data:{task_status:"processing",results:[]}}).success).toBe(true);
 });
 it("accepts V4 simplified result",()=>expect(taskStatusResponseSchema.safeParse({url:"https://example.com/result.jpg"}).success).toBe(true));
 it("rejects missing presigned requests",()=>expect(uploadResponseSchema.safeParse({status:200,data:{files:[{file_id:"x"}]}}).success).toBe(false));
});
