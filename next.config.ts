import type { NextConfig } from "next";

// ADR-0001: full static export — no server code exists (no auth, no uploads);
// deployed to Cloudflare Pages; COOP/COEP/CSP headers live in public/_headers.
const isDev = process.env.NODE_ENV === "development";

// Dev needs eval (Turbopack HMR) and websockets (HMR); production does not.
const devCsp = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' 'unsafe-eval' 'wasm-unsafe-eval' blob:",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  "connect-src 'self' blob: data: ws: wss: https://cdn.emulatorjs.org",
  "worker-src 'self' blob:",
  "child-src 'self' blob:",
  "media-src 'self' blob: data:",
  "object-src 'none'",
  "frame-src 'self'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'self'",
].join("; ");

const nextConfig: NextConfig = {
  output: "export",
  // Hide the dev-tools route badge (also keeps README screenshots clean).
  devIndicators: false,
  images: {
    unoptimized: true,
  },
  // ADR-0001: production headers live in public/_headers (Cloudflare Pages).
  // `headers()` is ignored by `output: "export"`, so we only register it for
  // `next dev`; that gives local dev the same COOP/COEP as production without
  // adding a proxy server. Gating on NODE_ENV also keeps the export build clean.
  ...(isDev
    ? {
        async headers() {
          return [
            {
              source: "/:path*",
              headers: [
                { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
                {
                  key: "Cross-Origin-Embedder-Policy",
                  value: "require-corp",
                },
                {
                  key: "Cross-Origin-Resource-Policy",
                  value: "same-origin",
                },
                { key: "Content-Security-Policy", value: devCsp },
                {
                  key: "Permissions-Policy",
                  value:
                    "camera=(), geolocation=(), microphone=(), payment=(), usb=()",
                },
                { key: "Referrer-Policy", value: "no-referrer" },
                { key: "X-Content-Type-Options", value: "nosniff" },
                { key: "X-Frame-Options", value: "DENY" },
              ],
            },
          ];
        },
      }
    : {}),
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
