# Deployment: Cloudflare Pages

Status: Phase 8 preparation. The project is ready to connect; the actual
Cloudflare project/domain step needs account access.

## Build

- Framework preset: **None** (Next.js static export, not the Next runtime).
- Build command: `npm run build`
- Output directory: `out`
- Node version: 22 (or current LTS compatible with Next 16)
- Environment variables: **none** (v1 is zero-secrets)

The build emits:

- static HTML for `/`, `/play`, `/games/[id]`, `/privacy`, `/terms`, `/takedown`
- `/browser-games` and `/browser-games/[id]` (Anarch + Warzone cards)
- `/browser-games/anarch/*` (self-hosted Anarch JS/wasm + play page)
- `/emulatorjs/*` (engine + 16 vendored cores)
- `/fixtures/*` (9 licensed samples + manifest)
- `_headers` (COOP/COEP/CSP/cache policy)

## Connect the project

1. Push the repository to the git host.
2. Cloudflare dashboard → Workers & Pages → Create → Pages → Connect to Git.
3. Select the repo, set the build command/output above, deploy.
4. Add the custom domain; Cloudflare terminates TLS and serves Brotli.
5. Keep preview deploys enabled for pull requests and production on the
   default branch.

CLI alternative:

```bash
npx wrangler pages deploy out --project-name emu-site
```

## Platform limits

- Cloudflare Pages caps a deployment at **20,000 files** and **25 MiB per
  file**. Before deploying, check both:

```bash
find out -type f | wc -l        # must be under 20,000
find out -type f -size +25M     # must print nothing
```

- The raw Freedoom IWAD is 27.5 MiB, so it ships as a 10.3 MB single-file zip;
  `fixtures:check` validates the repacked hash and provenance. Keep new
  fixtures under the limit, or zip them the same way.

## Post-deploy verification

```bash
npm run verify:headers -- https://your-site.pages.dev
curl -I https://your-site.pages.dev/

# Run the real-browser suite against the deployed URL (no local dev server).
PLAYWRIGHT_BASE_URL=https://your-site.pages.dev npm run test:e2e
```

Then:

- Open the site on a real phone and boot a fixture.
- Run Lighthouse against the deployed URL (HTTP/2/3 + Cloudflare Brotli):
  - mobile performance ≥ 85
  - accessibility / best practices / SEO = 100
- Confirm `/privacy`, `/terms`, `/takedown`, and the footer links are live.
- Confirm `COOP`/`COEP` are present and `crossOriginIsolated === true` in the
  player (needed for PSP threads).

## Uptime and errors

- Use an external uptime check (Cloudflare Health Checks or a cookieless
  uptime service) against `/`.
- Error tracking is optional; if added, keep it cookieless and update the
  privacy page. No analytics are enabled by default.

## Launch blockers

- Project name, domain, and brand voice (Phase 0).
- Code license decision (Phase 0).
- Replace the `@emu.example` legal contact placeholders.
- Final fixture license audit and the launch checklist in
  `docs/launch-checklist.md`.
