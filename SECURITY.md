# Security policy

## Scope

`emu` is a static Next.js export. It has no server-side application code, no
accounts, no API routes, and no upload path. The production security boundary is
the static host plus the headers in `public/_headers`.

Useful reports include:

- A way to make the site send a user's game file off-device.
- An XSS or CSP bypass in the player, catalog, or browser-native lane.
- A dependency vulnerability that affects the shipped bundle.
- A header regression that breaks `crossOriginIsolated` or weakens COOP/COEP/CSP.

## Reporting

Please use GitHub's **private vulnerability reporting** for this repository
(Security → Report a vulnerability). Do not open a public issue for an
exploitable bug.

Include the route, browser/version, reproduction steps, and expected vs actual
behavior. Do not attach copyrighted ROMs; a minimal synthetic file or a public
homebrew fixture is enough.

## Secrets

No API keys, tokens, credentials, or runtime environment variables are required.
`.env*`, `.dev.vars`, and `.wrangler/` are ignored by git. If you find a committed
secret, report it privately and rotate the credential rather than opening a
public issue.

## Out of scope

- Reports that require a modified browser or disabled security controls.
- Missing headers that are already covered by `public/_headers` but not present
  in a local dev server.
- Vulnerabilities in third-party emulator cores that do not affect this site's
  boundary; report those upstream.
- Copyright complaints; use the takedown process on the site.
