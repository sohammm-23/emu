# Free classic library — verified candidates

Researched 2026-11-05 (see research notes at bottom). Every title here is **legally
freely redistributable** (shareware-alternate by original license, official
publisher free-release, or open-source/CC). This is the source list for ticket 08's
shipped-game library. Core names = EmulatorJS cores we can vendor.

## The "childhood memory" tier (DOS/FPS-era)

| Title | Core | Notes | License source |
|---|---|---|---|
| DOOM shareware (E1) | `prboom` | The anchor. 2.4MB zip | doomworld.com/classicdoom + /idstuff mirrors |
| Wolfenstein 3D shareware | `dosbox_pure` | ~4MB | Apogee/id shareware (ftp.idtech.space/idstuff/wolf3d) |
| Heretic shareware | `dosbox_pure` | "Electronic Distribution is Permitted... royalty free" — LICENSE.DOC | doomworld.com/idgames/idstuff/heretic |
| Hexen demo | `dosbox_pure` | 4 levels, official | doomworld.com/idgames/idstuff/hexen |
| Duke Nukem 3D shareware | `dosbox_pure` | L.A. Meltdown, 5.6MB | dosgames.com/game/duke-nukem-3d |
| Quake shareware | ❌ no core (libretro TyrQuake only) | defer or run DOS EXE? original is DOS EXE — `dosbox_pure` at low frills | ModDB/official mirrors |
| Freedoom 1+2 | `prboom` | 100% FOSS DOOM content — zero-risk fallback | freedoom.github.io |

## Publisher-freed DOS classics (`dosbox_pure`)

Commander Keen 1, Duke Nukem II, Jazz Jackrabbit (shareware eps) · Bio Menace,
Alien Carnage, Stargunner, Death Rally (3D Realms freeware releases) · Tyrian,
One Must Fall 2097, ZZT/Super ZZT, God of Thunder, Jetpack, Ken's Labyrinth,
SkyRoads, Supaplex (official freeware) · The Elder Scrolls: Arena, Ultima IV ·
Blackthorne, Lost Vikings / Rock n' Roll Racing DOS (official Blizzard/Interplay
free releases).

## Amiga publisher-freed classics (`puae`)

Cinemaware catalog (Defender of the Crown, It Came from the Desert, Wings —
freed on cinemaware.com) · Factor 5's R-Type + Katakis (factor5.de "Classics
for Free").

## Arcade ROMs that are genuinely free (`fbneo`/`mame2003_plus`)

Only ONE confirmed-legit one remains after the Phase-3 legal audit:
**The Adventures of Robby Roto!** (Bally Midway, freed 1999 for MAME). Our audit
**rejected Gridlee** (MAME explicitly forbids ROM redistribution despite its
freeware reputation) — do not ship it. Everything else famous is copyrighted —
the arcade shelf is mostly homebrew instead.

## Famous console homebrew (our Phase-3 backbone)

| Title | Platform | Core | Why |
|---|---|---|---|
| Tobu Tobu Girl | GB | `gambatte` | MIT+CC BY 4.0; the flagship GB homebrew |
| Dangan GB | GB | `gambatte` | 8-bit bullet-hell, free for GB 30th anniv |
| Deadeus | GB | `gambatte` | Full-length GB horror, free regular edition |
| Anguna | GBA/NES/2600 | `mgba` / `fceumm` / `stella2014` | Zelda-like, open source |
| POWDER | GBA | `mgba` | open-source roguelike |
| UWOL: Quest for Money | NES (+C64/Speccy/SMS/MD/SNES ports) | `fceumm` + friends | Mojon Twins ICON? original IP |
| Alter Ego, Blade Buster | NES | `fceumm` | canonical free NES homebrew |
| Super Boss Gaiden | SNES | `snes9x` | the "Super NES PlayStation" joke game, 32k+ downloads |
| Hong Kong 97 | SNES | `snes9x` | *freed by its owner Dec 2023* (meme value) |
| Cave Story (Mega Drive port) | MD | `genesis_plus_gx` | Pixel's freeware classic, open port (cave-story-md) |
| Wolfenstein 64 (Wolf64) | N64 | `mupen64plus_next` | shareware data + open port, runs on N64 core |
| Astro Force, Super Uwol! | SMS | `smsplus` | SMS Power homebrew scene |
| Halo 2600, Anguna 2600 | Atari 2600 | `stella2014` | famous demakes, free |
| Celeste Classic PSX | PSX | `pcsx_rearmed` | PICO-8 rail hit on real PS1-class silicon |
| Sauna / Friends Adrift / Planemo | PSX | `pcsx_rearmed` | Zhamul PSX homebrew (itch.io) |

## Adventunes (ScummVM) — hold until `scummvm` core ships in EmulatorJS

Beneath a Steel Sky, Flight of the Amazon Queen, Lure of the Temptress,
Dreamweb, Dráscula, Teen Agent (officially freed, scummvm.org/games).
Blocked: scummvm core is WIP upstream (issue #1263).

## Brand-name cautions

- NO "Tetris" branding anywhere (trademarked) — falling-blocks homebrew exists under other names.
- Skip `portalDS` (Portal trademark); alternatives: Minicraft DS, other free DS homebrew.
- No Pac-Man-adjacent naming on clones.
- PSX rule: prefer `pcsx_rearmed` for homebrew (BIOS-lean), avoid promising retail PS1 until BIOS is resolved.

## New-core implications for Phase 1's vendored set

- ADD: `@emulatorjs/core-prboom` (DOOM — highest value/size ratio), `@emulatorjs/core-dosbox_pure` (unlock the whole DOS shelf), `@emulatorjs/core-puae` (Amiga), `@emulatorjs/core-vice_x64sc` + `@emulatorjs/core-fuse` (C64/ZX Spectrum for UWOL ports), `@emulatorjs/core-smsplus`, `@emulatorjs/core-genesis_plus_gx` (Cave Story MD).
- DEFER: `scummvm` (upstream WIP), Quake-native, anything 3DO (`opera` has zero legit content).

## EA officially-freed RTS tier (`dosbox_pure`) — added 2026-11-06

Official rights-holder free releases (Wikipedia freeware list):
- **Command & Conquer** (freed 2007), **Red Alert** (freed 2008), **Tiberian Sun + Firestorm** (freed 2010) — EA marketing releases. Verify the exact files EA published at add-time and record that provenance; prefer EA's own files over mirrors. C&C95/RA1 run in `dosbox_pure`.
- **Starflight / Starflight 2 (EA)**: NO official free release verified — starflt.com community hosting exists but no written rights-holder terms found; IA hosts streaming-only. Status: **do not bundle** unless a written permission is found and quoted here.

## Fan GPL sequel (`web lane` — ticket 13) — added 2026-11-06

- **Starflight: The Lost Colony** — GPL-licensed fan sequel ("free software under the GPL… not public domain", per starflt.com release thread t=908); v2.22 Jan 2024; source: github.com/Anarchian/starflightt-tlc. Native Windows/Allegro build → needs a wasm build (Allegro 4 emscripten port) to fit our web lane. Verify the GPL covers the redistributed data before shipping (read the repo's LICENSE + data provenance).

## Browser-native lane (ticket 13) — implemented 2026-11-13

Decision doc: `.scratch/emulator-site/web-lane-decision.md`.
Implementation: ticket 15 (`/browser-games`).

- **Shipped in v1.1**: **Anarch** (CC0 code/assets, ~0.9 MB, official wasm
  build, self-hosted) and **Warzone 2100** (GPL-3.0-or-later, official Web
  Edition, ~45–60 MB; outbound link, not copied into this origin).
- **Hold**: **ClassiCube** (BSD-3-Clause code, ~3.9 MB; web-client textures lack
  an explicit asset license).
- **Defer/reject**: Cataclysm DDA (~76 MB, CC BY-SA, mature content),
  SuperTuxKart (120–249 MB, experimental unmerged port), Aleph One/Marathon,
  DXX-Rebirth/Descent, and BStone/Blake Stone (data is freeware/shareware but
  not open-licensed; no official browser build).
- Do not mix this lane's metadata with the emulator catalog or IGDB records.

## Research trail

- EmulatorJS core list: https://emulatorjs.org/docs4devs/cores/ (scummvm = open issue #1263)
- Freeware-status list: https://en.wikipedia.org/wiki/List_of_commercial_video_games_released_as_freeware
- id/Apogee mirrors: ftp.idtech.space/idstuff/... · doomworld.com/idgames · dosgames.com
- Cinemaware: cinemaware.com/games/... · Factor 5: factor5.de/downloads.shtml
- Homebrew sources: itch.io pages in table above · smspower.org/Homebrew · github.com/EmuDeck/emudeck-homebrew · github.com/retrobrews
