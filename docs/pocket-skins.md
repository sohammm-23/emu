# EMU Pocket skin direction

Date: 2026-11-20

The console studio uses original CSS/SVG treatments, not third-party artwork or console manufacturer logos.

## References checked

- [eXtremeRate clear atomic purple replacement shell](https://www.extremerate.com/products/ips-ready-upgraded-extremerate-clear-atomic-purple-custom-replacement-housing-shell-for-gameboy-advance-sp-gba-sp-compatible-with-both-ips-standard-lcd-console-screen-not-included-aspm5005) — full replacement shells, buttons, D-pad, and start/select parts; informed Atomic Purple.
- [eXtremeRate interchangeable back buttons](https://www.extremerate.com/products/extremerate-interchangeable-back-buttons-bottom-shell-for-steam-deck-lcd-oled-with-2-height-adjustable-buttons-clear-atomic-purple) — swappable buttons with different heights, shapes, and anti-slip textures; informed button shape/area options.
- [dbrand gaming skins](https://dbrand.com/shop/skins) — solid colors, textures, and patterned wraps; informed decals rather than copied designs.
- [DecalGirl Nintendo 2DS skins](https://www.decalgirl.com/collections/nintendo-2ds-skins) — solid colors, retro patterns, and camo; confirmed the sticker/decal model.

## Implemented defaults

- DMG Gray
- Arctic White
- Midnight
- Atomic Purple
- Custom color (user-selected)

## Customization model

- Decals: None, Stars, Grid, Stripes. These are original CSS/SVG patterns.
- Button shapes: Round, Squircle, Hex.
- Button areas: Compact, Standard, Wide.
- Button color: Match Shell, Charcoal, Berry, Blue.
- Screen: Original, LCD, Green.
- Appearance persists under `emu-pocket-customization-v1`; keyboard mappings remain EmulatorJS-managed and are never changed by Shuffle.
- All EmulatorJS players use the same shell. Self-hosted Anarch uses the same shell and left-side studio, with its own `webButton` input mapping. Outbound games stay on their official sites.
