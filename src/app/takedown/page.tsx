import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Takedown — emu",
  description:
    "How rights holders can contact emu about a shipped homebrew/public-domain fixture. emu does not host user uploads.",
};

export default function TakedownPage() {
  return (
    <main id="main-content" className="legal-page mx-auto w-full max-w-3xl flex-1 px-4 py-14 sm:px-6">
      <p className="pixel-font text-xs tracking-widest text-zinc-500">
        TAKEDOWN
      </p>
      <h1 className="mt-3 text-3xl font-semibold tracking-tight text-zinc-50 sm:text-4xl">
        Rights-holder contact.
      </h1>
      <p className="mt-4 text-sm leading-relaxed text-zinc-400">
        emu ships only homebrew, public-domain, or permissively licensed files.
        It does not host user uploads and has no server-side game file store. If
        you believe a shipped sample infringes your rights, contact us and we
        will review it.
      </p>

      <div className="mt-10 space-y-8 text-sm leading-relaxed text-zinc-400">
        <section>
          <h2 className="text-lg font-semibold text-zinc-100">Contact</h2>
          <p className="mt-3">
            Email{" "}
            <a
              href="mailto:takedown@emu.example"
              className="text-emerald-400 underline decoration-emerald-500/30 underline-offset-4"
            >
              takedown@emu.example
            </a>{" "}
            with:
          </p>
          <ul className="mt-3 list-disc space-y-2 pl-5">
            <li>the exact page or fixture file URL;</li>
            <li>the work you believe is infringed and your relationship to it;</li>
            <li>a short explanation of why the shipped license/provenance is wrong;</li>
            <li>your contact details.</li>
          </ul>
          <p className="mt-3 text-xs text-zinc-500">
            This address is a launch placeholder; replace it with the real
            contact before going live.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-zinc-100">
            What we will do
          </h2>
          <p className="mt-3">
            We will acknowledge the report, review the fixture&apos;s manifest
            entry and source, and remove or replace the file if the claim is
            substantiated. Because the site is static, a removal is a deploy of
            an updated manifest and asset set.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-zinc-100">
            User files are not hosted
          </h2>
          <p className="mt-3">
            Files you load from your own device are read in your browser and
            stored only in your local IndexedDB. They are never uploaded to us,
            so we cannot remove a copy from your device. Use the library&apos;s
            Remove action or clear site data in your browser.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-zinc-100">Provenance</h2>
          <p className="mt-3">
            Every shipped fixture is listed with its author, source, revision,
            license, and SHA-256 in{" "}
            <a
              href="/fixtures/manifest.json"
              className="text-emerald-400 underline decoration-emerald-500/30 underline-offset-4"
            >
              /fixtures/manifest.json
            </a>
            . The repository also keeps each license file next to its ROM.
          </p>
        </section>
      </div>

      <p className="mt-10 border-t border-zinc-800 pt-5 text-xs text-zinc-600">
        Last updated 2026-11-06 ·{" "}
        <Link href="/privacy" className="underline underline-offset-4 hover:text-zinc-400">
          Privacy
        </Link>{" "}
        ·{" "}
        <Link href="/terms" className="underline underline-offset-4 hover:text-zinc-400">
          Terms
        </Link>
      </p>
    </main>
  );
}
