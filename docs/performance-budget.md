# Performance budget & measurement plan

Status: Phase 7 complete, 2026-11-12.

This document records the current asset baseline and the budgets the site should
meet once Phase 7 is implemented. It is intentionally separate from `emu.md`
until the measurements have been taken.

## Architecture already in place

- The home page does **not** load EmulatorJS or create a canvas.
- The engine bundle and the selected core are loaded only after `PRESS START`
  on `/play`.
- The player loads a single core family; the engine picks the thread/legacy
  variant that matches the device.
- `/emulatorjs/*` is served with `Cache-Control: public, max-age=31536000,
  immutable` from `public/_headers`; Cloudflare provides Brotli.
- All pages are static export output; no server rendering at request time.

## Measured asset baseline (2026-11-12)

| Asset | Size |
|---|---:|
| `emulator.min.js` | 416 KB |
| `emulator.min.css` | 25 KB |
| `gambatte-wasm.data` | 948 KB |
| `fceumm-wasm.data` | 1.0 MB |
| `mgba-wasm.data` | 1.0 MB |
| `prboom-wasm.data` | 1.0 MB |
| `snes9x-wasm.data` | 1.0 MB |
| `melonds-wasm.data` | 1.1 MB |
| `mednafen_psx_hw-wasm.data` | 1.2 MB |
| `mupen64plus_next-wasm.data` | 1.4 MB |
| `ppsspp-thread-wasm.data` | 4.4 MB |
| `fbneo-wasm.data` | 7.9 MB |
| Next shared + page chunks | 848 KB raw total |

## Provisional budgets

| Surface | Budget | Rationale |
|---|---:|---|
| Home initial JS | ≤ 300 KB gzip | Home is a catalog, not a player; no engine code. |
| Player engine JS | ≤ 150 KB gzip | 416 KB raw minified bundle. |
| Selected core download | ≤ 5 MB | 8/16-bit cores are ~1 MB; arcade is the outlier at 7.9 MB. |
| Home Lighthouse performance | ≥ 85 mobile | Phase 7 target. |
| Boot under 6× CPU throttle | GBA/GB/NES/SNES ≤ 15 s; N64/NDS/DOOM ≤ 30 s | Device-matrix baseline. |
| Frame pacing | 60 fps for 8/16-bit; 30 fps acceptable for N64/NDS/PSP on mid-tier | Document per-core expectations rather than promise a single number. |

## Measured results

Lighthouse against the static `out/` build with Cloudflare-style Brotli on
text assets.

### 2026-11-12 — Phase 7 baseline

| Run | Perf | A11y | Best practices | SEO | LCP | TBT | CLS |
|---|---:|---:|---:|---:|---:|---:|---:|
| Mobile | **99** | 100 | 100 | 100 | 1.9 s | 110 ms | 0 |
| Desktop | **98** | 100 | 100 | 100 | 1.2 s | 10 ms | 0 |

### 2026-11-13 — after the dashboard home + v1.1 browser lane

| Run | Perf | A11y | Best practices | SEO | LCP | TBT | CLS |
|---|---:|---:|---:|---:|---:|---:|---:|
| Mobile | **90** | 100 | 100 | 100 | 2.5 s | 330 ms | 0 |

Transfer: ~533 KiB compressed on mobile. The LCP element is the first
recommended-carousel image; the 2026-11-12 result predates the dashboard
carousel, so 90 is the current baseline. Both results are above the ≥85 home
budget. A raw, uncompressed HTTP/1.1 preview scored 74 with a 6.2 s LCP, which
confirms that the budget depends on the Brotli + immutable-cache path Cloudflare
Pages provides in production.

Device matrix: Chromium/Firefox/WebKit desktop, Pixel 7, iPhone 15, and 6×
CPU-throttled Chromium all boot GBA Hello with non-black output. The throttled
GBA run boots in ~15 s and sustains more than 15 emulated frames per second.

## Remaining measurements

- Re-run Lighthouse against the deployed Production URL (HTTP/2/3, real
  Cloudflare cache) after the Phase 8 go-live.
- Sample frame pacing per core on a real mid-tier phone; the 6× throttle is a
  smoke test, not a substitute.

## Optimizations applied

- Home catalog is server-rendered from the build-time fixture manifest, so the
  first screenshots are discoverable in the initial HTML.
- The first recommended-carousel image and the first catalog card image are
  eager, preloaded, and `fetchPriority="high"`; later images are lazy. The
  carousel image is the current LCP element.
- Engine bundle prefetch on catalog card hover/focus; the home page still
  creates no canvas and loads no engine code on first paint.
- `/_next/static/*` and `/emulatorjs/*` are immutable-cached; Cloudflare
  supplies Brotli for text and wasm assets.
- `data-scroll-behavior="smooth"` added to the root `<html>`.
- Device matrix includes a 6× CPU throttled boot and frame-pacing assertion.
- The browser-native lane adds no game payload to the home page: only a rail
  link and a text strip. Anarch's ~0.9 MB JS/wasm load only on its play page and
  are cached for a day (fixed filenames, so not immutable); Warzone stays an
  outbound link so its 45–60 MB payload never touches this origin.

## Known constraints

- Arcade (`fbneo`) is the heaviest core asset and should show a heavier-core
  notice before load.
- PSP requires threads and is desktop-first; do not promise phone parity.
- The 6× CPU-throttled matrix is a smoke test, not a substitute for a real
  mid-tier device.
