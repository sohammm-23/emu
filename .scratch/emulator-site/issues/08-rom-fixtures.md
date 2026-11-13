# Homebrew/public-domain ROM fixtures per core

Status: resolved

## Ticket

Source and bundle small public-domain/homebrew ROM fixtures for as many cores as practical (GB/GBC, GBA, NES, SNES, N64 homebrew, DS homebrew, PS1 homebrew/homerew disc, arcade public-domain set). Each fixture must be explicitly public-domain or MIT/homebrew-licensed, with a `LICENSE` or provenance note recorded in a fixtures manifest (name, source URL, license). No copyrighted game files in the repo, ever.

## Done when

- `fixtures/manifest.json` records provenance + license per file.
- Each core that has a fixture boots from that file in E2E.
- Repo contains zero copyrighted ROM bytes (double-check via list + manifest review).

Blocked by: 01

## Comments

**2026-11-05 — resolved**

- Shipped 8 fixtures across NES, SNES, GB, GBA, N64, and NDS; see `public/fixtures/manifest.json` v2.
- Sources: `mike42/8bit-table-tennis` (MIT), `donth77/snes-homebrew` (MIT), `mattcurrie/dmg-acid2` (MIT), `jsmolka/gba-tests` (MIT), `PeterLemon/N64` (Unlicense), `pandymic/delve-nds` (MIT + CC0/public-domain assets).
- Every entry records size, sha256, author, source URL, revision, license, provenance, description, license file(s), and a generated screenshot.
- Added `npm run fixtures:add` (`scripts/add-game.ts`) and `npm run fixtures:check` (`scripts/check-fixtures.ts`), plus `.github/workflows/fixtures.yml` to run the check in CI.
- Deliberately excluded: Gridlee (MAME forbids redistribution), Nova the Squirrel (AI/non-commercial restrictions), ZeldaDS and 2048 DS (copyrighted assets). No PS1/PSP/arcade/FDS/GBC sample was added because no cleanly redistributable prebuilt file was found in the time available; those systems remain user-supplied-file only.
- Verified with the real engine: NES, SNES, GB, GBA, N64, and NDS fixtures all boot and produced screenshots; `fixtures:check`, lint, and the static export build are clean.

## Follow-up (2026-11-05)

Verified expansion of the shipped library documented in `docs/free-library-candidates.md`:
- "Childhood memory" tier via new cores: DOOM shareware (`prboom`), Wolf3D/Heretic/Hexen/Duke shareware + publisher-freed DOS shelf (`dosbox_pure`), Cinemaware/Factor 5 Amiga (`puae`), UWOL ports on C64/Speccy (`vice_x64sc`/`fuse`), Cave Story MD (`genesis_plus_gx`), SMS homebrew (`smsplus`).
- Famous console homebrew shelf: Tobu Tobu Girl, Dangan GB, Deadeus, Anguna, POWDER, Super Boss Gaiden, Hong Kong 97 (owner-freed), Wolfenstein 64, Celeste Classic PSX, PSX homebrew (Sauna etc.).
- Defers: ScummVM core (upstream WIP), Quake-native, 3DO (`opera` has no legal content).
- Brand rules: no Tetris/Pac-Man/Portal-named titles; PSX homebrew prefers `pcsx_rearmed`.

Status of this follow-up: ready-for-agent (fold new cores + titles into the manifest via `scripts/add-game.*`).
