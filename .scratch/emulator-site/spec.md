# Spec: Browser-based retro game emulator site

Status: ready-for-agent

## Problem Statement

Users want to play their classic console games (Mario Kart, Pokémon, Metroid, etc.) without installing desktop emulators, downloading frontends, or configuring cores. Today this means: find an emulator, find a tutorial, install, configure input, manage saves by hand. Gamers who want to play a Mario Kart or Pokémon classic in a browser tab currently have no clean, production-quality destination for it.

## Solution

A website that runs console games entirely client-side. The user visits the site, drags in a game dump (.nes, .smc/.sfc, .gb/.gbc, .gba, .z64/.n64, .nds, .bin/.cue, .iso) that they are entitled to play, and it boots immediately in the browser with gamepad/keyboard/touch controls and autosaving. The site ships only the emulation engine (EmulatorJS — wasm cores) and never hosts or fetches copyrighted game files.

Phase 1 catalog (all via EmulatorJS wasm cores): NES/FDS, SNES, Game Boy/GBC, GBA, N64, Nintendo DS (melonDS core), PS1, PSP, arcade. This includes the classics the user explicitly wants (Pokémon GB→DS span, Mario Kart GBA/DS/N64/SNES span).

Phase 2 (separate decision ticket): 3DS-era games. No wasm 3DS core exists commercially; this is either a port of an Azahar fork to Emscripten or cloud-streaming a native emulator. It is explicitly deferred and recorded as its own research ticket, so Phase 1 isn't blocked.

## User Stories

1. As a gamer, I want to open a site and drag in my own legally-obtained game dump, so that I can start playing without installing anything.
2. As a gamer, I want the emulator page to pick the right console core automatically from the file type, so that I never configure anything.
3. As a gamer, I want keyboard controls mapped to sensible defaults per console, so that playing feels immediate.
4. As a gamer, I want to use a modern gamepad (Gamepad API), so that it feels like playing on a real console.
5. As a DS-game player, I want both screens shown on one page with touch input on the bottom screen, so that Pokémon Diamond or Mario Kart DS are actually playable, not just displayable.
6. As a DS-game player, I want to choose screen layout (vertical/horizontal/one screen + smaller secondary), so that it fits how I like to play.
7. As a mobile/tablet user, I want an on-screen button overlay matching each console's original layout (D-pad, ABXY, shoulder buttons), so that I can play without hardware.
8. As a gamer, I want my progress (SRAM save, save state) to persist after a page refresh, so that I don't lose my Pokémon save mid-run.
9. As a gamer, I want sound working immediately after I click start (browser autoplay-gesture safe), so that the experience isn't half-broken.
10. As a first-time user, I want a visible explainer that the site does not host games and never uploads my file, so that I trust it with a personal dump.
11. As a first-time user, I want sample homebrew/public-domain games bundled on the site, so that I can test it works before bringing my own files.
12. As a returning user, I want my recently-played games listed (name + console only — the file itself stays in local storage), so that I can resume by picking it.
13. As a PlayStation gamer, I want to multi-disc games handled (bin/cue), so that games like classic PS1 titles don't break on disc swap.
14. As a PSP gamer, I want the same loading experience as console games at slightly lower quality expectations, so that the catalog is bigger.
15. As an arcade gamer, I want arcade ROMs (zip) to work in the same UI, so that I don't need a separate flow.
16. As a gamer, I want fullscreen and stretch/fill options, so that widescreen monitors don't get 4:3-in-a-quadrant.
17. As a gamer, I want a visible warning when a specific game requires a heavy core (PSP, N64) and a slow device detected, so that I'm not stuck on a black screen.
18. As an accessibility-minded player, I want keyboard-only navigation for the catalog picker and settings, so that I don't need a mouse.
19. As a privacy-minded user, I want my ROMs never sent to the server or third parties (only local IndexedDB / in-memory), so that my legally-sensitive files stay my own.
20. As a site owner, I want the engine assets shipped self-hosted (no CDN game-engine hosts that could go away), so that the site stays reliable.
21. As a site owner, I want the system to refuse/log any request that tries to upload game files server-side, so that the site never becomes a ROM host even by accident.
22. As a site owner, I want a Phase-2 path forward for 3DS support that is captured as an explicit decision doc, so that the future plan is documented rather than implied.
23. As a gamer on a low-end device, I want N64 and PSP to warn about slowness rather than silently stutter, so my expectations match reality.
24. As a developer on this project, I want tests to run against the real `EmulatorInstance` lib, so that emulator specifics (Autoplay policy, extension mapping) are actually exercised rather than assumed.

## Implementation Decisions

- The site is a single Next.js app (App Router, TypeScript, Tailwind). It exists to serve an emulator page + a catalog home; there is no CMS, no accounts, no multi-tenancy.
- The emulation engine is EmulatorJS, loaded self-hosted from the app's own `public/` assets.
- The emulator page is one `<Emulator>` component library boundary (the "engine seam"): it takes `system` and `rom` (already-decrypted ArrayBuffer) and manages the EmulatorJS lifecycle — boot, input config, audio start (on user gesture), pause/resume, save persistence, teardown.
- The ROM loader accepts drag-and-drop or file picker. It reads files purely client-side into an ArrayBuffer; no server upload path exists (enforced by the absence of any API route that accepts uploads).
- Per-system config (core selection, extension matching, DS screen layout toggles, PSP/N64 slowness notices) is data-driven from a single `systems` record keyed by console name; the catalog picker just reads from that record.
-_DS games are emulated through EmulatorJS's melonDS core. Mapped controls: D-pad, A/B/X/Y, Start/Select, and tapping on the secondary screen for touch.
- Save persistence uses EmulatorJS's own SRAM/savestate mechanisms backed by IndexedDB; the app is not responsible for serializing ROM memory itself.
- Homebrew/public-domain ROM fixtures are stored in the repo's test fixtures, served statically for demo mode; test-files only. No copyrighted hall of fame.
- The emulator page must instantiate the engine only on a real user gesture (start button), so browser autoplay policies never silently kill audio.
- N64 and PSP display a low-expectation notice ("intensive title, heavier than NES/SNES" etc.) rather than an error, so users don't misread a struggle to render as a bug.
- Phase 1 explicitly excludes 3DS. A separate decision ticket records the Phase-2 path.

## Testing Decisions

- The primary (and highest) seam is full-mount E2E: a Playwright suite loads the deployed (or local) app with a bundled homebrew ROM fixture per core where available, clicks start, and verifies real observable outcomes: canvas non-blank, input changes visible behavior, saves survive a reload. This tests through the exact path a user takes; no mocked emulator internals.
- Component tests (Vitest + React Testing Library) cover: catalog picker's per-system config selection, ROM loader's file→ArrayBuffer handling and drag-and-drop event wiring, and the systems record's extension→system mapping.
- No unit tests of EmulatorJS internals — the engine is a black box; we test our boundary contract around it.
- A small, fast suite of devices is enough: desktop Chromium (Playwright-model), one mobile viewport for touch-overlay checks. Platforms beyond that are treated as reported-by-users, not front-loaded.

## Out of Scope

- Hosting, linking to, or fetching copyrighted game ROMs — in any form, on any route, under any flag. The app has no server upload path, and staffing that path or any "temporary cache" path is forbidden. This is a hard product rule, not a policy placeholder.
- User accounts / auth in v1 (ADR-0002): no auth at launch; optional magic-link/passkey cloud-saves is a post-launch experiment. Deployed as a full static export on Cloudflare Pages (ADR-0001).
- 3DS-era game support (Phase 2, tracked in its own ticket).
- Switch, PS2/3, Xbox, or original PC/AAA titles (not emulation targets; see the P歌舞C projekt).
- Rewriting EmulatorJS cores or its engine. If a system can't be done through its config surface, record it as a finding rather than forking it mid-feature.

## Further Notes

- DS core is designated "beta" by EmulatorJS; compatibility of specific popular DS titles is treated as a per-game issue rather than a Phase-1 blocker.
- Legal: site must never imply licensing or affiliation with Nintendo/Sony/etc. Marked in the explainer UI and the site's Terms copy.
