import { expect, test } from "@playwright/test";

test("catalog routes a fixture through its detail page into the player", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("button", { name: /SHOW ALL/i }).click();

  const card = page.getByRole("link", { name: /Freedoom: Phase 1/i });
  await expect(card).toBeVisible({ timeout: 20_000 });
  await card.click();

  await expect(page).toHaveURL(/\/games\/doom-freedoom1$/);
  await expect(
    page.getByRole("heading", { name: "Freedoom: Phase 1" }),
  ).toBeVisible();
  await expect(
    page.getByRole("img", { name: /Freedoom: Phase 1 running in emu/i }),
  ).toBeVisible();

  await page.getByRole("link", { name: /PRESS START/i }).click();
  await expect(page).toHaveURL(
    /\/play\?system=doom&fixture=doom-freedoom1$/,
  );
  await expect(
    page.getByRole("button", { name: /PRESS START/i }),
  ).toBeVisible();
});
