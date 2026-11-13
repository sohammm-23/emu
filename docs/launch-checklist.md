# Launch checklist

Use this before pointing the production domain at the site. Phase 8 items that
need account/domain access are marked with an owner.

## Blockers

- [ ] Project name, domain, and brand voice (Phase 0)
- [ ] Code license confirmed (Phase 0)
- [ ] Replace `privacy@emu.example` and `takedown@emu.example` with real
      monitored contacts
- [ ] Cloudflare Pages project + preview/prod deploy (needs account)

## Legal and trust

- [ ] `/privacy`, `/terms`, `/takedown` live and linked from every page
- [ ] Takedown page names the fixture-manifest provenance path
- [ ] No copyrighted ROM bytes: review `public/fixtures/manifest.json` and
      license files
- [ ] No upload route or API handler exists
- [ ] E2E no-upload interception passes against the production URL
- [ ] Non-affiliation copy present in the footer and legal pages

## Content

- [ ] `npm run fixtures:check` passes (9 fixtures / 27 files currently)
- [ ] `npm run cores:check` passes (16 cores / 16 payload families)
- [ ] Every shipped fixture boots on the production URL
- [ ] Screenshots and author/license credits render on detail pages
- [ ] `/browser-games` lists Anarch and Warzone; Anarch's play page boots; the
      Warzone outbound link opens the official Web Edition
- [ ] `find out -type f -size +25M` prints nothing (Cloudflare Pages per-file
      limit); the Freedoom fixture ships as a zip
- [ ] Browser-lane licenses, source links, and provenance render on each detail
      page
- [ ] `README.md` explains how to add a legally free sample

## Headers and security

- [ ] `npm run verify:headers -- https://<prod>` passes
- [ ] COOP `same-origin`, COEP `require-corp`, CSP, HSTS, `nosniff`,
      `Referrer-Policy`, `Permissions-Policy` present
- [ ] `crossOriginIsolated === true` in the player (PSP threads)
- [ ] `/_next/static/*` and `/emulatorjs/*` immutable-cache
- [ ] Engine and cores served same-origin only
- [ ] `npm audit --audit-level=high` passes

## Performance

- [ ] Mobile Lighthouse performance ≥ 85 (local Brotli preview: 99)
- [ ] Desktop Lighthouse performance ≥ 85 (local: 98)
- [ ] Accessibility / best practices / SEO = 100
- [ ] First real phone boot of a fixture
- [ ] 6× CPU-throttled device matrix passes

## Quality gates

- [ ] `npm run test:unit` (22/22)
- [ ] `npm run test:e2e` (16/16)
- [ ] `PLAYWRIGHT_BASE_URL=https://<prod> npm run test:e2e` (16/16)
- [ ] `npm run test:devices` (6/6)
- [ ] `npm run lint`
- [ ] `npm run build`
- [ ] All four GitHub Actions workflows green (`quality`, `e2e`, `devices`,
      `security`, `fixtures`)

## Operations

- [ ] Uptime check configured
- [ ] Error-tracking decision recorded (cookieless if enabled)
- [ ] Cloudflare cache purge/rollback path documented
- [ ] Preview deploy smoke-tested before production merge
