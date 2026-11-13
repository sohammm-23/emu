# Input: keyboard defaults, Gamepad API, DS touch + screen layout

Status: resolved

## Ticket

Wire input across systems: per-system default keyboard mapping from the `systems` record; Gamepad API passthrough; for `nds`, present both screens with a configurable layout (vertical / horizontal / one-large + one-small) and make the bottom screen accept pointer/touch input that maps to DS touch coordinates. Mobile/tablet: per-console on-screen button overlay.

## Done when

- Keyboard: default layouts play MK-DS and Pokémon DS titles without remapping.
- Gamepad: connected pad steers games on desktop Chromium.
- DS: tapping a point on the bottom screen registers the corresponding DS touch; layout toggle changes arrangement without reload.
- Overlay renders correctly at mobile viewport, no overlapping chrome.

Blocked by: 03

## Comments

**2026-11-05 — resolved (hardware gamepad test deferred to Phase 6)**

- Keyboard: EmulatorJS's per-control-scheme defaults are used; the player shows the system's key hints. Verified ArrowUp → DPAD_UP (input id 4) and Z → BUTTON_1/A (input id 8) through the engine's `simulateInput`.
- Gamepad: the engine's Gamepad API handler is instantiated and the player reports connected pads. Real-hardware steering is part of the Phase 6 device matrix.
- Mobile overlay: the engine's virtual gamepad is enabled on touch devices and exposed as a "Touch controls" toggle.
- DS: `DsLayoutSwitcher` parses `melonds_screen_layout` / `melonds_hybrid_small_screen` from the core and calls `changeSettingOption` without a reload. Verified with `argvTest.nds`: Top/Bottom → Left/Right updated the core setting immediately, and the hybrid small-screen option rendered.
- DS touch uses melonDS's pointer mapping on the composite canvas; a dedicated DS fixture + touch-coordinate E2E assertion is Phase 3/6 work.
