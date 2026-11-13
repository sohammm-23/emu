"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "pixelarticons/react";
import { SystemBadge } from "@/components/ui/SystemBadge";
import type { Fixture } from "@/lib/fixtures";
import { prefetchEmulatorJS } from "@/lib/emulatorjs";
import { getSystem } from "@/lib/systems";

const RECOMMENDATIONS = [
  { id: "nds-delve", reason: "Room-by-room action, built for two screens." },
  { id: "snes-gothicvania", reason: "A complete SNES platformer with a sharp gothic look." },
  { id: "nes-table-tennis", reason: "Two-player NES rallies. Bring a second controller." },
] as const;

export function RecommendedGames({ fixtures }: { fixtures: Fixture[] }) {
  const games = RECOMMENDATIONS.flatMap(({ id, reason }) => {
    const fixture = fixtures.find((candidate) => candidate.id === id);
    return fixture ? [{ fixture, reason }] : [];
  });

  if (games.length === 0) {
    return <div className="recommended-games__standby"><p>Reading the game shelf…</p></div>;
  }

  return (
    <section className="recommended-games" id="top-games" aria-labelledby="recommended-title">
      <div className="recommended-games__heading">
        <div>
          <p className="section-index">FIELD GUIDE / {String(games.length).padStart(2, "0")} PICKS</p>
          <h1 id="recommended-title" className="pixel-font">Top games</h1>
        </div>
        <span>Scroll to browse</span>
      </div>
      <div className="recommended-games__track" role="region" aria-label="Recommended games" tabIndex={0}>
        {games.map(({ fixture, reason }, index) => {
          const system = getSystem(fixture.system);
          return (
            <Link
              href={`/games/${fixture.id}`}
              className="recommended-games__slide"
              key={fixture.id}
              onPointerEnter={prefetchEmulatorJS}
              onFocus={prefetchEmulatorJS}
            >
              <span className="recommended-games__copy">
                <span className="recommended-games__system">
                  {system && <SystemBadge system={system} />}
                  <span>Free homebrew</span>
                </span>
                <strong>{fixture.name}</strong>
                <span className="recommended-games__reason">{reason}</span>
                <small>By {fixture.author} · {fixture.license}</small>
                <span className="recommended-games__cta">View game <ArrowRight width={16} height={16} aria-hidden="true" /></span>
              </span>
              {fixture.screenshot && (
                <span className="recommended-games__art">
                  <Image
                    src={fixture.screenshot}
                    alt={`${fixture.name} game screen`}
                    width={fixture.screenshotWidth ?? 640}
                    height={fixture.screenshotHeight ?? 360}
                    sizes="(max-width: 760px) 88vw, 52vw"
                    loading={index === 0 ? "eager" : "lazy"}
                    fetchPriority={index === 0 ? "high" : "auto"}
                  />
                </span>
              )}
            </Link>
          );
        })}
      </div>
    </section>
  );
}
