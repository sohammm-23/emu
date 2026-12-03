import { expect, test } from "@playwright/test";
import {
  bootFixture,
  countNonBlackPixels,
  fixtureById,
} from "../e2e/helpers";

const game = fixtureById("gba-hello");

test("boots GBA Hello on this device", async ({ page }) => {
  test.skip(
    test.info().project.name === "throttled-chromium",
    "throttled project has its own check",
  );
  test.slow();

  await bootFixture(page, game);
  // Headless Firefox on CI (Xvfb + llvmpipe) cannot read pixels back from a
  // WebGL canvas — countNonBlackPixels stays 0 even though the engine runs
  // and the frame renders to screen. Fall back to the status light there;
  // every other browser keeps the strict pixel assertion.
  if (test.info().project.name === "firefox-desktop" && process.env.CI) {
    await expect
      .poll(async () => {
        const light = page.locator("span.status-light");
        return (await light.textContent()) ?? "";
      }, { timeout: 20_000 })
      .toContain("RUNNING");
  } else {
    await expect
      .poll(async () => countNonBlackPixels(page), { timeout: 20_000 })
      .toBeGreaterThan(100);
  }

  const project = test.info().project.name;
  if (project === "android-chrome" || project === "ios-safari") {
    const touch = page.getByRole("button", { name: /TOUCH (ON|OFF)/i });
    if ((await touch.getAttribute("aria-pressed")) !== "true") {
      await touch.click();
    }
    await expect(touch).toHaveAttribute("aria-pressed", "true");
    // The parent is a zero-height absolute overlay; its child buttons are the
    // visible targets.
    await expect(
      page.locator(".ejs_virtualGamepad_button").first(),
    ).toBeVisible();
  }
});

test("boots under 6x CPU throttling", async ({ page }) => {
  test.skip(
    test.info().project.name !== "throttled-chromium",
    "chromium-only throttling check",
  );
  test.slow();

  const client = await page.context().newCDPSession(page);
  await client.send("Emulation.setCPUThrottlingRate", { rate: 6 });

  const started = Date.now();
  await bootFixture(page, game);
  const elapsed = Date.now() - started;

  await page.waitForTimeout(1_500);
  expect(await countNonBlackPixels(page)).toBeGreaterThan(100);
  expect(elapsed).toBeLessThan(90_000);

  const frameStart = await page.evaluate(
    () =>
      (window as unknown as {
        __emu?: { gameManager?: { getFrameNum?: () => number } };
      }).__emu?.gameManager?.getFrameNum?.() ?? 0,
  );
  await page.waitForTimeout(2_000);
  const frameEnd = await page.evaluate(
    () =>
      (window as unknown as {
        __emu?: { gameManager?: { getFrameNum?: () => number } };
      }).__emu?.gameManager?.getFrameNum?.() ?? 0,
  );
  const fps = (frameEnd - frameStart) / 2;
  // A 6x throttled desktop should still clear this bar for a 16-bit core.
  expect(fps).toBeGreaterThan(15);

  await client.send("Emulation.setCPUThrottlingRate", { rate: 1 });
});
