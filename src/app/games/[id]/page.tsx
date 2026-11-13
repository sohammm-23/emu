import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, ExternalLink, File, Home, Play } from "pixelarticons/react";
import { SystemBadge } from "@/components/ui/SystemBadge";
import { getBuildFixture, getBuildFixtures } from "@/lib/fixtures-server";
import { formatBytes } from "@/lib/format";
import { SYSTEMS } from "@/lib/systems";

export const dynamicParams = false;

export async function generateStaticParams() {
  const fixtures = await getBuildFixtures();
  return fixtures.map((fixture) => ({ id: fixture.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const fixture = await getBuildFixture(id);
  if (!fixture) return { title: "Sample not found — emu" };
  return {
    title: `${fixture.name} — emu`,
    description: fixture.description,
  };
}

export default async function GamePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const fixture = await getBuildFixture(id);
  if (!fixture) notFound();

  const system = SYSTEMS[fixture.system];
  const playUrl = `/play?system=${fixture.system}&fixture=${fixture.id}`;
  const width = fixture.screenshotWidth ?? 640;
  const height = fixture.screenshotHeight ?? 360;

  return (
    <main id="main-content" className="game-page">
      <div className="game-page__back">
        <Link href="/" className="icon-button" aria-label="Back to library">
          <Home width={16} height={16} aria-hidden="true" />
        </Link>
        <SystemBadge system={system} />
        <span>{system.name} / FREE CARTRIDGE</span>
      </div>

      <div className="game-detail">
        <div className="game-detail__main">
          <figure className={`game-screenshot game-screenshot--${system.id}`}>
            {fixture.screenshot ? (
              <Image
                src={fixture.screenshot}
                alt={`${fixture.name} running in emu`}
                width={width}
                height={height}
                className="game-screenshot__image"
                preload
              />
            ) : (
              <div className="game-screenshot__empty">
                <File width={24} height={24} aria-hidden="true" />
                <p className="pixel-font">NO SCREENSHOT SUPPLIED</p>
                <span>The ROM and its license record are still available below.</span>
              </div>
            )}
            <figcaption>REAL GAME OUTPUT / {fixture.author.toUpperCase()} / {fixture.license.toUpperCase()}</figcaption>
          </figure>

          <section className="game-intro" aria-labelledby="game-title">
            <p className="section-index">FREE SAMPLE / {system.core}</p>
            <h1 id="game-title" className="pixel-font">{fixture.name}</h1>
            <p>{fixture.description}</p>
            <p className="game-intro__credit">By {fixture.author} · {fixture.license} · {system.name}</p>
          </section>

          <section className="control-manual game-controls" aria-labelledby="game-controls-title">
            <h2 id="game-controls-title" className="pixel-font">CONTROL MANUAL</h2>
            <dl>
              {system.controls.map((control) => (
                <div key={`${control.key}-${control.action}`}>
                  <dt>{control.action}</dt>
                  <dd>{control.key}</dd>
                </div>
              ))}
            </dl>
          </section>
        </div>

        <aside className="game-spec" aria-label="Game details">
          <Link href={playUrl} className="pixel-button pixel-button--start">
            <Play width={20} height={20} aria-hidden="true" /> PRESS START
          </Link>
          <p className="game-spec__local">Runs in your browser. No upload, no account.</p>

          <dl className="game-spec__list">
            <div><dt>System</dt><dd>{system.name}</dd></div>
            <div><dt>Core</dt><dd>{system.core}</dd></div>
            <div><dt>License</dt><dd>{fixture.license}</dd></div>
            <div><dt>Size</dt><dd>{formatBytes(fixture.size)}</dd></div>
            <div><dt>Revision</dt><dd>{fixture.revision.slice(0, 12)}</dd></div>
          </dl>

          <div className="game-provenance">
            <h2 className="pixel-font">PROVENANCE</h2>
            <p>{fixture.provenance}</p>
            <div className="game-provenance__links">
              <a href={fixture.source} target="_blank" rel="noreferrer" className="text-link">
                SOURCE REPOSITORY <ExternalLink width={16} height={16} aria-hidden="true" />
              </a>
              {fixture.licenseFile && (
                <a href={fixture.licenseFile} target="_blank" rel="noreferrer" className="text-link">
                  LICENSE <ArrowRight width={16} height={16} aria-hidden="true" />
                </a>
              )}
              {fixture.extraLicenseFiles?.map((licenseFile) => (
                <a key={licenseFile} href={licenseFile} target="_blank" rel="noreferrer" className="text-link">
                  THIRD-PARTY LICENSES <ArrowRight width={16} height={16} aria-hidden="true" />
                </a>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </main>
  );
}
