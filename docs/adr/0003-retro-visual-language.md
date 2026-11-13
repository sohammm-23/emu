# ADR-0003: Minimal hardware-led visual language

Date: 2026-11-05 · Amended: 2026-11-06, 2026-11-12 · Status: accepted · Owner: Kimi (UI)

The site ships one visual language: **clean gaming dashboard, hardware-led, with no "AI slop"**.
The working checklist lives in `emu.md` §4b and is owned by Kimi. This ADR records
the binding decisions so contributors do not revive discarded neon, pixel-font,
attract-mode, or cluttered treatments.

Decisions:

1. Shared UI uses a dark navy dashboard with restrained blue accents; the optional
   light theme uses slate/off-white surfaces. Fills stay flat. Authentic console
   palettes belong inside player shells. No gradients, glassmorphism, or neon banners.
2. Geist is used for headings, body, controls, and policy text. Monospace is reserved
   for short metadata. The earlier Silkscreen display-font experiment is removed.
3. Layout follows a strict 4/8px grid. Dashboard cards and controls use restrained
   10–16px radii where they improve grouping; the field manual remains borderless.
   Player shells may retain pixel-corner hardware geometry.
4. CRT scanlines are an opt-in/toggleable overlay at low opacity, never over text.
5. All imagery is real game output or authored pixel art with credit; no AI
   illustrations or stock assets. Featured artwork is large only in the Top games
   carousel; library artwork stays compact and subordinate to navigation and text.
6. Home order is Top games → Game library → Play local, with upload and Continue
   Playing combined in one section. A slim icon rail and top search/add-game bar
   provide dashboard navigation without accounts, chat, activity feeds, or social UI.
7. Top games is full-width and uses native horizontal scroll-snap (touch, trackpad,
   scrollbar, and keyboard), with no autoplay or arrow-button carousel. The home page
   does not instantiate EmulatorJS; live emulation belongs to `/play`.
8. Game library starts with a compact first row. Show all expands the complete real-
   screenshot grid inline and becomes Show less; searching always shows every match.
9. Boot ritual remains under 2s, skippable, with an original optional jingle; vendor
   boot chimes and boot-splash imitations are not used.
10. Copy is terse and factual. Startup-speak, AI-default phrases, unnecessary CTAs,
    and decorative control clusters are banned. Pixelarticons is the single icon set.
11. Accessibility is a hard constraint: at least 4.5:1 body-text contrast, keyboard
    navigation, visible focus, reduced-motion support, and semantic section order.
