import { readFileSync } from "node:fs";
import path from "node:path";
import { expect, test } from "@playwright/test";

test("a locally loaded ROM is never uploaded", async ({ page }) => {
  const writes: string[] = [];

  await page.route("**/*", async (route) => {
    const request = route.request();
    if (["POST", "PUT", "PATCH"].includes(request.method())) {
      const url = request.url();
      // Ignore Next's dev-only error/stack-frame endpoint; it never carries
      // game bytes. Everything else is a potential upload and must not exist.
      if (!url.includes("__nextjs") && !url.includes("/_next/")) {
        writes.push(`${request.method()} ${url}`);
        await route.abort();
        return;
      }
    }
    await route.continue();
  });

  await page.goto("/");

  const bytes = readFileSync(
    path.join(process.cwd(), "public", "fixtures", "gba", "hello.gba"),
  );
  await page.setInputFiles('input[aria-label="Choose a game file"]', {
    name: "e2e-local.gba",
    mimeType: "application/octet-stream",
    buffer: bytes,
  });

  await expect(page).toHaveURL(/\/play\?system=gba&game=/, {
    timeout: 30_000,
  });
  await page.getByRole("button", { name: /PRESS START/i }).click();
  await expect(page.locator("span.status-light")).toContainText("RUNNING", {
    timeout: 90_000,
  });
  await page.waitForTimeout(2_000);

  expect(writes, "no write requests may leave the browser").toEqual([]);
});
