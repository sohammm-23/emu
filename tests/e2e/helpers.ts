import { readFileSync } from "node:fs";
import path from "node:path";
import { expect, type Page } from "@playwright/test";

export type Fixture = {
  id: string;
  system: string;
  name: string;
  file: string;
  license: string;
};

export function fixtures(): Fixture[] {
  const manifest = JSON.parse(
    readFileSync(
      path.join(process.cwd(), "public", "fixtures", "manifest.json"),
      "utf8",
    ),
  ) as { fixtures: Fixture[] };
  return manifest.fixtures;
}

export function fixtureById(id: string): Fixture {
  const fixture = fixtures().find((candidate) => candidate.id === id);
  if (!fixture) throw new Error(`Fixture ${id} is not in the manifest.`);
  return fixture;
}

export async function bootFixture(page: Page, fixture: Fixture): Promise<void> {
  await page.goto(`/play?system=${fixture.system}&fixture=${fixture.id}`);
  await page.getByRole("button", { name: /PRESS START/i }).click();
  await expect(page.locator("span.status-light")).toContainText("RUNNING", {
    timeout: 90_000,
  });
  await expect(page.locator("canvas.ejs_canvas")).toBeVisible({
    timeout: 30_000,
  });
}

/**
 * Uses the real engine's screenshot method (the dev server exposes the
 * instance as `window.__emu`) and counts non-black pixels in the result.
 * This is the same path as the player's CAPTURE button.
 */
export async function countNonBlackPixels(page: Page): Promise<number> {
  return page.evaluate(async () => {
    const emu = (
      window as unknown as {
        __emu?: {
          takeScreenshot?: (
            source: string,
            format: string,
            upscale: number,
          ) => Promise<{ blob: Blob | null }>;
        };
      }
    ).__emu;
    if (!emu?.takeScreenshot) return -1;

    const { blob } = await emu.takeScreenshot("canvas", "png", 1);
    if (!blob) return 0;

    const url = URL.createObjectURL(blob);
    try {
      const image = new Image();
      image.src = url;
      await image.decode();
      const canvas = document.createElement("canvas");
      canvas.width = image.width;
      canvas.height = image.height;
      const context = canvas.getContext("2d");
      if (!context) return 0;
      context.drawImage(image, 0, 0);
      const data = context.getImageData(0, 0, canvas.width, canvas.height).data;
      let nonBlack = 0;
      for (let index = 0; index < data.length; index += 4) {
        if (data[index] || data[index + 1] || data[index + 2]) nonBlack += 1;
      }
      return nonBlack;
    } finally {
      URL.revokeObjectURL(url);
    }
  });
}

export async function countSimulatedInputs(page: Page): Promise<number> {
  return page.evaluate(
    () =>
      (
        window as unknown as {
          __inputCalls?: unknown[];
        }
      ).__inputCalls?.length ?? 0,
  );
}

export async function installInputSpy(page: Page): Promise<void> {
  await page.evaluate(() => {
    const emu = (
      window as unknown as {
        __emu?: {
          gameManager?: {
            simulateInput?: (...args: unknown[]) => unknown;
          };
        };
      }
    ).__emu;
    const gameManager = emu?.gameManager;
    if (!gameManager?.simulateInput) return;
    const original = gameManager.simulateInput.bind(gameManager);
    const state = window as unknown as { __inputCalls?: unknown[] };
    state.__inputCalls = [];
    gameManager.simulateInput = (...args: unknown[]) => {
      state.__inputCalls?.push(args);
      return original(...args);
    };
  });
}
