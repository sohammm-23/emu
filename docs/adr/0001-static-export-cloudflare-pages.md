# ADR-0001: Static export deployed to Cloudflare Pages

Date: 2026-11-04 · Status: accepted

The site has no server-side logic: no auth, no API routes, no uploads (ROM handling
is 100% client-side and this is enforced, see ADR-0002 and the spec). Therefore the
Next.js app builds as a full static export (`output: 'export'`), producing plain
files we push to Cloudflare Pages.

Consequences:

- Security posture is structural: there is no server to attack via upload routes.
- COOP/COEP/CSP headers are configured in `public/_headers` (Cloudflare Pages
  per-file headers), not `next.config` — `next.config` `headers()` does not run for
  a static export. Ticket 02's acceptance criteria live in `_headers`.
- `next/image` must run unoptimized (or be replaced) since the image optimization
  server is unavailable in static export.
- E2E tests run against `wrangler pages dev` (or any static server that honors
  `_headers`-equivalent headers) rather than `next start`.
