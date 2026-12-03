# Web lane decision: browser-native F/LOSS games

Status: **implemented — v1.1 lane live (2026-11-13)**
Date: 2026-11-13
Ticket: `.scratch/emulator-site/issues/13-web-lane-floss-games.md`
Implementation: `.scratch/emulator-site/issues/15-web-lane-implementation.md`
Decision owner: product/engineering lead

## 1. Recommendation

**Ship a small browser-native lane in v1.1, not v2 — but keep it to two titles
and keep it separate from the emulator catalog.**

| Game | Lane treatment | Why |
|---|---|---|
| **Anarch** | **Self-host** the official WebAssembly build | CC0 code + assets, ~0.9 MB, verified running, no provenance risk |
| **Warzone 2100** | **Link out** to the official Web Edition | GPL, official build, strong flagship, but ~45–60 MB and desktop-only |
| **ClassiCube** | **Hold** | Code is BSD-3-Clause and it runs well, but the web-client texture pack has no explicit asset license |
| **Cataclysm: DDA** | **Defer to v2** | ~76 MB build, mature content, downstream (not upstream) web build |
| **SuperTuxKart** | **Reject for v1.1** | Experimental port, 120–249 MB download, ~500 MB memory |
| **Aleph One / Marathon** | **Reject** | Game data is freeware but not formally licensed; no official browser build |
| **DXX-Rebirth / Descent** | **Reject** | No official browser build; shareware data is not open-licensed |
| **BStone / Blake Stone** | **Reject** | No browser build; shareware data is not open-licensed |

The lane is cheap: Anarch is under 1 MB and Warzone is a link, so the home page
adds no game payload and no new emulator cores. It gives the catalog a second
kind of "instant play" without weakening the no-upload, no-ROM, static-export
rules.

## 2. Why a second lane at all

The emulator lane is the product's identity, but it has limits: every new system
costs a core, a BIOS/firmware story, and a performance budget. Browser-native
F/LOSS games are complementary:

- They run on the same static host with no emulator core.
- Their licenses cover code **and** assets, so there is no ROM provenance
  question.
- They can be tiny (Anarch is ~0.9 MB) and boot in a second.
- They give visitors something to play when they do not arrive with a ROM.

The lane must not become a generic "free games portal." The bar is: **official
browser build, code and assets redistributable, clear provenance, no trademark
confusion.**

## 3. Verification method

Checked on 2026-11-13 against the official project sites and repositories, plus
a real Chromium run at 1280×800 where a build exists. Sizes are from HTTP
`Content-Length` on the build assets; where the project publishes its own
download figure, both are noted.

## 4. Verified candidates

### 4.1 Anarch — **ship (self-hosted)**

- **Build**: <https://drummyfish.gitlab.io/anarch/bin/web/anarch.html>
- **What it is**: a from-scratch, 90s-style raycast FPS by Miloslav Číž
  (drummyfish); explicitly pacifist robots, no gore.
- **License**: **CC0-1.0** for code, assets, and sounds (`license` in
  `szymor/anarch`; README says "completely public domain").
- **Load size**: `anarch.js` 188,537 B + `anarch.wasm` 707,786 B = **~0.9 MB
  uncompressed**. Brotli will reduce this further; measure on deploy.
- **Verified**: loads a 512×320 canvas, title screen renders, no console errors;
  keyboard and on-screen touch buttons are present.
- **Trademark**: original name, no franchise; no confusion risk.
- **Verdict**: **ship in v1.1, self-hosted.** It is the ideal first title: tiny,
  fully public domain, and genuinely playable.

### 4.2 Warzone 2100 — **ship (outbound link)**

- **Build**: <https://play.wz2100.net/latest/> (official Web Edition, released
  2025-06-11).
- **What it is**: the open-source 1999 3D RTS, with the original campaign and
  skirmish in the browser.
- **License**: **GPL-3.0-or-later** as a whole; the original data is GPL-2.0+
  and a few files are CC0/CC BY-SA 3.0 (`README-LICENSING.md`,
  `COPYING.NONGPL`). Fully free.
- **Load size**: measured `warzone2100.js` 135,567 B gzip + `warzone2100.wasm`
  4,552,889 B gzip + `warzone2100.data` 40,438,038 B gzip = **~45 MB transfer**.
  The official page says "approximately 60 MiB" for a first run; use that as the
  user-facing warning.
- **Verified**: at 1280×800 the game boots to a full-size canvas, loads the data
  archive, and reports no console errors. It requires **640×480 minimum,
  mouse + keyboard**, and is desktop-first.
- **Trademark**: the official project name; attribute the Warzone 2100 Project
  and do not imply affiliation beyond linking to their build.
- **Verdict**: **ship in v1.1 as an outbound card**, not a self-hosted download.
  A 45–60 MB payload belongs on the project's CDN, not our static origin. Add a
  "opens the official Web Edition" notice and a heavy/download-size label.

### 4.3 ClassiCube — **hold**

- **Build**: official webclient (`https://www.classicube.net/server/play/`;
  self-hostable with `ClassiCube.js` + `default.zip`, per
  `doc/hosting-webclient.md`).
- **What it is**: a clean-room Minecraft Classic-compatible client by
  UnknownShadow200; singleplayer and multiplayer.
- **License**: **BSD-3-Clause** for code. The web-client textures are credited
  to Goodlyay but have **no explicit asset license** in the repo or texture
  pack; sounds are from Freesound with per-file credits. This fails the
  "code + assets redistributable" bar until clarified.
- **Load size**: `ClassiCube.js` 3,898,365 B + `default.zip` 84,264 B =
  **~3.9 MB uncompressed**.
- **Verified**: self-hosted test at 1000×562 booted singleplayer, rendered the
  world at 25 fps in headless Chromium, no blocking errors.
- **Trademark**: not affiliated with Mojang/Microsoft; the project already
  disclaims this, and our page must repeat it.
- **Verdict**: **hold for v1.1.** Revisit if the author confirms a license for
  the web texture pack, or if we ship a self-made CC0 texture pack and replace
  the Freesound set. The code itself is fine.

### 4.4 Cataclysm: Dark Days Ahead — **defer to v2**

- **Build**: <https://nornagon.github.io/play-cdda/> — a downstream WebAssembly
  build publisher, not an upstream release artifact.
- **License**: **CC BY-SA 3.0** for code and content; bundled fonts are
  OFL/Apache. Free, but share-alike attribution is required.
- **Load size**: `cataclysm-tiles.wasm` 30,723,848 B + `cataclysm-tiles.data`
  45,117,227 B + JS ~60 KB = **~76 MB uncompressed** (roughly 30–40 MB
  compressed). Memory use is high.
- **Why defer**: size, mature content (violence/drugs), keyboard-heavy UI, and a
  third-party build pipeline we would have to track. It is a great game, but not
  a v1.1 "instant play" title.

### 4.5 SuperTuxKart — **reject for v1.1**

- **Build**: <https://supertuxkart.pages.dev/> — an experimental port by
  ading2210; the upstream pull request (#5106) is not merged.
- **License**: GPL-3.0-or-later code; assets are GPL/CC BY/CC BY-SA/PD.
- **Load size**: **120 MB low, 171 MB medium, 249 MB high**; the port says
  ~500 MB of memory.
- **Why reject**: the size and memory are an order of magnitude above the lane's
  budget, and the port is not upstream-supported. Revisit only if it merges and
  the payload drops substantially.

### 4.6 Aleph One + Marathon trilogy — **reject**

- Engine is GPL-3.0 and has a long native history, but **the Marathon game data
  is not formally licensed**: Bungie allows free distribution, retains
  copyright, and Aleph One has a limited redistribution license. No official
  browser/WebAssembly build was found.
- This fails the "code + assets redistributable" bar. It could be a
  bring-your-own-data title, but that is a different lane.

### 4.7 DXX-Rebirth / Descent — **reject**

- Engine is GPL-3.0 with a Parallax exception; the shareware data is freely
  redistributable but **not open-licensed**, and no official browser build was
  found. "Descent" is a trademarked franchise name.
- Not a fit for the fully-free lane.

### 4.8 BStone / Blake Stone — **reject**

- Engine is GPL-2.0+/MIT; the shareware data is **not open-licensed**, there is
  no browser build, and "Blake Stone" is a trademarked franchise name.
- Same verdict as Descent.

## 5. Watch list for v2

These have free code and assets but lack an official browser build today. Do not
ship until the project itself publishes and maintains a web build:

- **OpenTTD** — GPL-2.0; OpenGFX/OpenSFX/OpenMSX are free. There is an
  unofficial wasm port, but no official build.
- **Mindustry** — GPL-3.0; an unofficial experimental TeaVM port exists.
- **Flare / C-Dogs SDL / Endless Sky / SuperTux** — free assets; community wasm
  builds exist, but no official web release.
- **Cataclysm DDA** — see §4.4; revisit if the build gains an upstream home.

## 6. Integration design

### 6.1 Separate route and manifest

- Route: `/browser-games` (index) and `/browser-games/[id]` (detail/play).
- Data: a new `src/lib/web-games.ts` or `public/web-games/manifest.json`.
  **Do not reuse** `src/lib/systems.ts`, `public/fixtures/manifest.json`, or the
  emulator's IGDB-shaped metadata.
- Required fields: `id`, `title`, `author`, `license`, `sourceUrl`, `playUrl`,
  `mode` (`self-hosted` | `outbound`), `loadSize`, `input`, `mobile`, `heavy`,
  `provenance`, `screenshot` (optional, project-supplied and credited).
- No IGDB covers or franchise art unless the license covers it. Prefer a
  project screenshot with a credit line, or a CSS/typographic card.

### 6.2 Home and navigation

- Add one compact "Browser-native" shelf below the emulator catalog, or a nav
  link if the shelf would disturb the LCP. Do not mix these cards into the
  console grid.
- No game payload on the home page. The shelf loads metadata only.
- The lane page may ship a small amount of JS; keep it under **50 KB** initial
  and lazy-load the game only after a click.

### 6.3 Play behavior

- **Self-hosted (Anarch)**: vendor the build under
  `public/browser-games/anarch/` with the CC0 notice and a source link. Serve it
  with immutable caching. Use a dedicated same-origin play page (or a client
  component that creates the canvas after a click), **not an iframe**: the
  production CSP sets `frame-src 'none'`, and that should stay that way.
- **Outbound (Warzone)**: a detail page with a large "Play on the official Web
  Edition" button. Show the download size, desktop requirement, and a notice
  that the user is leaving our site. Do not iframe the official build.
- **Heavy label**: anything over ~20 MB gets a size warning and a click-to-load
  step; nothing over ~60 MB is self-hosted in v1.1.

### 6.4 Trust and legal

- Every card/detail page shows the license, source link, and a one-line
  provenance note.
- No trademarked franchise names or logos; use the project's own name with
  attribution.
- Keep the existing non-affiliation copy and privacy page; add a line that
  outbound games are governed by the third party's terms and privacy policy.
- Self-hosted builds remain client-side; no uploads, no accounts.

## 7. Go / no-go

**Go for v1.1**, with this scope (implemented 2026-11-13; see ticket 15):

1. Anarch — self-hosted, CC0, <1 MB.
2. Warzone 2100 — outbound link, official build, heavy/desktop notice.
3. ClassiCube — hold until the asset license is resolved.
4. Cataclysm DDA and SuperTuxKart — v2 candidates, not v1.1.
5. Marathon/Descent/Blake Stone — do not ship.

Why v1.1 rather than v2: the lane is small, adds no emulator-core maintenance,
and gives the catalog a second play mode without touching the hard rules. Why
not bigger: every additional title adds a license/provenance review and a
performance budget, and Phase 8 deployment is still the priority.

### Success metrics

- Lane page adds **≤ 50 KB** initial JS and does not change home Lighthouse
  (mobile ≥ 85; current local baseline 99).
- At least 20% of lane visitors click Play; median session ≥ 3 minutes.
- No license/provenance issues in the first 90 days.

### Kill criteria

- Home Lighthouse mobile drops below 85 after the lane ship.
- A title's license or trademark status becomes disputed.
- The outbound Warzone link breaks or the official build stops being maintained.
- Lane traffic is negligible after four weeks and the maintenance burden is
  non-trivial; in that case keep Anarch and remove the rest.

## 8. Sources

- Anarch: <https://github.com/szymor/anarch> (CC0-1.0), official build
  <https://drummyfish.gitlab.io/anarch/bin/web/anarch.html> (checked
  2026-11-13).
- Warzone 2100: <https://wz2100.net/news/warzone-2100-web-edition> (2025-06-11),
  <https://play.wz2100.net/latest/>, and
  <https://github.com/Warzone2100/warzone2100/blob/master/README-LICENSING.md>.
- ClassiCube: <https://github.com/ClassiCube/ClassiCube> (BSD-3-Clause),
  <https://github.com/ClassiCube/ClassiCube/blob/master/doc/hosting-webclient.md>,
  and the official webclient at <https://www.classicube.net/server/play/>.
- Cataclysm DDA: <https://github.com/CleverRaven/Cataclysm-DDA> (CC BY-SA 3.0)
  and <https://nornagon.github.io/play-cdda/>.
- SuperTuxKart: <https://github.com/supertuxkart/stk-code/blob/master/COPYING>,
  <https://github.com/supertuxkart/stk-code/pull/5106>, and
  <https://supertuxkart.pages.dev/>.
- Aleph One: <https://github.com/Aleph-One-Marathon/alephone> and
  <https://github.com/Aleph-One-Marathon/data-marathon> (content non-license).
- DXX-Rebirth: <https://github.com/dxx-rebirth/dxx-rebirth> and the DXX-Rebirth
  license text.
- BStone: <https://github.com/bibendovsky/bstone>.
- Candidate list: The Gaming Emporium, "Open Source"
  (<https://thegamingemporium.com/categories/open-source/>), filtered to the
  fully-free class.

## Addendum — same-origin console wrapper (2026-11-20)

The no-iframe rule was narrowed by the console-interface requirement. Anarch may now be embedded only from our own origin inside the EMU Pocket UI. Production CSP therefore uses `frame-src 'self'` and `frame-ancestors 'self'`; external game sites and third-party frames remain blocked. Outbound Warzone is still never framed.
