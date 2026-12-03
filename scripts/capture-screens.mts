// Capture UI screenshots of the emu app for the README
// Usage: npx tsx scripts/capture-screens.ts
import { chromium } from "@playwright/test";
import { mkdirSync } from "node:fs";
import path from "node:path";

const BASE = process.env.BASE_URL ?? "http://localhost:3000";
const OUT = path.resolve("docs/screenshots");
mkdirSync(OUT, { recursive: true });

const shots: Array<{ name: string; url: string; fullPage?: boolean; wait?: string; waitMs?: number; pressStart?: boolean }> = [
  { name: "home", url: `${BASE}/`, fullPage: true },
  { name: "nds-delve", url: `${BASE}/play?system=nds&fixture=nds-delve`, pressStart: true, waitMs: 15000 },
  { name: "snes-gothicvania", url: `${BASE}/play?system=snes&fixture=snes-gothicvania`, pressStart: true, waitMs: 15000 },
  { name: "doom-freedoom", url: `${BASE}/play?system=doom&fixture=doom-freedoom1`, pressStart: true, waitMs: 15000 },
  { name: "browser-games", url: `${BASE}/browser-games`, fullPage: true, wait: "article" },
];

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });

for (const s of shots) {
  try {
    await page.goto(s.url, { waitUntil: "domcontentloaded", timeout: 30000 });
    // Hide the Next.js dev-tools overlay badge (dev-only; not present in prod)
    await page.addStyleTag({ content: "nextjs-portal{display:none!important}" }).catch(() => {});
    if (s.wait) await page.waitForSelector(s.wait, { timeout: 15000 }).catch(() => {});
    if (s.pressStart) {
      const btn = page.getByRole("button", { name: /press start/i })
        .or(page.getByText(/press start/i)).first();
      await btn.click({ timeout: 10000 }).catch(() => {});
    }
    if (s.waitMs) await page.waitForTimeout(s.waitMs);
    await page.screenshot({ path: path.join(OUT, `${s.name}.png`), fullPage: s.fullPage ?? false });
    console.log(`captured ${s.name} -> ${s.url}`);
  } catch (e) {
    console.error(`FAILED ${s.name} (${s.url}):`, String(e).slice(0, 200));
  }
}

await browser.close();
