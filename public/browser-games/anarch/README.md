# Anarch — self-hosted browser build

- Project: <https://github.com/szymor/anarch>
- Build source: <https://drummyfish.gitlab.io/anarch/bin/web/anarch.html>
- License: CC0 1.0 Universal (`LICENSE.txt`)
- Downloaded: 2026-11-13, unmodified

| File | SHA-256 |
|---|---|
| `anarch.js` | `4b0e6fc15933e77528ab32d555c4908d0a9e62096147972dcaed48af34c6068c` |
| `anarch.wasm` | `dc6fb64dd11916bce6a7f85c02e8864be87c885f3d321b858486e9070de1d60b` |
| `LICENSE.txt` | `a2010f343487d3f7618affe54f789f5487602331c0a8d03f49e9a7c547cf0499` |

`play.html` is our own shell around the official build: same canvas id, same
`Module` setup, same on-screen button mapping. Re-download and re-hash both
files when updating the build; do not edit the upstream JS or wasm.
