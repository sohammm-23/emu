# ADR-0002: No user accounts at launch

Date: 2026-11-04 · Status: accepted

V1 ships without authentication. Rationale: the product promise is "your files
never leave your device," accounts add a compliance and breach-liability surface
that buys nothing in v1 (saves persist locally in IndexedDB), and removing auth
makes the static-export architecture possible (ADR-0001).

Consequences:

- Nothing to secure for identity; the phase-5 security list drops auth entirely.
- If accounts arrive later (optional cloud saves for homebrew games only, never
  user ROMs), they must be magic-link or passkey based, and this ADR is superseded.
