import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Privacy — emu",
  description:
    "emu runs games locally. No accounts, no analytics, no uploads. This page explains exactly what stays in your browser.",
};

export default function PrivacyPage() {
  return (
    <main id="main-content" className="legal-page mx-auto w-full max-w-3xl flex-1 px-4 py-14 sm:px-6">
      <p className="pixel-font text-xs tracking-widest text-zinc-500">PRIVACY</p>
      <h1 className="mt-3 text-3xl font-semibold tracking-tight text-zinc-50 sm:text-4xl">
        Your games stay yours.
      </h1>
      <p className="mt-4 text-sm leading-relaxed text-zinc-400">
        emu is a local-first emulator site. There are no accounts, no analytics,
        no tracking pixels, and no upload route. Game files are read by your
        browser and never sent to us.
      </p>

      <div className="mt-10 space-y-8 text-sm leading-relaxed text-zinc-400">
        <section>
          <h2 className="text-lg font-semibold text-zinc-100">
            What is stored on your device
          </h2>
          <ul className="mt-3 list-disc space-y-2 pl-5">
            <li>
              <strong className="text-zinc-200">Game files</strong> you choose
              are stored in your browser&apos;s IndexedDB so the resume list can
              reopen them. They are never uploaded.
            </li>
            <li>
              <strong className="text-zinc-200">Saves and save states</strong>{" "}
              live in IndexedDB, namespaced per game. Removing a game from the
              library also removes its local save data.
            </li>
            <li>
              <strong className="text-zinc-200">Preferences</strong> such as
              theme, CRT effect, and UI sound are stored in localStorage.
            </li>
            <li>
              <strong className="text-zinc-200">No cookies</strong> are set by
              the app.
            </li>
          </ul>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-zinc-100">
            What we do not collect
          </h2>
          <p className="mt-3">
            No names, email addresses, accounts, game files, gameplay data, or
            analytics events. We do not use advertising SDKs or social embeds.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-zinc-100">Hosting</h2>
          <p className="mt-3">
            The site is served as static files by Cloudflare Pages. Cloudflare
            may keep standard request logs (such as IP address, user agent, and
            requested URL) for security and operations. Those logs are not
            combined with any game file or local save data.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-zinc-100">
            Deleting your data
          </h2>
          <p className="mt-3">
            Use <strong className="text-zinc-200">Remove</strong> next to a game
            in the library to delete its ROM bytes and save data. You can also
            clear site data for this origin in your browser settings; that
            removes everything emu stored locally.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-zinc-100">Contact</h2>
          <p className="mt-3">
            Privacy questions:{" "}
            <a
              href="mailto:privacy@emu.example"
              className="text-emerald-400 underline decoration-emerald-500/30 underline-offset-4"
            >
              privacy@emu.example
            </a>
            . This address is a launch placeholder; replace it with the real
            contact before going live.
          </p>
        </section>
      </div>

      <p className="mt-10 border-t border-zinc-800 pt-5 text-xs text-zinc-600">
        Last updated 2026-11-06 ·{" "}
        <Link href="/terms" className="underline underline-offset-4 hover:text-zinc-400">
          Terms
        </Link>{" "}
        ·{" "}
        <Link href="/takedown" className="underline underline-offset-4 hover:text-zinc-400">
          Takedown
        </Link>
      </p>
    </main>
  );
}
