import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Terms — emu",
  description:
    "Terms for using emu: bring files you are legally entitled to play, no uploads, no affiliation, no warranty.",
};

export default function TermsPage() {
  return (
    <main id="main-content" className="legal-page mx-auto w-full max-w-3xl flex-1 px-4 py-14 sm:px-6">
      <p className="pixel-font text-xs tracking-widest text-zinc-500">TERMS</p>
      <h1 className="mt-3 text-3xl font-semibold tracking-tight text-zinc-50 sm:text-4xl">
        A local emulator, not a game library.
      </h1>
      <p className="mt-4 text-sm leading-relaxed text-zinc-400">
        emu ships an emulation engine and a small set of openly licensed
        homebrew samples. It does not host, distribute, or fetch copyrighted
        commercial game ROMs. You are responsible for the files you load.
      </p>

      <div className="mt-10 space-y-8 text-sm leading-relaxed text-zinc-400">
        <section>
          <h2 className="text-lg font-semibold text-zinc-100">Use your own files</h2>
          <p className="mt-3">
            Only load game files that you own or are otherwise legally entitled
            to use. Downloading copyrighted ROMs is still infringement even if
            you own the cartridge. The site never uploads or transmits your
            file, but local use is still your responsibility.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-zinc-100">
            What is shipped
          </h2>
          <p className="mt-3">
            The free samples are homebrew, public-domain, or permissively
            licensed works. Each sample records its author, source, revision,
            license, and hash in{" "}
            <a
              href="/fixtures/manifest.json"
              className="text-emerald-400 underline decoration-emerald-500/30 underline-offset-4"
            >
              the fixture manifest
            </a>
            . Their licenses govern your use of those files.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-zinc-100">No affiliation</h2>
          <p className="mt-3">
            emu is not affiliated with, endorsed by, or sponsored by Nintendo,
            Sony, or any console manufacturer. Console names, game names, and
            trademarks belong to their respective owners and are used only to
            describe compatibility.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-zinc-100">
            Acceptable use
          </h2>
          <p className="mt-3">
            Do not use the site to distribute or request copyrighted ROMs, to
            attack the service, or to break the law. The site is provided for
            personal, local play and for trying openly licensed homebrew.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-zinc-100">
            No warranty; limitation of liability
          </h2>
          <p className="mt-3">
            The site and engine are provided &quot;as is&quot; without warranties
            of any kind. Emulation is imperfect; saves can be lost; compatibility
            varies by game and device. To the maximum extent permitted by law, we
            are not liable for lost saves, lost data, or damages arising from use
            of the site.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-zinc-100">
            Engine and site licenses
          </h2>
          <p className="mt-3">
            EmulatorJS is GPL-3.0; its license ships at{" "}
            <a
              href="/emulatorjs/LICENSE"
              className="text-emerald-400 underline decoration-emerald-500/30 underline-offset-4"
            >
              /emulatorjs/LICENSE
            </a>
            . The site&apos;s own code license is being finalized; do not assume
            a license for the site code until it is published.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-zinc-100">Changes</h2>
          <p className="mt-3">
            These terms may change as the project grows. The date below records
            the current version.
          </p>
        </section>
      </div>

      <p className="mt-10 border-t border-zinc-800 pt-5 text-xs text-zinc-600">
        Last updated 2026-11-06 ·{" "}
        <Link href="/privacy" className="underline underline-offset-4 hover:text-zinc-400">
          Privacy
        </Link>{" "}
        ·{" "}
        <Link href="/takedown" className="underline underline-offset-4 hover:text-zinc-400">
          Takedown
        </Link>
      </p>
    </main>
  );
}
