# EmulatorJS Cores

This package contains the stable cores for EmulatorJS.

Lean more about EmulatorJS at https://emulatorjs.org

Cores are build using this repository:
https://github.com/EmulatorJS/build

## How to install

To install all cores, run the following command:

```bash
npm install @emulatorjs/cores
```
To install a specific core, run the following command:

```bash
npm install @emulatorjs/core-<core-name>
```

## Vendored in this repository

The site self-hosts EmulatorJS **4.2.3**. The npm `@emulatorjs/*` packages are
intentionally not runtime dependencies; the browser bundle and cores are
copied into `public/emulatorjs/`. `npm run cores:check` verifies that every
report has a matching `*-wasm.data` payload and that the engine bundle is
present.

Current core families (16):

`fbneo`, `fceumm`, `gambatte`, `mednafen_psx_hw`, `melonds`, `mgba`,
`mupen64plus_next`, `ppsspp`, `snes9x` (Phase 1), plus `prboom`,
`dosbox_pure` (thread-only), `puae`, `vice_x64sc`, `fuse`, `smsplus`,
`genesis_plus_gx` (free-library shelf).

`dosbox_pure` requires threads, so it needs COOP/COEP + SharedArrayBuffer.
`puae`, `vice_x64sc`, and `fuse` may need platform ROM/Kickstart assets before
their games can boot; verify per title when adding fixtures.

