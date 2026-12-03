import { expect, test } from "@playwright/test";
import sharp from "sharp";

async function countNonBlackPixels(buffer: Buffer): Promise<number> {
  const { data, info } = await sharp(buffer)
    .raw()
    .toBuffer({ resolveWithObject: true });
  let count = 0;
  for (let index = 0; index < data.length; index += info.channels) {
    const brightness = data[index] + data[index + 1] + data[index + 2];
    if (brightness > 30) count += 1;
  }
  return count;
}

test("browser-native lane lists the shipped games", async ({ page }) => {
  await page.goto("/browser-games");
  await expect(
    page.getByRole("heading", { name: "Browser-native games" }),
  ).toBeVisible();
  await expect(page.getByRole("heading", { name: "Anarch" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Warzone 2100" })).toBeVisible();
});

test("Anarch detail links to the self-hosted build and the build renders", async ({
  page,
}) => {
  await page.goto("/browser-games/anarch");
  await expect(page.getByRole("link", { name: "CC0 1.0" })).toBeVisible();
  const play = page.getByRole("link", { name: /PLAY ANARCH/i });
  await expect(play).toHaveAttribute(
    "href",
    "/browser-games/anarch/play",
  );
  await play.click();

  await expect(page).toHaveURL(/\/browser-games\/anarch\/play$/);
  // The raw build runs inside the pocket's iframe; the canvas lives there.
  const canvas = page.frameLocator('iframe[title="Anarch game canvas"]').locator("canvas");
  await expect(canvas).toBeVisible({ timeout: 20_000 });
  await page.waitForTimeout(1_500);
  const shot = await canvas.screenshot();
  expect(await countNonBlackPixels(shot)).toBeGreaterThan(100);
});

test("Warzone opens the official Web Edition in a new tab", async ({ page }) => {
  await page.goto("/browser-games/warzone-2100");
  const play = page.getByRole("link", { name: /PLAY ON THE OFFICIAL SITE/i });
  await expect(play).toHaveAttribute("href", "https://play.wz2100.net/latest/");
  await expect(play).toHaveAttribute("target", "_blank");
  await expect(page.getByText(/Heavy download/i)).toBeVisible();
});
