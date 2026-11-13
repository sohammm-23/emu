# Saves: SRAM / save-state persistence via IndexedDB

Status: resolved

## Ticket

Ensure EmulatorJS SRAM and save states persist in IndexedDB across reloads, are namespaced by system + ROM name, and are cleaned up when the user deletes a game from the resume list. No cloud saves.

## Done when

- E2E: boot a fixture ROM, let it write a save (fixture ROM should support writing a small SRAM block), reload the page, relaunch, and confirm the save survived.
- Save deletion from the resume list removes the IndexedDB entry.

Blocked by: 04

## Comments

**2026-11-05 — resolved**

- Save states use the engine's `EmulatorJS-states` store with `save-state-location: browser`; the player exposes Save state / Load state buttons.
- SRAM is mirrored explicitly: the engine's `saveSaveFiles` event is captured into local IndexedDB (`emu-saves`), and the bytes are written back into the engine filesystem on `saveDatabaseLoaded` before the ROM boots. A 5s flush plus `pagehide`/`visibilitychange` covers short sessions.
- Engine save paths are captured and stored with the game so cleanup also handles zip/disc games whose internal filename differs from the display name.
- Verified: save state key survives reload and Load state reports "SAVE LOADED FROM BROWSER"; SRAM file is restored into `/data/saves` after reload; Remove deletes the game record and its save keys.
- Why the bridge: the engine's IDBFS `/data/saves` mount did not deterministically reload the save across a full page reload in this setup. The mirror keeps the engine's save format and semantics while making persistence reliable.
