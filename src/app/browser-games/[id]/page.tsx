import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ExternalLink, Globe, Home, Play, SquareAlert } from "pixelarticons/react";
import { getWebGame, WEB_GAMES } from "@/lib/web-games";

export const dynamicParams = false;

export function generateStaticParams() {
  return WEB_GAMES.map((game) => ({ id: game.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const game = getWebGame(id);
  if (!game) return { title: "Browser game not found — emu" };
  return {
    title: `${game.title} — emu browser-native`,
    description: game.description,
  };
}

export default async function BrowserGamePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const game = getWebGame(id);
  if (!game) notFound();

  const isSelfHosted = game.mode === "self-hosted";

  return (
    <main id="main-content" className="game-page">
      <div className="game-page__back">
        <Link href="/browser-games" className="icon-button" aria-label="Back to browser-native games">
          <Home width={16} height={16} aria-hidden="true" />
        </Link>
        <Globe width={16} height={16} aria-hidden="true" />
        <span>BROWSER-NATIVE / {game.genre.toUpperCase()}</span>
      </div>

      <div className="web-game-detail">
        <div className="web-game-detail__main">
          <p className="section-index">
            {isSelfHosted ? "SELF-HOSTED BUILD" : "OFFICIAL EXTERNAL BUILD"}
          </p>
          <h1 className="pixel-font">{game.title}</h1>
          <p className="web-game-detail__author">{game.author}</p>
          <p className="web-game-detail__lede">{game.description}</p>

          {game.heavy && (
            <p className="web-game-warning">
              <SquareAlert width={16} height={16} aria-hidden="true" />
              <span>
                Heavy download ({game.loadSize}). This game opens on the official
                project site and is best on a desktop with a mouse and keyboard.
              </span>
            </p>
          )}

          <div className="web-game-detail__actions">
            {isSelfHosted ? (
              <a href={game.playUrl} className="pixel-button pixel-button--start">
                <Play width={18} height={18} aria-hidden="true" />
                PLAY {game.title.toUpperCase()}
              </a>
            ) : (
              <a
                href={game.playUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="pixel-button pixel-button--start"
              >
                <ExternalLink width={18} height={18} aria-hidden="true" />
                PLAY ON THE OFFICIAL SITE
              </a>
            )}
            <span className="web-game-detail__action-note">
              {isSelfHosted
                ? "Runs on this site. No account, no upload."
                : "Opens in a new tab on the project's own site."}
            </span>
          </div>

          <section className="web-game-provenance" aria-labelledby="provenance-title">
            <h2 id="provenance-title" className="pixel-font">Provenance</h2>
            <p>{game.provenance}</p>
            <p>
              License:{" "}
              <a href={game.licenseUrl} target="_blank" rel="noopener noreferrer">
                {game.license}
              </a>
              . Source:{" "}
              <a href={game.sourceUrl} target="_blank" rel="noopener noreferrer">
                {game.sourceUrl.replace(/^https?:\/\//, "")}
              </a>
              .
            </p>
            <p>
              This lane is separate from the console library. It uses no ROMs, no
              EmulatorJS core, and no shared catalog metadata.
            </p>
          </section>
        </div>

        <aside className="web-game-facts" aria-label={`${game.title} details`}>
          <p className="section-index">AT A GLANCE</p>
          <dl>
            <dt>Runs</dt>
            <dd>{isSelfHosted ? "On emu (self-hosted)" : "Official project site"}</dd>
            <dt>License</dt>
            <dd>{game.license}</dd>
            <dt>Download</dt>
            <dd>{game.loadSize}</dd>
            <dt>Input</dt>
            <dd>{game.input}</dd>
            <dt>Mobile</dt>
            <dd>{game.mobile ? "Playable" : "Desktop recommended"}</dd>
            <dt>Genre</dt>
            <dd>{game.genre}</dd>
          </dl>
          <p className="web-game-facts__note">
            No accounts. No uploads. Saves, if supported, stay in this browser.
          </p>
        </aside>
      </div>
    </main>
  );
}
