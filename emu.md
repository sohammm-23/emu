# emu.md — Project手册 · Emulator Site

> Play your retro console games in the browser. No accounts. No uploads. No ROM hosting.

This is the living project document: scope, decisions, full build plan (start → deployment), and progress report. It's written for **anyone joining the project** — human or agent — to find the state of everything in one place.

---

## 1. What this is

A website that runs console games **entirely client-side** in WebAssembly. V1's playable library is **100% homebrew / public-domain games** (shipped on the site, legally). Power users can additionally drag in their own legitimately-obtained game dumps — the file never leaves their device.

Catalog (Phase 1, via EmulatorJS wasm cores): NES/FDS · SNES · Game Boy/GBC · GBA · N64 · **Nintendo DS (melonDS core)** · PS1 · PSP · arcade. This covers the requested classics: Pokémon (GB→DS span) and Mario Kart (SNES/GBA/N64/DS span run on real consoles we support; DS is the 2DS-native library).

Shipped free-sample coverage today: NES, SNES, GB, GBA, N64, NDS, and DOOM (9 fixtures; Freedoom Phase 1 is the first new-core title). PS1, PSP, arcade, FDS, and GBC still accept user-supplied files, but have no shipped sample yet — see the Phase 3 legal audit notes.

Vendored but not yet in the picker: DOS (`dosbox_pure`), Amiga (`puae`), C64 (`vice_x64sc`), ZX Spectrum (`fuse`), Master System/Game Gear/Genesis (`smsplus` / `genesis_plus_gx`). These back the free-library shelf in `docs/free-library-candidates.md`; adding their `systems` records and fixtures is the next build step.

**Library expansion (Phase 3-extension, pending)**: verified new titles in `docs/free-library-candidates.md`, incl. the DOS "childhood memory" tier (DOOM shareware on `prboom`, Wolf3D/Heretic/Hexen/Duke/\*Nukem shareware + EA's officially-freed Command & Conquer / Red Alert / Tiberian Sun on `dosbox_pure`) and the famous console homebrew shelf (Tobu Tobu Girl, Deadeus, Anguna, Super Boss Gaiden, Cave Story MD…). New cores to vendor are listed at the bottom of that doc; Starflight 1/2 stays **do-not-bundle** until written rights-holder terms are found.

**Out of scope (v1):** 3DS-era games (deferred; see ticket 12 decision doc), PC/AAA titles (FC 26, COD — not emulation targets, see §6), accounts for users, netplay.

---

## 2. Locked decisions (see `docs/adr/`)

| # | Decision | ADR |
|---|----------|-----|
| 1 | **No user auth in v1** — privacy-first, nothing to breach; optional magic-link/passkey cloud-saves is a later experiment | `docs/adr/0002-no-accounts-at-launch.md` |
| 2 | **Full static export → Cloudflare Pages** — zero server logic exists; headers come from `public/_headers` (COOP/COEP/CSP), caching is max, attack surface structural | `docs/adr/0001-static-export-cloudflare-pages.md` |
| 3 | **Hard rule: no server-side ROM path, ever** — no upload route exists; CI/E2E asserts no file bytes ever leave the browser | spec Out-of-Scope |
| 4 | Site ships **public-domain/homebrew ROMs only**, each with a license manifest entry; users keep dumps of owned games locally | ticket 08 |
| 7 | Minimal gaming-dashboard visual language — Geist, navy/slate themes, restrained blue accents, icon rail, real game screenshots, console palettes only in player shells, CRT toggle-only, zero AI imagery; **UI owned by Kimi** (`emu.md` §4b) | `docs/adr/0003-retro-visual-language.md` |
| 5 | Stack: Next.js (App Router, TS, Tailwind v4) + EmulatorJS self-hosted under `public/` | ticket 01 |
| 6 | Testing: Playwright E2E through the real UI + Vitest component tests at the engine boundary; engine internals are a black box | tickets 09, 10 |

---

## 3. Full build plan — start to deployment

### Phase 0 — Decisions ✅ done
- [x] Auth posture → none in v1
- [x] Deploy target → Cloudflare Pages, static export
- [ ] Name + domain + brand voice
- [ ] Code license (leaning MIT; confirm EmulatorJS licensing posture for vendoring)

### Phase 1 — Foundation ✅ done (2026-11-04)
- [x] Git repo init; agent workflow files committed
- [x] Next.js 16.4.5 scaffold created and moved into repo root
- [x] EmulatorJS vendored self-hosted under `public/emulatorjs` (min bundle + 9 Phase-1 cores + reports + GPL license, 80MB)
- [x] Zero-secrets config (v1 needs no env vars); static export build verified

### Phase 2 — Emulation core ✅ done (2026-11-05)
- [x] **01** `<Emulator>` engine seam component (boot/pause/save/teardown)
- [x] **02** COOP/COEP headers in `public/_headers` (static-export form of ticket 02)
- [x] **03** `systems` record + auto-detect core from file extension + catalog picker
- [x] **04** Drag-drop ROM loader (client-only) + resume list
- [x] **05** Input: keyboard defaults, Gamepad API, DS dual-screen + touch, mobile overlay
- [x] **06** Gesture-gated audio boot (autoplay-safe)
- [x] **07** Saves: SRAM/save states persisted in IndexedDB

### Phase 3 — Free game library ✅ done (2026-11-05)
- [x] **08** Curate homebrew/public-domain ROMs per core + license manifest (`public/fixtures/manifest.json`) — expansion candidates: `docs/free-library-candidates.md` (DOOM/Wolf3D/Duke shareware tier, new cores `prboom`/`dosbox_pure`/`puae`, famous homebrew shelf)
- [x] Game detail pages (screenshot, author credit, controls) — the catalog feels like a real store
- [x] `scripts/add-game.ts` pipeline: verifies hash + license on every added ROM
- [x] CI check: manifest covers every shipped ROM; zero copyrighted bytes in repo

### Phase 3-extension — Library expansion 🚧 in progress
- [x] Vendor 7 new cores: `prboom` (DOOM), `dosbox_pure` (Wolf3D/Duke/C&C shelf), `puae` (Amiga), `vice_x64sc` + `fuse` (UWOL ports on C64/ZX Spectrum), `smsplus`, `genesis_plus_gx` (Cave Story MD)
- [x] First new-core title: Freedoom + `prboom` (DOOM Engine system, `.wad`/zip detection, extension-aware engine keys, screenshot, detail page)
- [ ] Add the DOS/shareware tier to the manifest via `npm run fixtures:add` (DOOM, Wolf3D, Heretic, Hexen demo, Duke 3D, C&C, Red Alert, Tiberian Sun — provenance recorded from EA's official free releases; bidirectional brand-name check: no Tetris/Pac-Man/Portal-named titles)
- [ ] Add the famous homebrew shelf (Tobu Tobu Girl, Dangan GB, Deadeus, Anguna, POWDER, UWOL, Super Boss Gaiden, Hong Kong 97, Wolfenstein 64, Celeste Classic PSX, SMS Power titles)
- [ ] Run Phase-6 gates on every newly added title (E2E boot + save per title, since `dosbox_pure` and `prboom` games behave differently from console cores: multi-file zips, mounted "discs", gamepad gaps)
- [x] Ticket 13 web-lane decision + ticket 15 implementation (Anarch self-hosted, Warzone outbound); ClassiCube held for asset licensing
- [ ] Starflight 1/2: recheck annually or on any news for official rights-holder release; bundle only with written terms in the manifest provenance

### Phase 4 — Usable & creative UI ✅ done (2026-11-06, Kimi)
- [x] **→ owned by Kimi (see §4b UI design brief)** Full-width Top games dashboard carousel with large real screenshots and native horizontal scroll-snap; no live attract-mode instance
- [x] **→ Kimi** Screenshot-led catalog with search, "surprise me", and Show all/Show less expansion; page order is Top games → Game library → Play local (upload + Continue Playing)
- [x] **→ Kimi** Player shell: console-framed canvas, remappable controls, screenshot button, aspect control, fullscreen
- [x] **→ Kimi** DS page: native screen-layout switcher (hinge metaphor) and portrait-to-landscape prompt
- [x] **→ Kimi** Quiet trust copy: "No accounts. No uploads. No ROM hosting." + legality explainer; no filled green banner
- [x] **→ Kimi** States: unsupported file, heavy-device notice (N64/PSP), failed boot guidance
- [x] **→ Kimi** Dark-navy/light-slate dashboard themes, `prefers-reduced-motion`, keyboard-only nav, aria labels — ticket **11**

### §4b — UI design brief · assigned to Kimi

Everything visual goes here. The final direction is **clean, minimal, professional, and hardware-led** — no neon, purple gradients, glassmorphism, emoji headings, startup copy, loud panels, or unnecessary controls. The discarded pixel-font/live-demo/cartridge-card draft must not be restored. See ADR-0003 (amended 2026-11-06).

**Palette & theme**
- [x] Shared UI uses dark navy/light slate colors, restrained blue accents, and flat fills; authentic console palettes stay inside player shells
- [x] Dark and light modes avoid pure black and preserve ≥4.5:1 body contrast; thin borders provide structure only where needed
- [x] Trust copy and the field manual avoid filled banner/nested-box treatment; rounded dashboard panels are reserved for featured games, local play, and grouped controls

**Type & geometry**
- [x] Geist for headings, body, controls, and legal text; monospace only for short metadata; Silkscreen and its dependency removed
- [x] Strict 4/8px grid and dense spacing; home uses restrained 10–16px dashboard radii, player shells may retain pixel-corner hardware geometry, and the field manual stays borderless
- [x] Real artwork and readable titles take priority over decorative cartridges, badges, oversized headings, and CTA clusters; large art is limited to the featured carousel

**Imagery & motion**
- [x] Zero AI illustrations, stock, or abstract blobs — only credited real game screenshots/output from shipped homebrew
- [x] Home order: Top games → Game library → Play local (upload + Continue Playing); Top games is full-width and fits the viewport without page overflow
- [x] Top games uses native horizontal scroll-snap (touch, trackpad, scrollbar, keyboard), supports additional recommendations, and has no autoplay or arrow-button carousel
- [x] Slim icon rail and top search/add-game bar provide dashboard navigation without accounts, chat, activity feeds, or social UI
- [x] Game library starts with four cards; Show all expands every fixture into the screenshot grid and becomes Show less, while search always displays every match
- [x] No EmulatorJS instance or canvas on the home page; live emulation is confined to `/play`
- [x] CRT scanlines remain optional and subtle (2px overlay at 4–6% opacity + vignette), with an explicit ON/OFF toggle and never over body text
- [x] Restrained 2px hover shifts and optional quiet square-wave blips; `steps(4)` easing and instant swaps under `prefers-reduced-motion`
- [x] Boot ritual ≤2s and skippable, with an original optional jingle — never an imitation of a vendor boot chime

**Player shells**
- [x] Per-console casing: handheld casing/d-pad motifs, DS hinge and native layout switcher, PS1 memory-card row, N64 cartridge-slot styling
- [x] Accessible remappable-controls dialog, reset-to-defaults, canvas-only PNG capture, aspect selector, fullscreen, pause, and touch controls

**Copy & icons**
- [x] Terse factual/manual-era voice where it helps: "PRESS START", "NOW LOADING", "No accounts. No uploads." No marketing copy or redundant actions
- [x] Banned copy patterns: "unlock nostalgia", "embark on your journey", and other AI-default phrases
- [x] Pixelarticons only, single color, used only where an icon clarifies an action

**Accessibility guardrails (non-negotiable)**
- [x] Body text ≥4.5:1 in both themes; dark and light home audits both score 100% Lighthouse accessibility
- [x] Semantic DOM order, keyboard-only catalog/player settings, focus-visible states, labelled dialogs, and a keyboard-focusable native recommendation scroller
- [x] All text uses the readable Geist family; reduced-motion honored throughout

### Phase 5 — Web security ✅ done
- [x] `public/_headers`: COOP `same-origin`, COEP `require-corp` + CORP, HSTS, `Referrer-Policy`, `Permissions-Policy`, `X-Frame-Options`
- [x] CSP: `default-src 'self'`; scripts limited to self/inline/wasm/eval/blob (EmulatorJS needs eval); same-origin only game wrappers (`frame-src 'self'` + `frame-ancestors 'self'`, external frames blocked); engine CDN blocked in production; dev gets a relaxed CSP for HMR
- [x] Structural no-upload guarantee — no route handler/API/upload path exists, and `tests/e2e/no-upload.spec.ts` loads a real local ROM while recording/aborting every non-Next `POST`/`PUT`/`PATCH`
- [x] Supply chain: lockfile committed; unused `@emulatorjs/*` npm deps removed (engine is vendored, 296 MB lighter); `.github/workflows/security.yml` runs `npm audit --audit-level=high`; production audit reports 0 vulnerabilities
- [x] Privacy page, Terms, Takedown page (placeholder `@emu.example` contacts to replace at launch); footer links live

### Phase 6 — Quality gates ✅ done (2026-11-12)
- [x] **09** Playwright E2E: fixture → boot → canvas renders → input → save survives reload → zero upload requests
- [x] **10** Vitest component tests: systems record, picker, loader boundaries, DS layout state
- [x] CI (GitHub Actions): typecheck + lint + build + tests on every PR (`quality.yml`, `e2e.yml`, `security.yml`, `fixtures.yml`)
- [x] Devices matrix: Chrome/Firefox/Safari desktop, Android/iOS touch, throttled mid-tier phone

### Phase 7 — Performance ("smooth everywhere") ✅ done (2026-11-12)
- [x] Lazy-load engine per system; prefetch on catalog hover/focus; home remains canvas-free
- [x] Immutable long-cache headers for `/_next/static/*` and `/emulatorjs/*`; Brotli supplied by Cloudflare Pages
- [x] Frame pacing: 6× CPU-throttled Chromium boot + emulated frame-count assertion; per-core expectations in `docs/performance-budget.md`
- [x] Lighthouse budget: mobile **99** performance, LCP 1.9 s, TBT 110 ms; desktop 98; a11y/best-practices/SEO 100

### Phase 8 — Deployment + go-live 🚧 prepared (blocked on Cloudflare account/domain)
- [ ] Cloudflare Pages project connected; preview deploys per PR, prod on merge
- [ ] Verify deployed headers (`curl -I`), first real phone run of a game — local production-style header contract verified; deployed URL pending
- [ ] Uptime check; error tracking (optional, cookieless)
- [ ] Launch checklist: legal pages live, license audit, fixtures run on prod URL, "add a game" README — checklist prepared in `docs/launch-checklist.md`

### Phase 9 — Post-launch
- [x] **12** Phase-2 research: 3DS-era games — **3DS deferred**; see `.scratch/emulator-site/phase2-3ds-decision.md`
- [x] **13** Web lane: browser-native F/LOSS games — **v1.1 go: Anarch + Warzone**; see `.scratch/emulator-site/web-lane-decision.md`
- [x] **15** Implement the v1.1 lane: Anarch self-hosted + Warzone outbound
- [ ] Optional: accounts for cloud saves of homebrew progress only
- [ ] Per-game compatibility list grows from user feedback

---

## 4. Ticket index

All work is tracked as local-markdown tickets per `docs/agents/issue-tracker.md`.

| Ticket | Title | Status | Blocked by |
|---|---|---|---|
| 01 | Scaffold Next.js + EmulatorJS boot | ✅ done | — |
| 02 | COOP/COEP headers (now in `public/_headers`) | ✅ done | 01 |
| 03 | Systems record + catalog picker | ✅ done | 01 |
| 04 | ROM loader: client-only + resume list | ✅ done | 03 |
| 05 | Input: keyboard, gamepad, DS screens + touch | ✅ done | 03 |
| 06 | Audio: gesture-gated boot | ✅ done | 01 |
| 07 | Saves persistence via IndexedDB | ✅ done | 04 |
| 08 | Homebrew/public-domain ROM fixtures + library | ✅ done | 01 |
| 09 | Playwright E2E suite | ✅ done | 02, 08 |
| 10 | Component tests | ✅ done | 03, 04 |
| 11 | UI polish: explainer, fullscreen, warnings, a11y | ✅ done (Kimi) | 04 |
| 12 | Phase-2 research: 3DS decision doc | ✅ done — 3DS deferred | — |
| 13 | Web lane: browser-native F/LOSS games (Warzone/Anarch/ClassiCube-class) | ✅ done — v1.1 go: Anarch + Warzone | — |
| 15 | Implement the v1.1 lane: Anarch self-hosted + Warzone outbound | ✅ done | 13 |

Progress bar: ■■■■■■■■■■■■ 12/12 core tickets complete, 0 in progress. The v1.1 browser-native lane is live; ClassiCube is on hold for asset licensing.

---

## 5. Progress report (append new entries at the bottom)

### 2026-11-04 — Project kickoff & planning

- **Setup**: installed mattpocock/skills suite (39 skills, global) and ran per-repo `setup`: local-markdown tracker, triage labels, single-context domain docs (`AGENTS.md`, `docs/agents/*`).
- **Discovery**: scoped the product — a browser emulator site. Verified viable engines, ruled out 3DS wasm cores (Phase 2), confirmed EmulatorJS `nds` → melonDS core, confirmed classics run via mature cores (Pokémon GB→DS, Mario Kart SNES→DS).
- **Legal analysis**: engine-friendly, ROM-hosting-forbidden product model established; free-game-first catalog chosen. Purchased carts +self-dumping documented as the user-side path; homebrew/public-domain ROMs used for all dev/testing.
- **Planning**: spec published (`.scratch/emulator-site/spec.md`), 12 tracer tickets written with dependency graph, testing seam chosen (E2E + component tests).
- **Decisions**: ADR-0001 (static export → Cloudflare Pages), ADR-0002 (no auth).
- **Build started**: git repo init; scaffolded Next.js 16.4.5 (App Router, TS, Tailwind v4) via create-next-app, moved into repo root.
- **Phase 1 complete**: EmulatorJS 4.2.3 vendored self-hosted under `public/emulatorjs` — minified bundle (`emulator.min.js/css`) + the nine Phase-1 cores (`gambatte`, `mgba`, `snes9x`, `fceumm`, `mupen64plus_next`, `melonds`, `mednafen_psx_hw`, `ppsspp`, `fbneo` — flat `cores/<core>-wasm.data` layout + `cores/reports/` + `ppsspp-assets.zip`) + GPL LICENSE shipped alongside. Static export build verified (`out/`, 97MB). `next.config.ts`: `output: "export"`, images unoptimized; PPR flags removed (incompatible with export in Next 16). tsconfig excludes the sibling `psycho/` project.

**Next**: Phase 2 — ticket 01 engine seam (`<Emulator>` component + first fixture boot), then `_headers`, systems record.

### 2026-11-05 — Phase 2 complete (emulation core)

- **01 Engine seam**: shipped `src/components/player/Emulator.tsx` using direct `new window.EmulatorJS(...)`; the min bundle is loaded once from `/emulatorjs/`. ROMs reach the engine as `blob:` URLs (never uploaded, never ROM-cached by the engine). Teardown calls the engine's `exit` event and revokes the URL. First fixture: MIT `jsmolka/gba-tests` `ppu/hello.gba` behind a Start button. Verified canvas 1500×750, non-black engine screenshot, running AudioContext, Stop/restart.
- **02 Headers**: `public/_headers` ships COOP `same-origin` + COEP `require-corp` + CORP + `nosniff`; `/emulatorjs/*` is immutable-cached. Dev gets the same pair from `next.config.ts` only under `NODE_ENV=development`. Verified with `curl -I` in dev and against `out/`; `crossOriginIsolated === true`, `SharedArrayBuffer` available.
- **03 Systems record**: `src/lib/systems.ts` is the single source of truth for 11 systems (engine core, extensions, control scheme, heavy/dual-screen/threads flags, controls, blurbs). Auto-detect uses the extension map plus zip central-directory inspection; `.iso`/`.chd`/`.pbp` open a system-choice modal. Verified `.gba`, `.zip` containing `.gba`, `.nds`, and the `.iso` modal.
- **04 ROM loader**: client-only drag/drop + file picker; bytes stored in IndexedDB (`emu-games`); resume list survives refresh; Remove deletes the record and engine saves. Multi-file disc games are bundled into a stored zip. Verified drag-drop → `/play` → boot, refresh resume, and delete. Network inspection shows no file-bearing POST/PUT.
- **05 Input/DS**: EmulatorJS per-system keyboard defaults + controls panel; Gamepad API handler present and pad count shown; engine virtual gamepad exposed as a "Touch controls" toggle. DS layout switcher parses melonDS `melonds_screen_layout` / `melonds_hybrid_small_screen` and calls `changeSettingOption` without reload. Verified ArrowUp → input 4, Z → input 8, and Top/Bottom → Left/Right on `argvTest.nds`.
- **06 Audio**: engine mounts only after the Start gesture; explicit AudioContext resume on first pointer/key. Verified `AudioContext.state === "running"` (44.1 kHz) and no autoplay-policy errors. The browser logs a wake-lock permission denial; that is not an autoplay failure.
- **07 Saves**: save states use the engine's `EmulatorJS-states` store with browser persistence; SRAM is mirrored to `emu-saves` on the engine's `saveSaveFiles` event and written back on `saveDatabaseLoaded` before boot (plus a 5 s flush and `pagehide`/`visibilitychange`). Verified save-state key + "SAVE LOADED FROM BROWSER" after reload, SRAM write-back after reload, and per-game cleanup on Remove.
- **Gates**: `npm run lint` clean; `npm run build` static export clean; production `out/` smoke-tested with COOP/COEP + `crossOriginIsolated === true`, a booting GBA fixture, running audio, and a non-blank engine screenshot.
- **Known limits carried forward**: real-hardware gamepad steering and DS touch-coordinate assertions belong to the Phase 6 device matrix; the `argvTest.nds` fixture is local-only (GPL test file, not committed); zip64 archives and `.7z` inspection are not handled by the central-directory reader (`.7z` falls back to arcade); the dev-only `headers()` warning from Next is expected.

**Next**: Phase 3 — ticket 08 (curated homebrew/public-domain fixture set + license manifest + `scripts/add-game.ts`), then game detail pages and the catalog UI.

### 2026-11-05 — Phase 3 complete (free game library & catalog)

- **08 Fixtures**: shipped 8 samples across NES, SNES, GB, GBA, N64, and NDS. Every entry has a sha256, size, author, source URL, revision, license, provenance note, description, and (where available) a real engine screenshot.
- **Legal audit**: only redistributable files were added. Rejected Gridlee (MAME explicitly forbids redistribution), Nova the Squirrel (AI/non-commercial restrictions), and ZeldaDS/2048 DS (copyrighted assets). No PS1/PSP/arcade/FDS/GBC samples were added: no cleanly redistributable prebuilt file was found in the time available. Those systems still accept user-supplied files; the catalog simply has no shipped sample for them yet.
- **Manifest**: `public/fixtures/manifest.json` v2 (8 entries) with license files, screenshots, and `extraLicenseFiles` for the DS game's third-party CC0/public-domain assets.
- **Pipeline**: `scripts/add-game.ts` via `npm run fixtures:add` refuses unknown systems, wrong extensions, non-allowlisted licenses, duplicate ids, and hash mismatches. `scripts/check-fixtures.ts` via `npm run fixtures:check` verifies every manifest entry, hash, size, license, screenshot, and that no ROM-like file under `public/fixtures` is unreferenced.
- **Detail pages**: `/games/[id]` static pages for every fixture (screenshot, author, license, core, controls, provenance, source/license links, Play CTA). The home catalog cards now link to the detail pages instead of jumping straight into the player.
- **CI**: `.github/workflows/fixtures.yml` runs `npm run fixtures:check` on fixture/script/system-record changes.
- **Gates**: `npm run fixtures:check` clean; `npm run lint` clean; `npm run build` clean and generates the 8 static game pages.

**Next**: Phase 4 — usable & creative UI (attract-mode hero, console-framed player, DS hinge layout, trust strip, states, dark mode + a11y). Kimi owns the UI pass (§4b / ADR-0003).

### 2026-11-05 — Integration checkpoint: Phase 3 verified, Phase 4 UI in progress

- **Phase 3 verification**: 8 fixtures boot in the real engine and have screenshots; `/games/[id]` static pages are generated; the home catalog links to detail pages; `fixtures:check` is wired into CI.
- **Phase 4 UI landing in parallel**: the pixel-language pass is now present — `Preferences`, `SystemBadge`, `PlayerShell`, `BootRitual`, `PixelDialog`, `ControlsOverlay`, `AttractDemo`, a 920-line `globals.css` with hardware palettes and per-console casings, a live attract-mode hero, trust strip, memory-card resume list, console picker rows, boot ritual, CRT/aspect controls, screenshot capture, and remap overlay.
- **Phase 4 follow-through**: the `/games/[id]` pages were subsequently moved onto the same readable theme (see the 2026-11-06 Phase 4 completion entry). §4b checkboxes are Kimi's to close.
- **Gates**: `npm run fixtures:check` clean; `npm run lint` clean; `npm run build` clean (8 static game pages + `/play`). `ControlsOverlay` was added to close the missing-import gap in `PlayerClient`; `setVolume` / `takeScreenshot` were added to the engine type surface. Two lint-level fixes were applied to the in-progress UI files without changing their behaviour.
- **Unblocked next**: tickets 09/10 (Playwright E2E + component tests) and Phase 5 security are now unblocked; Phase 4 remains Kimi-owned. Ticket 12 (3DS research) is parallel.
- **Housekeeping**: `tsconfig.tsbuildinfo` is a generated build artifact; do not commit it.

### 2026-11-06 — Phase 5 security pass (headers, CSP, legal, supply chain)

- **Headers**: `public/_headers` now ships COOP `same-origin`, COEP `require-corp`, CORP `same-origin`, HSTS, `Referrer-Policy: no-referrer`, `Permissions-Policy` (camera/geolocation/microphone/payment/usb disabled), `X-Frame-Options: DENY`, and `nosniff`. Dev gets the same set from `next.config.ts`.
- **CSP**: production CSP is `default-src 'self'` with script sources limited to self, inline, wasm, eval, and `blob:`; `frame-src 'none'`, `object-src 'none'`, `base-uri 'self'`, `form-action 'self'`, `frame-ancestors 'none'`. `unsafe-eval` is required by EmulatorJS internals; `blob:` is required for its core script/worker. The engine's CDN update check is blocked in production; on localhost it logs an expected CSP error but does not affect play.
- **Legal**: `/privacy`, `/terms`, and `/takedown` are static pages; the footer links to all three. Contacts are launch placeholders (`privacy@emu.example`, `takedown@emu.example`) and must be replaced when the domain is chosen.
- **Supply chain**: removed the 10 unused `@emulatorjs/*` npm dependencies (the engine and cores are vendored under `public/emulatorjs`), cutting ~296 MB and clearing the production audit. `npm audit --omit=dev` reports 0 vulnerabilities; full audit is clean at high/critical, with 8 moderate dev-tooling advisories remaining. Added `.github/workflows/security.yml` (`npm audit --audit-level=high` + fixture check).
- **Verification**: production static export tested with the real `_headers` CSP — home, detail pages, and NES fixture boot; canvas renders, audio is on, legal pages return 200. `npm run lint`, `npm run fixtures:check`, and `npm run build` are clean.
- **Remaining**: the E2E request-interception assertion for “no upload ever leaves the browser” is ticket 09; structural absence of upload routes is already true.

**Next**: ticket 09 — Playwright E2E suite (also completes the Phase 5 no-upload assertion), then ticket 10 component tests and Phase 6 CI.

---

### 2026-11-06 — Game-library research: legally-free classics verified & statuses locked

- **New verified shelf** (`docs/free-library-candidates.md`): DOS "childhood memory" tier — DOOM shareware (`prboom`), Wolfenstein 3D / Heretic / Hexen demo / Duke Nukem 3D shareware + **EA's officially-freed Command & Conquer (2007), Red Alert (2008), Tiberian Sun + Firestorm (2010)** on `dosbox_pure`; publisher-freed Amiga classics on `puae` (Cinemaware catalog, Factor 5's R-Type/Katakis); famous console homebrew (Tobu Tobu Girl MIT+CC, Dangan GB, Deadeus, Anguna, POWDER, UWOL multi-platform, Super Boss Gaiden, Hong Kong 97 owner-freed, Cave Story MD port, Wolfenstein 64, Celeste Classic PSX, SMS Power homebrew).
- **Starflight verdict**: original Starflight 1/2 (EA) has **no written rights-holder release on record** (starflt.com community hosting ~ IA streaming-only) → **do-not-bundle** unless written terms surface; recorded as an annual-recheck item. The linked forum thread (t=908) is **"Starflight: The Lost Colony"** — a GPL-licensed fan sequel (v2.22, source `github.com/Anarchian/starflightt-tlc`) → routed to **ticket 13 web lane** (needs wasm; Allegro-4 emscripten port to verify; confirm the GPL covers redistributed data first).
- **Corrections from the Phase-3 legal audit** folded into the candidates doc: **Gridlee rejected** (MAME explicitly forbids ROM redistribution despite its freeware reputation), no "Tetris"/"Pac-Man"/"Portal"-named clones, PSX homebrew must prefer `pcsx_rearmed` / verify BIOS posture.
- **Next build step**: vendor the 7 new cores, then run `npm run fixtures:add` per title with provenance; ticket 13 decision doc before v1.1; tickets 09/10 + Phase 5 still unblocked.

### 2026-11-06 — Free-library core shelf vendored

- Vendored 7 new EmulatorJS 4.2.3 cores into `public/emulatorjs/cores`: `prboom`, `dosbox_pure` (thread-only), `puae`, `vice_x64sc`, `fuse`, `smsplus`, and `genesis_plus_gx`. Copied all wasm variants and `reports/*.json`; the shelf is now 16 core families (~120 MB).
- Source: `@emulatorjs/core-*@4.2.3` npm tarballs. The redundant `@emulatorjs/*` npm dependencies were removed from `package.json` after copying; the install is ~296 MB smaller and `npm audit --omit=dev` reports 0 vulnerabilities.
- Added `npm run cores:check` and wired it into `.github/workflows/security.yml`: every report must have a matching payload, every payload a report, and the engine bundle must be present. Result: 16 cores, 16 payload families.
- Updated `public/emulatorjs/cores/README.md` with the vendored inventory and platform caveats.
- **Next**: add `systems` records and fixtures per title from `docs/free-library-candidates.md`. `dosbox_pure` must set `threads: true`; `puae` needs Kickstart verification; `vice_x64sc` / `fuse` need C64/Spectrum ROM verification; DOOM/Wolf3D/Heretic shareware needs a reviewed “Shareware” license policy before `npm run fixtures:add`.
- **Gates**: `npm run cores:check` clean; fixtures check, lint, and build are unaffected (public assets only).

### 2026-11-06 — First new-core title: Freedoom + `prboom` wired

- Added the **DOOM Engine** system (`doom` / `prboom`) to `systems.ts`, with `.wad` / `.iwad` / `.pwad` detection and a DOOM-specific control hint set.
- Added **Freedoom: Phase 1** (`freedoom1.wad`, v0.13.0, BSD-3-Clause, 27.5 MB) through `npm run fixtures:add`; manifest records the source, release checksum note, license file, sha256, and a real in-engine screenshot. The zero-risk choice avoids shareware policy and commercial WADs entirely.
- **Engine-key fix**: engine keys are now extension-aware (`doom-freedoom1.wad`). `prboom` refuses to load a content file without the `.wad` extension, so `makeEngineKey` and the fixture/play handoff now preserve the source extension while keeping save namespacing.
- **Controls**: the engine config now passes `controlScheme` explicitly, so new systems such as DOOM get a predictable virtual-gamepad scheme instead of an unknown core name.
- **Verified**: Freedoom boots to gameplay (1302×651 canvas, audio on), the detail page renders the screenshot, and the home cartridge shelf shows the new title. `fixtures:check` reports 9 entries / 27 files.
- **Next**: wire `smsplus` / `genesis_plus_gx` with SMS/MD homebrew, then the remaining BIOS-gated cores (`puae`, `vice_x64sc`, `fuse`) and `dosbox_pure` (threads). Shareware policy is still needed before DOOM/Wolf3D/Heretic commercial shareware titles.

### 2026-11-06 — Phase 4 complete (minimal UI, ticket 11 resolved)

- **Final home structure**: Top games is the full-width first section, followed by Game library and one merged Play local section containing upload controls and Continue Playing. Trust copy, console picker, and the borderless field manual follow. DOM order matches visual/keyboard order; one `h1`; no horizontal page overflow.
- **Top games**: replaced the live attract-mode emulator with a native horizontal scroll-snap shelf. It uses small credited fixture screenshots, supports touch/trackpad/scrollbar/keyboard browsing, needs no arrow buttons or autoplay, and accepts more recommendations without layout changes. Home now creates zero canvases and does not load EmulatorJS.
- **Catalog**: every fixture card shows its real game screenshot, clean description, system, license, author, and detail link. Search and surprise-me remain functional. Upload uses one restrained file-picker action.
- **Minimal design revision**: removed Silkscreen and `@fontsource/silkscreen`; all UI text now uses Geist. Replaced neon/brass accents with slate/stone light and dark themes; removed the filled trust banner, cartridge-shaped cards, field-manual boxes, redundant hero CTA, and decorative carousel controls. ADR-0003 was amended to prevent the discarded visual draft from returning.
- **Player**: per-console shells, ≤2s skippable boot ritual, optional original jingle, opt-in CRT, original/stretch aspect, fullscreen, pause, touch controls, accessible remap/reset dialog, and canvas-only PNG download are implemented. Game-detail and legal pages use the same readable themes.
- **Browser verification**: GBA boot/audio/non-blank capture passed; remapping A from Z→C preserved `value2: BUTTON_1`, reset restored Z, and the downloaded PNG contained the actual “Hello world!” frame. CRT, stretch, pause, search, theme persistence, and detail navigation passed. DS Delve booted with the hinge UI and changed `melonds_screen_layout` from Top/Bottom to Left/Right without reload.
- **Accessibility**: Lighthouse reports 100% accessibility, 100% best practices, and 100% SEO in both dark and light themes after fixing contrast, labels, dialog semantics, and hidden demo controls. Keyboard and reduced-motion paths are present.
- **Gates**: `npm run lint`, strict TypeScript, and `npm run build` all pass. The only recurring engine console error in these checks is the previously documented wake-lock permission denial; hardware/device coverage remains in Phase 6.

**Next**: ticket 09 Playwright E2E and the structural no-upload assertion, then ticket 10 component tests and Phase 6 CI/device coverage.

### 2026-11-07 — Ticket 09 complete: Playwright E2E suite

- Added `@playwright/test` + Chromium, `playwright.config.ts`, and a one-worker suite under `tests/e2e`.
- **Coverage**: home card → detail page → player; all 9 fixtures boot to RUNNING with a visible canvas and a non-black engine screenshot; keyboard events reach `simulateInput`; GBA SRAM save state survives a reload and LOAD succeeds; a local user ROM loaded through the real file input produces **zero** non-Next `POST`/`PUT`/`PATCH` requests.
- **No-upload assertion**: `tests/e2e/no-upload.spec.ts` records and aborts every potential write while booting a real local GBA fixture. This closes the last Phase 5 item.
- **CI**: `.github/workflows/e2e.yml` installs Chromium and runs the suite; `.github/workflows/quality.yml` runs lint + build (which includes TypeScript) on every push/PR. Existing `security.yml` and `fixtures.yml` cover audit, fixture integrity, and core integrity.
- **Result**: `npm run test:e2e` passes **13/13** locally in ~1 minute. The only recurring console noise is the documented wake-lock permission denial.

**Next**: ticket 10 — Vitest component tests for the systems record, picker, loader boundaries, and DS layout state; then the Phase 6 devices matrix.

### 2026-11-12 — Ticket 10 complete: Vitest component tests

- Added Vitest + jsdom + React Testing Library (`vitest.config.mts`, `tests/setup.ts`, `npm run test:unit`).
- **Systems record**: extension→system mapping, ambiguous/unknown detection, per-system metadata integrity, `systemAccepts`, filename helpers, zip content detection (GBA, PSX cue/bin, DOOM WAD), and extension-aware engine keys.
- **Zip boundary**: stored-zip writer/reader round-trip (including UTF-8 names) and non-zip rejection.
- **Loader / picker**: drop → `putGame(ArrayBuffer)` → `/play`, single-file picker, forced-system console picker, ambiguous ISO choice dialog, unsupported-file error. Only router/IndexedDB/fixture loading are mocked at the app boundary; emulator internals are not mocked.
- **DS layout**: melonDS option parsing, layout + small-screen selects, immediate `changeSettingOption`, standby state, and recovery when the core is not ready on the first read.
- **Result**: `npm run test:unit` passes **19/19**. `quality.yml` now runs lint + unit tests + build/typecheck; `e2e.yml` covers the real-browser suite.
- **Gates**: lint, unit tests, build, fixtures check, core check, and Playwright E2E all pass.

**Next**: Phase 6 devices matrix (Chrome/Firefox/Safari desktop, Android/iOS touch, throttled mid-tier phone). Ticket 12 (3DS research) and ticket 13 (web lane) remain parallel.

### 2026-11-12 — Home refinement: Play local + Continue Playing merged

- Upload/drop controls and the Continue Playing memory-card list now live in one **Play local** section, with trust copy after it. The separate Continue Playing region was removed and console/manual numbering was tightened.
- Kept the restrained layout: a small subsection heading, one thin divider, no additional cards or buttons, and no horizontal page overflow.
- Excluded generated Playwright report directories from ESLint, matching the existing `.gitignore` rules; device-test traces are not application source.
- **Gates**: lint clean, `npm run test:unit` 19/19, and `npm run build` clean. Browser inspection confirms both controls and resume content inside the same section.

### 2026-11-12 — Phase 6 complete: device matrix

- Added `playwright.devices.config.ts` and `tests/devices/matrix.spec.ts`; `npm run test:devices`.
- Desktop: Chromium, Firefox, WebKit. Mobile: Pixel 7 (Chromium) and iPhone 15 (WebKit). Performance: Chromium with **6× CPU throttling** via CDP.
- Each device boots GBA Hello through the real player, reaches RUNNING, renders a non-black engine screenshot, and on mobile shows the EmulatorJS virtual gamepad. The throttled run also asserts boot under 90 seconds.
- Fixed the mobile overlay check: `.ejs_virtualGamepad_parent` is a zero-height absolute overlay, so the test now asserts its visible child buttons; touch controls are re-asserted 400 ms after boot to survive EmulatorJS's own 250 ms hide timer.
- Added `.github/workflows/devices.yml` and README instructions; device traces/reports are ignored.
- **Result**: `npm run test:devices` passes all 6 device checks (6 project-routing skips). Phase 6 is complete.
- **Phase 7 groundwork**: `docs/performance-budget.md` records the 416 KB engine bundle, 0.8–7.9 MB core range, 848 KB raw Next chunks, and provisional home-Lighthouse / boot / frame-pacing budgets.

**Next**: Phase 7 — home Lighthouse audit, engine prefetch on catalog intent, immutable `_next/static` caching, and per-core frame-pacing expectations.

### 2026-11-12 — Phase 7 complete: performance

- **LCP fix**: home catalog is now server-rendered from the build-time fixture manifest instead of fetching the manifest after hydration. The first card image is eager, preloaded, and `fetchPriority="high"`; recommended-shelf images after the first are lazy.
- **Engine prefetch**: catalog card hover/focus starts the engine bundle download without creating a canvas or instance. The home page remains engine-free on first paint.
- **Caching**: `/_next/static/*` is immutable alongside `/emulatorjs/*`; Brotli is supplied by Cloudflare Pages. Added `data-scroll-behavior="smooth"` to clear the Next.js route-transition advisory.
- **Measured**: Lighthouse against the static export with production-style Brotli — mobile **99 performance**, LCP **1.9 s**, TBT **110 ms**, CLS 0; desktop **98**; accessibility/best-practices/SEO **100**. Raw uncompressed HTTP/1.1 preview was 74, confirming the Brotli dependency.
- **Frame pacing**: the 6× CPU-throttled Chromium device test boots GBA Hello and sustains >15 emulated fps; per-core expectations and the measurement method are in `docs/performance-budget.md`.
- **Gates**: the device matrix (6/6), unit tests (19/19), Playwright E2E (13/13), lint, build, fixtures, and core checks pass.

**Next**: Phase 8 — Cloudflare Pages project, preview/prod deploy, deployed-header + phone verification, uptime/error tracking, and the launch checklist. This needs Cloudflare account/domain access.

### 2026-11-12 — Phase 8 preparation

- Added `docs/deployment.md` (Cloudflare Pages build settings, CLI path, post-deploy checks, uptime/error policy) and `docs/launch-checklist.md` (legal, content, headers, performance, quality gates, operations).
- Added `scripts/verify-headers.mjs` + `npm run verify:headers`, checking the production contract: route statuses, COOP, COEP, CSP (`default-src`, `frame-src`), HSTS, nosniff, referrer/permissions policy, immutable `/_next/static/*` and `/emulatorjs/*`, and fixture caching.
- Verified against a local production-style static export with `_headers` and Brotli: **all header checks pass**.
- **Blocked on account/domain**: Cloudflare Pages project connection, preview/prod deploy, deployed-URL phone run, uptime service, and replacing `@emu.example` contacts. These need the project name/domain and account access.

**Next**: connect Cloudflare Pages and run `npm run verify:headers -- https://<prod>` plus the launch checklist. In parallel, ticket 12 (3DS research) and ticket 13 (web lane) remain available.

### 2026-11-12 — Gaming-dashboard UI + Show all library grid

- Added a dark-navy gaming-dashboard shell with restrained blue accents, a slim icon rail, sticky search/add-game header, rounded real-screenshot cards, and responsive bottom navigation on mobile. No account, chat, activity-feed, or streaming features were introduced.
- Top games is now a large featured-game carousel using native horizontal scroll-snap. The first image is eager/high-priority and later images remain lazy; home still creates no emulator canvas.
- Play local keeps upload + Continue Playing in one section, now presented as two responsive dashboard panels. Field-manual content remains borderless. The mobile 390px check reports no horizontal page overflow.
- Game library initially shows four cards. **Show all** expands the complete nine-game screenshot grid inline and becomes **Show less**; search always displays every matching game. `aria-expanded` and `aria-controls` expose the state.
- Header search scrolls to and focuses the real library input. Fixed carousel label contrast and the header search accessible-name mismatch. Dark and light browser audits each report 100% accessibility, best practices, and SEO with no failures.
- **Gates**: lint clean, `npm run test:unit` 19/19, and `npm run build` clean. Browser verification: 4 cards → 9 on Show all, then 4 on Show less, with no overflow.

### 2026-11-12 — Ticket 12 complete: 3DS decision

- Wrote `.scratch/emulator-site/phase2-3ds-decision.md` and resolved ticket 12.
- **Recommendation: defer 3DS for v1/v1.1.** Cloud streaming is rejected: it needs a server-side ROM path, accounts/billing, and GPU workers, breaking three hard rules and ADR-0001. Cost is open-ended (~$0.50–$1.00/GPU-hour plus egress/relay; 3–6 engineer-months for an MVP).
- **Azahar → wasm is plausible but not a v1.1 project.** Azahar is GPL-3.0 and actively maintained, but has no wasm target; Dynarmic emits machine code, which wasm cannot run. The only public proof of concept is a two-day Panda3DS port: 60 fps on an Apple Silicon Mac, **16–22 fps in a heavy scene on an iPhone**, 8,711 WebGL calls / 345 draws per frame, with an unresolved WebGL2 bottleneck. Production estimate: 6–12+ engineer-months plus maintenance.
- EmulatorJS has no 3DS core, so a port would also need a second player path or upstream work.
- **Re-open triggers** recorded in the doc: upstream wasm target, a maintained 3DS EmulatorJS/libretro core, the Panda3DS-style port matures to ≥30 fps on mid-tier mobile, or the product rules change deliberately.
- No app code changed; gates were not re-run.

### 2026-11-13 — 3DS decision finalized: defer

- The owner briefly asked for a cloud-streaming pilot, then chose to follow the
  deferral recommendation. The pilot ticket and scoping draft were removed.
- **Final decision**: 3DS is deferred for v1/v1.1. Streaming is rejected because
  it requires a server-side ROM path, accounts/billing, and GPU infrastructure.
  The wasm port stays deferred until upstream progress or a maintained browser
  core changes the cost/risk picture.
- No application code, infrastructure, accounts, or upload path was created.
- Decision doc: `.scratch/emulator-site/phase2-3ds-decision.md`.

### 2026-11-13 — Ticket 13 complete: web lane decision

- Wrote `.scratch/emulator-site/web-lane-decision.md` and resolved ticket 13.
- **Recommendation: go for a minimal v1.1 lane, not v2.** The lane adds a second play mode without new emulator cores or ROM provenance work.
- **Ship**: **Anarch** — CC0 code/assets, ~0.9 MB, self-hosted, verified running at 512×320. **Warzone 2100** — GPL-3.0-or-later, official Web Edition, ~45–60 MB transfer, desktop-only; link out to the official build instead of self-hosting.
- **Hold**: **ClassiCube** — BSD-3-Clause code and singleplayer works (~3.9 MB), but the web-client textures have no explicit asset license.
- **Defer/reject**: Cataclysm DDA (~76 MB, CC BY-SA, mature content), SuperTuxKart (120–249 MB, experimental unmerged port), Aleph One/Marathon, DXX-Rebirth/Descent, and BStone/Blake Stone (data not open-licensed; no official web build).
- **Integration**: separate `/browser-games` route and manifest; no mixed emulator metadata; no game payload on the home page; self-host only tiny builds, link out for heavy ones; keep the brand-name and attribution rules.
- No application code changed; the lane is queued for v1.1 after Phase 8.

### 2026-11-13 — v1.1 browser-native lane implemented

- Added `src/lib/web-games.ts` and `/browser-games` + `/browser-games/[id]` static pages. The lane has its own manifest and does not touch `systems.ts`, the emulator fixture manifest, or IGDB metadata.
- **Anarch** is self-hosted under `public/browser-games/anarch/` (`anarch.js` + `anarch.wasm`, official build, SHA-256 recorded) with a same-origin `play.html` shell, touch buttons, and CC0 notice. No iframe; the CSP keeps `frame-src 'none'`.
- **Warzone 2100** is an outbound detail page to the official Web Edition, with a heavy-download/desktop notice. Its 45–60 MB payload is not copied into the static origin.
- Added a rail link and a compact home strip; no game payload loads on the home page. Added `public/_headers` cache rules and extended `verify:headers`.
- Added E2E coverage (index, detail, Play link, non-black canvas, outbound attributes) and manifest unit tests. Fixed the existing catalog E2E to click **Show all** before selecting Freedoom (the dashboard grid now shows four cards by default). Added an `aria-label` to the mobile icon-only **Add game** link.
- **Gates**: unit **22/22**, E2E **16/16**, devices **6/6**, lint clean, build clean, fixtures 9/27, cores 16/16, header contract pass.
- **Lighthouse** (production-style Brotli static export): mobile **90** performance, LCP **2.5 s**, TBT 330 ms, CLS 0; accessibility/best-practices/SEO **100**. This supersedes the pre-dashboard 99; the budget is ≥85.

### 2026-11-13 — Phase 8 preflight: Cloudflare file-size limit

- Cloudflare Pages rejects files over **25 MiB**. The raw Freedoom IWAD was
  **27.5 MiB**, so the first deploy would have failed.
- Repacked it as a **10.3 MB single-file zip** (`doom-freedoom1.zip`), updated
  the manifest size/SHA-256/provenance, and added `zip` to the DOOM system's
  accepted extensions. `fixtures:check` and the Freedoom E2E both pass.
- `find out -type f -size +25M` now prints nothing; the largest deployed asset
  is `ppsspp-assets.zip` at 10.4 MiB, and `out/` has 294 files (under the
  20,000-file limit).
- **Gates**: fixtures 9/27, unit **22/22**, E2E **16/16**, lint/build clean.

### 2026-11-14 — Security/secret hygiene and repo README

- **Secret audit**: no API keys, tokens, passwords, private keys, `.env` files, or
  credentials are tracked or present in git history. The only `process.env`
  reads are non-secret build/test flags (`NODE_ENV`, `CI`,
  `PLAYWRIGHT_BASE_URL`).
- Added `.env`, `.env.*`, `.dev.vars`, and `.wrangler/` to `.gitignore` so local
  secrets cannot be committed accidentally.
- **Dependency audit**: `npm audit` now reports **0 vulnerabilities**. Added a
  narrow `overrides` entry for `@typescript-eslint/typescript-estree` →
  `minimatch ^11.0.1` to clear the dev-only minimatch DoS advisory; lint and
  build still pass.
- Set `package.json` to `"license": "UNLICENSED"` to match the intentional
  no-root-license choice; third-party notices remain in place.
- Replaced the default Next.js README with a project README (features, supported
  systems, architecture, scripts, fixture rules, browser lane, security,
  deployment, license, credits) and added `SECURITY.md`. Added two real UI
  screenshots under `docs/assets/`.
- **Gates**: `npm audit` 0, lint clean, unit **22/22**, build clean.

**Next**: Phase 8 Cloudflare Pages deploy when account/domain access is available; ClassiCube remains on hold until its texture-pack license is resolved.

---

## 6. Reference notes for contributors



- **Why not PC games / FC 26 / COD?** They're native Windows+GPU apps with no console image to mimic — emulation isn't defined for them. That's cloud-gaming territory (streaming from real machines), an entirely different business. Our site says: emulation is only for games built for fixed console hardware.
- **Why no accounts in v1?** See ADR-0002. Local IndexedDB persistence covers saves. Sync of *homebrew save files* could be a post-launch feature; user ROMs are never synced, per hard rule ADR-spec.
- **Why Cloudflare Pages?** No server needed (static export), custom headers supported via `_headers`, good wasm caching, preview deploys. GitHub Pages disqualified (cannot send COOP/COEP → threaded cores break).
- **Testing your own legally owned dumps**: buy the original cartridge and dump your own copy for personal use; homebrew ROMs are always fine. Downloading copyrighted ROMs is still infringement even if you own the game — the site never touches this either way.
- **Where things live**: spec & tickets in `.scratch/emulator-site/`, agent config in `docs/agents/`, decisions in `docs/adr/`, machine work under `src/` + `public/`.
- **Game library candidates & legality statuses**: `docs/free-library-candidates.md` (shareware tier, publisher-freed DOS/Amiga classics, homebrew shelf, brand-name rules, EA-freed C&C tier, Starflight do-not-bundle note, web-lane-side fan GPL titles). Manifest pipeline: `npm run fixtures:add` / `npm run fixtures:check`.
