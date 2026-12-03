/**
 * Verifies the production header contract against a deployed (or local
 * production-style) URL.
 *
 * Usage:
 *   npm run verify:headers -- https://your-site.pages.dev
 *   npm run verify:headers -- http://localhost:4200
 */

const base = (process.argv[2] ?? "http://localhost:4200").replace(/\/$/, "");
const errors = [];
const checks = [];

async function head(pathname) {
  const response = await fetch(`${base}${pathname}`, {
    method: "HEAD",
    headers: { "Accept-Encoding": "br" },
  });
  return response;
}

function expectHeader(response, name, expected, label) {
  const value = response.headers.get(name) ?? "";
  const ok = typeof expected === "string"
    ? value.includes(expected)
    : expected.test(value);
  checks.push({ label, ok, value });
  if (!ok) errors.push(`${label}: expected "${expected}", got "${value || "(missing)"}"`);
}

async function main() {
  for (const pathname of [
    "/",
    "/play",
    "/privacy",
    "/terms",
    "/takedown",
    "/games/doom-freedoom1",
    "/browser-games",
    "/browser-games/anarch",
    "/browser-games/warzone-2100",
  ]) {
    const response = await head(pathname);
    checks.push({ label: `${pathname} status`, ok: response.status === 200, value: response.status });
    if (response.status !== 200) errors.push(`${pathname}: HTTP ${response.status}`);
  }

  const home = await head("/");
  expectHeader(home, "cross-origin-opener-policy", "same-origin", "COOP");
  expectHeader(home, "cross-origin-embedder-policy", "require-corp", "COEP");
  expectHeader(home, "content-security-policy", "default-src 'self'", "CSP default-src");
  expectHeader(home, "content-security-policy", "frame-src 'self'", "CSP frame-src");
  expectHeader(home, "x-content-type-options", "nosniff", "nosniff");
  expectHeader(home, "referrer-policy", "no-referrer", "Referrer-Policy");
  expectHeader(home, "permissions-policy", "camera=()", "Permissions-Policy");

  const engine = await head("/emulatorjs/emulator.min.js");
  expectHeader(engine, "cache-control", "immutable", "engine immutable cache");

  const fixture = await head("/fixtures/manifest.json");
  expectHeader(fixture, "cache-control", "max-age=86400", "fixture cache");

  const laneScript = await head("/browser-games/anarch/anarch.js");
  expectHeader(laneScript, "cache-control", "max-age=86400", "browser game script cache");
  const laneWasm = await head("/browser-games/anarch/anarch.wasm");
  expectHeader(laneWasm, "cache-control", "max-age=86400", "browser game wasm cache");
  const lanePage = await head("/browser-games/anarch/play.html");
  expectHeader(lanePage, "cache-control", "max-age=86400", "browser game page cache");

  for (const check of checks) {
    console.log(`${check.ok ? "ok" : "FAIL"}  ${check.label}${check.ok ? "" : ` (${String(check.value)})`}`);
  }

  if (errors.length > 0) {
    console.error(`\n${errors.length} header check(s) failed.`);
    process.exitCode = 1;
    return;
  }
  console.log(`\nHeader contract passed: ${base}`);
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
