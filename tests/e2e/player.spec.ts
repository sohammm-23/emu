import { expect, test } from "@playwright/test";
import {
  bootFixture,
  countNonBlackPixels,
  countSimulatedInputs,
  fixtureById,
  fixtures,
  installInputSpy,
} from "./helpers";

for (const fixture of fixtures()) {
  test(`boots ${fixture.name} (${fixture.system})`, async ({ page }) => {
    test.slow();
    await bootFixture(page, fixture);

    // Give the core a moment to draw a frame after the engine reports running.
    await page.waitForTimeout(1_500);
    const pixels = await countNonBlackPixels(page);
    expect(
      pixels,
      `${fixture.id} should render a non-black frame`,
    ).toBeGreaterThan(100);
  });
}

test("keyboard events reach the emulator input path", async ({ page }) => {
  const fixture = fixtureById("nes-table-tennis");
  await bootFixture(page, fixture);
  await installInputSpy(page);

  await page.keyboard.press("Enter");
  await page.waitForTimeout(300);
  expect(await countSimulatedInputs(page)).toBeGreaterThan(0);

  await page.keyboard.press("ArrowUp");
  await page.keyboard.press("z");
  await page.waitForTimeout(300);
  expect(await countSimulatedInputs(page)).toBeGreaterThan(2);
});

test("save state survives a reload", async ({ page }) => {
  const fixture = fixtureById("gba-sram");
  await bootFixture(page, fixture);

  await page.getByRole("button", { name: /^SAVE$/ }).click();
  await expect(
    page.getByText(/SAVE STATE WRITTEN TO THIS BROWSER/i),
  ).toBeVisible();

  await page.reload();
  await page.getByRole("button", { name: /PRESS START/i }).click();
  await expect(page.locator("span.status-light")).toContainText("RUNNING", {
    timeout: 90_000,
  });
  await page.getByRole("button", { name: /^LOAD$/ }).click();
  await expect(
    page.getByText(/SAVE STATE LOADED FROM THIS BROWSER/i),
  ).toBeVisible();
});
