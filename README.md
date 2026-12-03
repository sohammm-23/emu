# emu

**Local-first retro game emulator for the browser.** Bring your own files or play
free homebrew — no accounts, no uploads, no ROM hosting.

![emu home page — game library, console picker, and local-play panel](docs/assets/emu-home.png)

emu is a static Next.js site that runs console games entirely in the browser with
EmulatorJS WebAssembly cores. Your game files are read with the File API, stored
in IndexedDB, and never sent to a server. A separate lane catalogues free games
with official browser-native builds.

## Screenshots

Games boot from free homebrew cartridges and run inside the customizable
**EMU Pocket** handheld shell — skinnable faceplate, remappable buttons, and
console-accurate screen options.

| Freedoom: Phase 1 (DOOM engine) | Delve (Nintendo DS, dual-screen + touch) |
|---|---|
| ![Freedoom: Phase 1 running in the emu pocket shell](docs/assets/emu-pocket-doom.png) | ![Delve running with dual screens in the emu pocket shell](docs/assets/emu-pocket-nds.png) |

| Gothicvania (SNES) | Browser-native games (no emulator, no ROM) |
|---|---|
| ![Gothicvania running in the emu pocket shell](docs/assets/emu-pocket-snes.png) | ![Browser-native games lane](docs/assets/emu-browser-games.png) |

## Principles

- **Local by design.** ROM bytes stay in the tab and in local IndexedDB. There is
  no upload route, API handler, account system, or server-side game storage.
- **Free samples with provenance.** The bundled fixtures are homebrew,
  public-domain, or permissively licensed, with author, source, revision, license,
  and SHA-256 recorded in `public/fixtures/manifest.json`.
- **Self-hosted engine.** EmulatorJS and its cores ship from this origin; the
  production build makes no engine-CDN requests.
- **Static export.** The app builds to plain files in `out/` and deploys to
  Cloudflare Pages with COOP/COEP and a strict CSP.
- **No dark patterns.** No accounts, analytics, ads, tracking pixels, or fake
  download buttons.

## Features

- Drag-and-drop or file-picker loading, with automatic console detection.
- Keyboard, Gamepad API, and mobile touch controls.
- Nintendo DS dual-screen layouts with touch on the lower screen.
- SRAM and save-state persistence in IndexedDB, including reload recovery.
- Per-console player shells, optional CRT overlay, fullscreen, aspect control,
  and canvas-only screenshots.
- Heavy-core guidance for N64/PSP and a no-upload trust explainer.
- Free homebrew library with detail pages and credited screenshots.
- Browser-native lane for official WebAssembly builds of free games.
- Responsive dark/light dashboard UI with keyboard navigation and
  `prefers-reduced-motion` support.

## Supported systems

| System | EmulatorJS core | Shipped free sample |
|---|---|---|
| NES / Famicom Disk System | `fceumm` | 8-Bit Table Tennis |
| SNES | `snes9x` | Hello World, Gothicvania |
| Game Boy | `gambatte` | DMG Acid2 |
| Game Boy Color | `gambatte` | — |
| Game Boy Advance | `mgba` | Hello, SRAM Test |
| Nintendo 64 | `mupen64plus_next` | Mandelbrot |
| Nintendo DS | `melonds` | Delve |
| PlayStation | `mednafen_psx_hw` | — (user files only) |
| PlayStation Portable | `ppsspp` | — (user files only) |
| Arcade | `fbneo` | — (user files only) |
| DOOM engine | `prboom` | Freedoom: Phase 1 |

PS1/PSP/arcade still accept user-supplied files but do not ship a sample yet.
PSP needs threads and a cross-origin-isolated page; it is desktop-first.

## Quick start

Requires Node 22 (see `.nvmrc`).

```bash
npm ci
npm run dev
```

Open <http://localhost:3000>. No environment variables or API keys are needed.

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Start the Next.js dev server |
| `npm run build` | Static export to `out/` |
| `npm run lint` | ESLint |
| `npm run test:unit` | Vitest component/unit suite |
| `npm run test:e2e` | Playwright against a local dev server |
| `npm run test:devices` | Cross-browser/mobile/CPU-throttled matrix |
| `npm run fixtures:add` | Add a licensed ROM fixture with hashes/provenance |
| `npm run fixtures:check` | Verify manifest, licenses, hashes, screenshots |
| `npm run cores:check` | Verify every vendored core has a payload |
| `npm run verify:headers` | Check the production header contract |
| `npx tsx scripts/capture-screens.mts` | Capture README screenshots from a running dev server |

Run the real-browser suite against a deployed URL:

```bash
PLAYWRIGHT_BASE_URL=https://your-site.pages.dev npm run test:e2e
```

## Architecture

```text
src/app/                 Routes: /, /play, /games/[id], /browser-games/*
src/components/home/     Server-rendered catalog + client loader
src/components/player/   Player shell, EmulatorJS seam, controls
src/lib/systems.ts       Single source of truth for consoles and cores
src/lib/fixtures.ts      Fixture manifest + client fetch
src/lib/web-games.ts     Browser-native lane manifest
public/emulatorjs/       Vendored engine, cores, licenses
public/fixtures/         Licensed ROM samples + manifest + screenshots
public/browser-games/    Self-hosted Anarch build + play shell
scripts/                 Fixture tooling + production header verifier
tests/                   Unit, E2E, and device-matrix tests
docs/                    Deployment, performance, ADRs, launch checklist
.scratch/emulator-site/  Spec, tickets, and decision docs
```

The EmulatorJS boundary is `src/components/player/Emulator.tsx`. It turns a
`system` + `Blob` into an engine instance, handles the gesture-gated boot, and
tears the instance down on exit. Saves are delegated to the engine and stored by
the app in IndexedDB.

## Adding a free game sample

Samples live in `public/fixtures/` and are described by
`public/fixtures/manifest.json`. Use the checked pipeline:

```bash
npm run fixtures:add -- \
  --file ./downloads/my-game.nes \
  --id nes-my-game \
  --system nes \
  --name "My Game" \
  --author "Author Name" \
  --source "https://github.com/author/repo" \
  --revision "<commit-or-tag>" \
  --license MIT \
  --license-file ./downloads/LICENSE \
  --description "A short store-style description."
```

The command rejects unknown systems, mismatched extensions, duplicate IDs,
non-allowlisted licenses, and hash mismatches. Then add a screenshot and run:

```bash
npm run fixtures:check
```

**Legal rule:** only add homebrew, public-domain, or clearly permissively
licensed files. Never add a copyrighted commercial ROM. Keep `author`, `source`,
`revision`, and `license` accurate; the manifest is the provenance record.

**Deployment limit:** Cloudflare Pages rejects files over 25 MiB. The Freedoom
IWAD is shipped as a 10.3 MB single-file zip for this reason. Check before
deploying:

```bash
find out -type f -size +25M     # must print nothing
```

## Browser-native games

`/browser-games` is a separate lane for free games with official WebAssembly
builds. It does not use EmulatorJS, ROMs, or the fixture manifest.

![Browser-native games lane](docs/assets/emu-browser-games.png)

- **Anarch** — CC0, ~0.9 MB, self-hosted under `public/browser-games/anarch/`.
- **Warzone 2100** — GPL-3.0+, official Web Edition, linked out because the
  download is 45–60 MB and desktop-first.
- **ClassiCube** — on hold; BSD-3-Clause code, but the web texture pack has no
  explicit asset license.

Every new entry needs a license that covers **code and assets**, plus a
source/provenance note. Do not mix this metadata with `systems.ts` or
`public/fixtures/manifest.json`. See
`.scratch/emulator-site/web-lane-decision.md` for the inclusion rules.

## Testing

Install the browsers once:

```bash
npx playwright install chromium firefox webkit
```

Run the gates:

```bash
npm run test:unit        # 22 tests
npm run test:e2e         # 16 tests, real engine output
npm run test:devices     # Chromium/Firefox/WebKit + Pixel 7 + iPhone 15 + 6× CPU
npm run fixtures:check   # 9 fixtures / 27 files
npm run cores:check      # 16 cores / 16 payload families
npm run lint
npm run build
npm run verify:headers -- http://localhost:4200
```

The E2E suite boots every shipped fixture, checks non-blank canvas output,
keyboard input, save-state reload, the catalog/detail flow, the browser-native
lane, and asserts that loading a local ROM produces no write request.

## Security and secrets

- **No API keys, tokens, or credentials are required or committed.** There are
  no runtime environment variables for the app.
- `.env*`, `.dev.vars`, and `.wrangler/` are ignored. There is no `.env.example`
  because nothing is configurable at runtime.
- The only environment reads are non-secret build/test flags: `NODE_ENV`, `CI`,
  and the test-only `PLAYWRIGHT_BASE_URL`.
- The app is a static export: no API routes, server actions, auth, upload path,
  or server-side game processing.
- Production headers in `public/_headers` set COOP, COEP, CSP, HSTS, `nosniff`,
  `Referrer-Policy`, `Permissions-Policy`, and `X-Frame-Options`.
- `npm audit` reports **0 vulnerabilities**. A narrow `minimatch` override keeps
  the dev toolchain patched; see `package.json`.
- No analytics or third-party scripts. Engine, cores, fixtures, and the
  browser-native build are self-hosted.
- Report security issues through this repository's GitHub private vulnerability
  reporting. Do not attach ROMs; see `SECURITY.md`.

## Deployment

The app is a full static export. Build and deploy `out/` to Cloudflare Pages:

- Framework preset: **None**
- Build command: `npm run build`
- Output directory: `out`
- Node: **22**
- Environment variables: **none**

See `docs/deployment.md` for the full runbook, `docs/launch-checklist.md` for
go-live checks, and `docs/performance-budget.md` for the current Lighthouse
baseline (mobile 90, budget ≥85).

## License

**No license is granted for this repository's original code. All rights
reserved.** There is intentionally no root `LICENSE` file; `package.json` marks
the package `UNLICENSED`.

Third-party components remain under their own licenses:

- **EmulatorJS + cores** — GPL-3.0; see `public/emulatorjs/LICENSE`.
- **Fixtures** — MIT, BSD-3-Clause, Unlicense, or MIT + CC0 assets; see
  `public/fixtures/manifest.json` and the `LICENSE` files beside each fixture.
- **Anarch** — CC0 1.0; see `public/browser-games/anarch/LICENSE.txt`.
- **Pixelarticons** — MIT.
- **Geist** — SIL Open Font License 1.1 (loaded via `next/font`).

## Credits

emu is an independent interface around EmulatorJS. It is not affiliated with or
endorsed by Nintendo, Sony, or any console manufacturer. Game names and
trademarks belong to their respective owners. Free samples credit their authors
and licenses in the manifest and on each detail page.
