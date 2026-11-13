# Component tests: systems record, picker, loader

Status: resolved

## Ticket

Vitest + React Testing Library coverage for: `systems` extension→system mapping; catalog picker routing per system; ROM loader file→ArrayBuffer conversion and drag-drop wiring; DS layout toggle state changes. No mocking of emulator internals.

Blocked by: 03, 04

## Comments

**2026-11-12 — resolved**

- Added Vitest + jsdom + React Testing Library (`vitest.config.mts`, `tests/setup.ts`, `npm run test:unit`).
- `tests/unit/systems.test.ts`: extension→system mapping, ambiguous/unknown detection, system definition integrity, `systemAccepts`, base/extension helpers, zip content detection (GBA, PSX cue/bin, DOOM WAD), and extension-aware engine keys.
- `tests/unit/zip.test.ts`: stored-zip writer/reader round-trip, including UTF-8 filenames, and non-zip rejection.
- `tests/unit/home-loader.test.tsx`: drop → `putGame(ArrayBuffer)` → `/play` route, single-file picker, forced-system console picker, ambiguous ISO system-choice dialog, and unsupported-file error. Emulator internals are not mocked; only router/IndexedDB/fixture loading at the app boundary.
- `tests/unit/ds-layout.test.tsx`: melonDS option parsing, layout + small-screen selects, immediate `changeSettingOption`, standby state, and recovery when the core is not ready on the first read.
- `npm run test:unit` passes **19/19**; added to the `quality.yml` CI workflow.
