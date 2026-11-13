# COOP/COEP headers for SharedArrayBuffer

Status: resolved

## Ticket

Configure `next.config` to send `Cross-Origin-Opener-Policy: same-origin` and `Cross-Origin-Embedder-Policy: require-corp` on all routes the app + engine assets are served from, so SharedArrayBuffer is available if a core needs threads.

## Done when

- Headers are present in production build and dev mode.
- Any third-party asset (if ever added) is either CORS-safe or proxied; document exceptions in the ticket comments if any arise.

Blocked by: 01

## Comments

**2026-11-05 — resolved**

- Production headers live in `public/_headers`: COOP `same-origin`, COEP `require-corp`, CORP `same-origin`, `nosniff`, plus immutable caching for `/emulatorjs/*` and a day for `/fixtures/*`.
- Dev headers are registered in `next.config.ts` only when `NODE_ENV === "development"`; `output: "export"` ignores them in production builds.
- Verified with `curl -I` against `next dev` and a static server serving `out/`. `crossOriginIsolated === true` and `typeof SharedArrayBuffer === "function"` in the player.
- Note: Next prints a warning in dev that `headers()` will not apply to `output: "export"`. That is expected; production uses `_headers`.
