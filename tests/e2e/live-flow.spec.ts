import { expect, test } from "@playwright/test";
import path from "node:path";

const testResult = {
  overall: 84,
  colour: 90,
  pattern: 86,
  silhouette: 80,
  length: 77,
  preservation: 89,
  confidence: 85,
  label: "Mostly reliable",
  explanation: ["The live test request returned a valid image-derived result."],
  engineVersion: "mirrorproof-test",
};

test("complete the live-only verification interface", async ({ page }) => {
  await page.route("**/api/youcam/start", (route) => route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ taskId: "test-task", state: "success", resultUrl: "/images/mirrorproof-triptych.png" }) }));
  await page.route("**/api/verification", (route) => route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(testResult) }));

  const image = path.join(process.cwd(), "public/images/mirrorproof-triptych.png");
  await page.goto("/");
  await expect(page.getByRole("heading", { name: /Can you trust/ })).toBeVisible();
  await page.getByRole("link", { name: /Start a live verification/ }).first().click();
  await page.getByRole("checkbox").check();
  await page.locator('input[type="file"]').setInputFiles(image);
  await page.getByRole("button", { name: /Add garment/ }).click();
  await page.locator('input[type="file"]').setInputFiles(image);
  await page.getByRole("button", { name: /Review inputs/ }).click();
  await page.getByRole("button", { name: /Generate live preview/ }).click();
  await expect(page.getByRole("heading", { name: /live preview is ready/ })).toBeVisible({ timeout: 10_000 });
  await expect(page.getByRole("button", { name: /Download preview/ })).toBeVisible();
  await page.getByRole("button", { name: /Save verification/ }).click();
  await expect(page.getByRole("heading", { name: /Preview saved/ })).toBeVisible();
  await page.getByRole("link", { name: /Upload physical wearing photo/ }).click();
  await page.getByRole("checkbox").check();
  await page.locator('input[type="file"]').setInputFiles(image);
  await page.getByRole("button", { name: /Run live comparison/ }).click();
  await expect(page.getByRole("heading", { name: /Preview reliability/ })).toBeVisible({ timeout: 10_000 });
  await page.getByRole("link", { name: /View retailer insights/ }).click();
  await expect(page.getByRole("heading", { name: /Preview intelligence/ })).toBeVisible();
});
