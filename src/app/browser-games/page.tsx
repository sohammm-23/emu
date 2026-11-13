import type { Metadata } from "next";
import Link from "next/link";
import { ExternalLink, Globe, Home, Play } from "pixelarticons/react";
import { WEB_GAMES } from "@/lib/web-games";

export const metadata: Metadata = {
  title: "Browser-native games — emu",
  description:
    "Official WebAssembly builds of free games. No emulator core, no ROM, no uploads.",
};

export default function BrowserGamesPage() {
  return (
    <main id="main-content" className="game-page">
      <div className="game-page__back">
        <Link href="/" className="icon-button" aria-label="Back to library">
          <Home width={16} height={16} aria-hidden="true" />
        </Link>
        <Globe width={16} height={16} aria-hidden="true" />
        <span>BROWSER-NATIVE / OFFICIAL WEB BUILDS</span>
      </div>

      <header className="web-games-hero">
        <div>
          <p className="section-index">NO CART NEEDED</p>
          <h1 className="pixel-font">Browser-native games</h1>
          <p>
            A small, separate lane for free games with official WebAssembly builds.
            No emulator core, no ROM, and no uploads. Every entry lists its license
            and source.
          </p>
        </div>
        <span className="web-games-hero__count">
          {WEB_GAMES.length} {WEB_GAMES.length === 1 ? "GAME" : "GAMES"} LIVE
        </span>
      </header>

      <section className="web-games-grid" aria-label="Browser-native games">
        {WEB_GAMES.map((game) => (
          <article key={game.id} className="web-game-card">
            <div className="web-game-card__top">
              <div className="web-game-card__mark" aria-hidden="true">
                {game.title.slice(0, 1)}
              </div>
              <div className="web-game-card__meta">
                <span>{game.genre}</span>
                <span>{game.license}</span>
                <span>{game.loadSize}</span>
              </div>
            </div>
            <div>
              <h2 className="pixel-font">{game.title}</h2>
              <p className="web-game-card__author">{game.author}</p>
            </div>
            <p>{game.description}</p>
            <div className="web-game-card__actions">
              <Link
                href={`/browser-games/${game.id}`}
                className="pixel-button pixel-button--small"
              >
                {game.mode === "self-hosted" ? (
                  <Play width={16} height={16} aria-hidden="true" />
                ) : (
                  <ExternalLink width={16} height={16} aria-hidden="true" />
                )}
                {game.mode === "self-hosted" ? "PLAY" : "DETAILS"}
              </Link>
              <span className="web-game-card__note">
                {game.mode === "self-hosted"
                  ? "Runs on emu"
                  : "Opens the official site"}
              </span>
            </div>
          </article>
        ))}
      </section>

      <section className="web-games-note" aria-label="Lane rules">
        <p>
          <strong>Why this lane exists.</strong> These projects publish browser
          builds themselves and license both code and assets for redistribution.
          They are catalogued separately from the console library; nothing here
          uses ROMs, EmulatorJS cores, or IGDB metadata.
        </p>
        <p>
          Heavy builds are linked at their official host rather than copied into
          this site. All games run client-side; nothing is uploaded.
        </p>
      </section>
    </main>
  );
}
