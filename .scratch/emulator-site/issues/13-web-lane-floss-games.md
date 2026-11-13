# Web lane: browser-native F/LOSS games alongside the emulator catalog

Status: resolved

## Ticket

Investigate and prototype a second content lane: fully-free (code + assets) games with official browser/wasm builds, catalogued separately from the EmulatorJS console section. Evidence base: The Gaming Emporium's "Open Source" list (`thegamingemporium.com/categories/open-source/`) filtered to the "complete F/LOSS game" class — code AND data redistributable. Candidates with official web builds to verify: Warzone 2100 (official web build), Anarch (single HTML file), ClassiCube (browser), Cataclysm DDA (web builds), SuperTuxKart (wasm build), Aleph One + Marathon trilogy (officially freed data + engine, web via AlephOne wasm?), DXX-Rebirth/Descent shareware, BStone/Blake Stone shareware.

## Rules

- Latency/perf bar same as emulator lane (no 2GB downloads; lazy-load per game).
- Brand-name rule identical to ticket 08: no trademarked franchise names or identities — "Sonic Robo Blast 2" style fan names need review (likely rename/refer only as originals with author credit; verify each project's license covers redistribution AND trademark posture before shipping).
- Never mix this lane with the emulator's catalog metadata structure (IGDB covers etc.) unless the license covers it.

## Done when

- Decision doc `.scratch/emulator-site/web-lane-decision.md` with: verified playable-in-browser list, per-game license notes, load-size numbers, and go/no-go for v1.1 vs v2.

Blocked by: none (informs post-v1; must not slow Phase 4-8).


## Comments

**2026-11-13 — decision doc written; go for a minimal v1.1 lane**

Decision doc: `.scratch/emulator-site/web-lane-decision.md`.

- **Ship v1.1**: **Anarch** (self-hosted, CC0, ~0.9 MB, verified running) and
  **Warzone 2100** (outbound link to the official Web Edition, ~45–60 MB,
  desktop-only).
- **Hold**: **ClassiCube** — code is BSD-3-Clause and singleplayer runs, but the
  web-client texture pack has no explicit asset license.
- **Defer to v2**: **Cataclysm DDA** (~76 MB, mature content, downstream build)
  and **SuperTuxKart** (120–249 MB, experimental unmerged port).
- **Reject**: **Aleph One/Marathon**, **DXX-Rebirth/Descent**, and
  **BStone/Blake Stone** — data is freeware/shareware but not open-licensed,
  and there is no official browser build.
- Integration: separate `/browser-games` route and manifest; no mixed emulator
  metadata; no game payload on the home page; self-host only tiny builds, link
  out for heavy ones.
- No application code changed; the lane is queued for v1.1 after Phase 8.
