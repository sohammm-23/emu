# Systems record + catalog picker

Status: resolved

## Ticket

Create the data-driven `systems` record (keyed by console: nes, fds, snes, gb, gbc, gba, n64, nds, psx, psp, arcade) holding: core name, accepted file extensions, default key mapping, per-system extras (DS layout flag, PSP/N64 "heavy" notice flag, PS1 multi-disc flag). Build the home catalog picker that reads `systems` and routes the user to the emulator page with the right system, or detects system purely from the file extension when a game is dropped onto the home page.

## Done when

- Dropping a `.gba`, `.smc`, `.z64`, `.nds`, `.cue`, `.iso`, `.zip` (arcade) file on the home page boots the right system automatically.
- Per-system metadata is the single source of truth used by the picker, loader, and emulator page.

Blocked by: 01

## Comments

**2026-11-05 — resolved**

- `src/lib/systems.ts` is the single source of truth: engine system, core, extensions, control scheme, heavy/dual-screen/threads flags, keyboard hints, and blurbs.
- Extension map covers NES/FDS, SNES, GB/GBC, GBA, N64, NDS, PS1, PSP, and arcade.
- `.zip` detection reads the central directory (no decompression) and maps inner extensions to a system; arcade zips fall back to arcade.
- Ambiguous `.iso`/`.chd`/`.pbp` files open a system-choice modal instead of guessing.
- Verified: `.gba` → GBA, `.zip` containing `.gba` → GBA and boots, `.nds` → NDS, `.iso` → PS1/PSP choice modal.
