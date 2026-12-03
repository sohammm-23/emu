# Implement the v1.1 browser-native lane: Anarch + Warzone

Status: resolved
Owner: engineering
Follows: ticket 13 (web lane decision, resolved)
Decision doc: `.scratch/emulator-site/web-lane-decision.md`

## Ticket

Ship the minimal browser-native lane approved in ticket 13:

- Self-host **Anarch** (CC0, ~0.9 MB) behind a same-origin play page.
- Add **Warzone 2100** as an outbound card to the official Web Edition.
- Keep the lane separate from the emulator catalog and its metadata.
- Hold ClassiCube until its texture-pack license is resolved.

## Delivered

- `src/lib/web-games.ts` — lane manifest (id, author, license, source, play
  URL, mode, size, input, mobile, provenance).
- `/browser-games` — index with the two shipped titles and the lane rules.
- `/browser-games/[id]` — static detail pages with license/source/provenance,
  self-hosted Play, or outbound official-site Play.
- `public/browser-games/anarch/{anarch.js,anarch.wasm,play.html,LICENSE.txt,README.md}`
  — official build, unmodified, with SHA-256 provenance. `play.html` is our
  shell (same canvas/Module setup, touch buttons, back link).
- Home rail link and a compact "Browser-native games" strip below the console
  list; no game payload on the home page.
- `public/_headers` — Anarch JS/wasm immutable; play page cached for a day.
- `scripts/verify-headers.mjs` — checks the lane routes and cache headers.
- `tests/e2e/browser-games.spec.ts` — index, detail, Play link, rendered
  canvas (non-black pixels), and Warzone outbound attributes.
- `tests/unit/web-games.test.ts` — unique ids, complete provenance, local vs
  outbound URL rules.
- `eslint.config.mjs` — ignore `public/browser-games/**` (vendored builds).

## Gates

- `npm run test:unit` — 22/22
- `npm run test:e2e` — 16/16
- `npm run test:devices` — 6/6 (6 project-routing skips)
- `npm run lint` — clean
- `npm run build` — clean; static routes include `/browser-games`,
  `/browser-games/anarch`, `/browser-games/warzone-2100`
- `npm run fixtures:check` — 9 fixtures / 27 files
- `npm run cores:check` — 16 cores / 16 payload families
- `npm run verify:headers -- http://localhost:4200` — all checks pass
- Lighthouse (production-style Brotli static export): mobile **90**
  performance, LCP 2.5 s, TBT 330 ms, CLS 0; accessibility/best
  practices/SEO 100.

## Notes

- ClassiCube remains a hold: BSD-3-Clause code, but the web-client texture pack
  has no explicit asset license. Revisit with author permission or a CC0
  texture pack.
- Warzone stays outbound by design (45–60 MB, desktop-first); do not copy its
  payload into the static origin.
- 2026-11-20 update: Anarch now uses a same-origin iframe inside the EMU Pocket console wrapper. `frame-src 'self'` and `frame-ancestors 'self'` permit only that same-origin shell; external frames remain blocked. Outbound Warzone is never framed.
