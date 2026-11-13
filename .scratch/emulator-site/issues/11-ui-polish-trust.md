# UI polish: explainer, fullscreen, low-power warnings, accessibility

Status: resolved
Owner: Kimi (UI design brief in `emu.md` §4b / ADR-0003)

## Ticket

Ship the trust/perf/a11y layer: visible explainer that the site never hosts or uploads game files; fullscreen + aspect-ratio/stretch options; N64/PSP "heavy title" notice; keyboard-only navigation for picker and settings; legal/non-affiliation disclaimer copy.

All styling follows the minimal hardware-led brief (`emu.md` §4b) and amended ADR-0003: per-console player shells, neutral shared themes, small credited screenshots, optional subtle CRT overlay, one icon set, and the accessibility guardrails (4.5:1 contrast, keyboard nav, reduced-motion).

Blocked by: 04

## Comments

**2026-11-06 — resolved (Kimi)**

- Shipped the trust/performance/accessibility layer: local-play explainer, fullscreen, original/stretch aspect control, heavy-title guidance, keyboard-accessible picker and settings, legal/non-affiliation copy, and labelled error states.
- Player shells include per-console casing, DS hinge/layout controls, a skippable sub-2s boot ritual, optional original jingle, opt-in CRT, touch controls, and pause. The remap dialog preserves gamepad bindings, persists keyboard changes through EmulatorJS, supports reset-to-defaults, traps/restores focus, and canvas capture downloads a clean PNG.
- Final user-directed home revision: full-width Top games first, Game library second, Upload/local files third, then Continue Playing. Top games is a compact native scroll-snap strip with small real screenshots; there is no home emulator instance, arrow carousel, autoplay, or neon trust banner.
- Geist replaces the pixel font; slate/stone themes replace neon/brass accents. Catalog and field-manual surfaces are borderless, real screenshots replace decorative cartridge cards, and game-detail/legal pages share the readable themes. ADR-0003 and `emu.md` §4b record the final direction.
- Verified GBA boot/audio, Z→C remap with `value2` preserved, reset to Z, CRT, aspect, pause, search, theme persistence, screenshot content, and DS Top/Bottom→Left/Right. Home has zero canvases and no page overflow; lint, strict TypeScript, and static build pass. Dark and light Lighthouse runs each report 100% accessibility, best practices, and SEO.
- Device/browser matrix and formal Playwright coverage remain ticket 09 / Phase 6 work; the known EmulatorJS wake-lock permission warning is unchanged.
