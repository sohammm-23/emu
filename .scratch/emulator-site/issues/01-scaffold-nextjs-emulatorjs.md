# Scaffold Next.js app + EmulatorJS boot

Status: resolved

## Ticket

Scaffold a Next.js (App Router, TypeScript, Tailwind) app and integrate EmulatorJS self-hosted from `public/`. Produce the `<Emulator>` boundary component that accepts `system` + `rom` (ArrayBuffer) and boots EmulatorJS with it.

## Done when

- `npm run dev` serves the emulator page with a bundled homebrew/public-domain GBA fixture ROM behind a "Start" button.
- The engine instance mounts, a canvas renders, and teardown on unmount works.
- Engine assets are served from our origin, not a third-party CDN.

Blocked by: none.

## Comments

**2026-11-05 — resolved**

- `<Emulator>` uses direct `new window.EmulatorJS(...)` (A1); the min bundle is loaded once from `/emulatorjs/emulator.min.js`.
- ROMs reach the engine as `blob:` URLs. This avoids the engine's `getBaseFileName` crash on `ArrayBuffer`/`File` and keeps ROM bytes out of the engine's ROM cache.
- Teardown calls the engine's `exit` event and revokes the blob URL. Start/Stop/restart was exercised in the browser.
- First fixture: `public/fixtures/gba/hello.gba` from `jsmolka/gba-tests` (MIT), recorded in `public/fixtures/manifest.json`.
- Verified: canvas renders at 1500×750, engine screenshot has non-black pixels, audio pipeline is running, and the engine's own start button is gone after boot.
