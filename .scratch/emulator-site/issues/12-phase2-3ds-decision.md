# Phase 2 decision: 3DS-era games — port Azahar to wasm vs cloud-stream a native emulator

Status: resolved

## Ticket

Research ticket (background agent OK). Investigate and produce a decision doc: for playing genuine 3DS-exclusives (2DS's 3D-era library) from a browser, compare (a) compiling an Azahar/Lime3DS fork to WebAssembly via Emscripten — survey whether anyone has gotten further than demos, JIT-inside-wasm constraints, GPU emulation in WebGL/WebGPU, memory limits; vs (b) cloud-streaming a native emulator (iframe/stream approach, infrastructure cost, latency, legal posture as "bring your own console", GDPR/data terms). Deliverable: `.scratch/emulator-site/phase2-3ds-decision.md` with a recommendation, known blockers, and cost estimate. Ends in a decision the team either accepts or rejects.

Blocked by: none (may be started in parallel; informs Phase 2, not Phase 1).

## Comments

**2026-11-12 — research delivered; recommend deferring 3DS**

Decision doc: `.scratch/emulator-site/phase2-3ds-decision.md`.

- **Rejected: cloud-streaming a native emulator.** It requires a server-side ROM
  path, accounts/billing, and a GPU-backed service — breaking the no-server-ROM,
  no-accounts, and static-export rules. Cost is open-ended (~$0.50–$1.00 per
  GPU-hour plus egress/relay, and 3–6 engineer-months for an MVP).
- **Deferred: Azahar → wasm.** No upstream wasm target exists; Dynarmic cannot
  emit executable code inside wasm. The only public proof of concept is a
  two-day Panda3DS port: 60 fps on an Apple Silicon Mac, but 16–22 fps in a
  heavy scene on an iPhone with an unresolved WebGL2 bottleneck. A production
  port is 6–12+ engineer-months plus maintenance.
- **Recommendation**: keep 3DS out of v1/v1.1; re-open only if upstream ships a
  wasm target, a maintained 3DS core lands in EmulatorJS/libretro, or the
  product rules change. If added later, ship local-only wasm, never streaming.
- This ticket is research-only; no application code changed, so lint/build/tests
  were not re-run.

**2026-11-13 — streaming pilot considered and rejected**

The owner briefly asked for a cloud-streaming pilot, then chose to follow the
deferral recommendation. The pilot ticket and scoping draft were removed; no
streaming infrastructure, accounts, or server-side ROM path was created. The
decision stands: **3DS deferred**, wasm first if it is ever revisited.
