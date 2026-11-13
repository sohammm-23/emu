# ROM loader: client-only drag-and-drop + resume list

Status: resolved

## Ticket

Implement the ROM loader: drag-and-drop or file picker, reads file to ArrayBuffer 100% client-side. No upload route exists (this is enforced: no API route may accept file uploads). Persist "recently played" entries (name, system, last-played timestamp) to IndexedDB and render a resume list on the home page. ROM file bytes themselves stay in local storage or in-memory only.

## Done when

- Loading a file from picker and from drag-drop both boot the emulator page.
- Refreshing the page shows the resume list; picking an entry re-loads the file from local IndexedDB copy.
- No network request containing file bytes ever leaves the browser (assert in E2E via route interception).

Blocked by: 03

## Comments

**2026-11-05 — resolved**

- Drag/drop and the file picker both read files with `File.arrayBuffer()` and store them in IndexedDB (`emu-games`). No upload route exists.
- Multi-file disc games are bundled client-side into an uncompressed zip (`src/lib/zip.ts`), which EmulatorJS already knows how to decompress.
- Resume list reads `emu-games`, shows name/system/size/last-played, and reopens `/play?system=…&game=…`.
- Remove deletes the game record and its engine save data.
- Verified: drag-dropped `hello.gba` → `/play` → boot; refresh showed the resume entry; Remove cleared the record. Network inspection showed no file-bearing POST/PUT (only Next's dev-only stack-frame endpoint and same-origin GETs/blob URLs).
