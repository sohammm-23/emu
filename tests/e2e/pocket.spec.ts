import { expect, test } from "@playwright/test";
import { bootFixture, fixtureById } from "./helpers";

const game = fixtureById("gba-hello");

test("customizes the handheld and sends physical button input", async ({ page }) => {
  await bootFixture(page, game);

  await page.getByRole("button", { name: "CUSTOMIZE", exact: true }).first().click();
  await page.getByRole("button", { name: "Atomic Purple", exact: true }).click();
  await expect(page.locator(".player-stack .pocket-shell")).toHaveCSS(
    "--pocket-body",
    "#4b477d",
  );

  const stored = await page.evaluate(() =>
    JSON.parse(localStorage.getItem("emu-pocket-customization-v1") ?? "{}"),
  );
  expect(stored).toMatchObject({ skin: "indigo", buttonSkin: "match" });

  await page.getByRole("button", { name: "Controls Keyboard map" }).click();
  await page.getByRole("button", { name: "Remap A, currently Z" }).click();
  await page.keyboard.press("c");
  await expect(page.getByRole("status").filter({ hasText: "A is now C." })).toBeVisible();

  const remapped = await page.evaluate(() =>
    (window as unknown as {
      __emu?: { controls?: Record<number, Record<number, { value?: number; value2?: string }>> };
    }).__emu?.controls?.[0]?.[8],
  );
  expect(remapped).toMatchObject({ value: 67, value2: "BUTTON_1" });

  await page.getByRole("button", { name: "Reset keys" }).click();
  await page.getByRole("button", { name: "DONE", exact: true }).click();

  await page.evaluate(() => {
    const manager = (window as unknown as {
      __emu?: { gameManager?: { simulateInput?: (player: number, index: number, value: number) => void } };
    }).__emu?.gameManager;
    if (!manager?.simulateInput) return;
    const original = manager.simulateInput.bind(manager);
    const events: number[][] = [];
    (window as unknown as { __pocketEvents?: number[][] }).__pocketEvents = events;
    manager.simulateInput = (player, index, value) => {
      events.push([player, index, value]);
      original(player, index, value);
    };
  });

  await page.locator(".pocket-action--a").click();
  const events = await page.evaluate(() =>
    (window as unknown as { __pocketEvents?: number[][] }).__pocketEvents ?? [],
  );
  expect(events[0]).toEqual([0, 8, 1]);
  expect(events.at(-1)).toEqual([0, 8, 0]);
});

test("supports custom console styling and mobile touch controls", async ({ browser }) => {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
  });
  const page = await context.newPage();
  await bootFixture(page, game);

  await page.getByRole("button", { name: "CUSTOMIZE", exact: true }).first().click();
  await page.getByRole("button", { name: "Custom", exact: true }).click();
  await page.locator(".pocket-customizer-dialog").getByLabel("Custom shell color").evaluate((input: HTMLInputElement) => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set?.call(input, "#2f7f5f");
    input.dispatchEvent(new Event("input", { bubbles: true }));
    input.dispatchEvent(new Event("change", { bubbles: true }));
  });
  await expect(page.locator(".player-stack .pocket-shell")).toHaveCSS(
    "--pocket-body",
    "#2f7f5f",
  );

  await page.getByRole("button", { name: "Decals Shell stickers" }).click();
  await page.locator(".pocket-customizer-dialog").getByRole("button", { name: "Stars", exact: true }).click();
  await expect(page.locator(".player-stack .pocket-shell")).toHaveAttribute(
    "data-decal",
    "stars",
  );

  await page.getByRole("button", { name: "Shape Button shape" }).click();
  await page.locator(".pocket-customizer-dialog").getByRole("button", { name: "Hex", exact: true }).click();
  await expect(page.locator(".player-stack .pocket-shell")).toHaveCSS(
    "--pocket-button-radius",
    "0",
  );

  await page.getByRole("button", { name: "Area Button sizing" }).click();
  await page.locator(".pocket-customizer-dialog").getByRole("button", { name: "Wide", exact: true }).click();
  await expect(page.locator(".player-stack .pocket-shell")).toHaveCSS(
    "--pocket-action-size",
    "56px",
  );

  await page.getByRole("button", { name: "DONE", exact: true }).click();
  await page.evaluate(() => {
    const manager = (window as unknown as {
      __emu?: { gameManager?: { simulateInput?: (player: number, index: number, value: number) => void } };
    }).__emu?.gameManager;
    if (!manager?.simulateInput) return;
    const original = manager.simulateInput.bind(manager);
    const events: number[][] = [];
    (window as unknown as { __pocketEvents?: number[][] }).__pocketEvents = events;
    manager.simulateInput = (player, index, value) => {
      events.push([player, index, value]);
      original(player, index, value);
    };
  });

  await page.locator(".pocket-action--a").tap();
  const events = await page.evaluate(() =>
    (window as unknown as { __pocketEvents?: number[][] }).__pocketEvents ?? [],
  );
  expect(events[0]).toEqual([0, 8, 1]);
  expect(events.at(-1)).toEqual([0, 8, 0]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await context.close();
});

test("uses the pocket interface for self-hosted Anarch", async ({ page }) => {
  await page.goto("/browser-games/anarch/play");
  await expect(page.locator(".anarch-frame")).toBeVisible();
  await expect(page.locator(".pocket-side-panel")).toBeVisible();
  await expect(page.locator(".status-light--running")).toHaveText("RUNNING");

  await page.evaluate(() => {
    const frame = document.querySelector<HTMLIFrameElement>(".anarch-frame");
    const gameWindow = frame?.contentWindow as (Window & {
      down?: (button: number) => void;
      up?: (button: number) => void;
    }) | null;
    if (!gameWindow) return;
    const events: Array<["down" | "up", number]> = [];
    (window as unknown as { __anarchEvents?: typeof events }).__anarchEvents = events;
    gameWindow.down = (button) => events.push(["down", button]);
    gameWindow.up = (button) => events.push(["up", button]);
  });

  await page.locator(".pocket-action--a").click();
  const events = await page.evaluate(() =>
    (window as unknown as { __anarchEvents?: Array<["down" | "up", number]> }).__anarchEvents ?? [],
  );
  expect(events[0]).toEqual(["down", 5]);
  expect(events.at(-1)).toEqual(["up", 5]);
});
