# Playwright E2E suite

Status: resolved

## Ticket

Build the Playwright suite driving the real site: load a fixture ROM per available core → click Start → assert canvas renders non-blank → send input events and assert visible response (where the fixture makes this observable) → reload and assert persistence (via ticket 07). Intercept/block any request trying to POST/PUT ROM bytes anywhere.

Blocked by: 02, 08

## Comments

**2026-11-07 — resolved**

- Added Playwright (`@playwright/test` + Chromium) and `playwright.config.ts` with a `npm run dev` web server, one worker, traces/video on failure.
- `tests/e2e/catalog.spec.ts`: home card → `/games/[id]` → Play → `/play`.
- `tests/e2e/player.spec.ts`: all 9 fixtures boot, the engine reports RUNNING, the canvas exists, and the real engine screenshot contains non-black pixels. Keyboard input reaches the engine's `simulateInput`; GBA SRAM save state survives a reload and LOAD reports success.
- `tests/e2e/no-upload.spec.ts`: loads a local GBA ROM through the real file input, boots it, and records/aborts every non-Next `POST`/`PUT`/`PATCH`. Zero write requests occurred.
- `npm run test:e2e` passes **13/13** locally in ~1 minute. CI workflow: `.github/workflows/e2e.yml`.
- Noise: the browser logs a wake-lock permission denial in dev; it does not affect boot, input, save, or upload checks.
