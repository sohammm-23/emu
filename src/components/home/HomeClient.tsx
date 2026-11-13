"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowRight,
  CircleInfo,
  DragAndDrop,
  File,
  Gamepad,
  Layout,
  Play,
  Search,
  Shuffle,
  SquareAlert,
  Trash,
  Upload,
} from "pixelarticons/react";
import { RecommendedGames } from "@/components/home/RecommendedGames";
import { PixelDialog } from "@/components/ui/PixelDialog";
import { SystemBadge } from "@/components/ui/SystemBadge";
import { loadFixtures, type Fixture } from "@/lib/fixtures";
import { formatBytes, formatRelativeTime } from "@/lib/format";
import { prefetchEmulatorJS } from "@/lib/emulatorjs";
import { deleteGame, listGames, putGame, type StoredGame } from "@/lib/game-store";
import {
  SYSTEM_LIST,
  detectSystemFromFile,
  extensionOf,
  getSystem,
  type SystemDefinition,
  type SystemId,
} from "@/lib/systems";
import { createStoredZip } from "@/lib/zip";

const ACCEPT = Array.from(
  new Set(SYSTEM_LIST.flatMap((system) => system.extensions)),
)
  .map((extension) => `.${extension}`)
  .join(",");

type PendingChoice = {
  file: File;
  systems: SystemId[];
};

function inferMultiFileSystem(files: File[]): SystemId | "ambiguous" | null {
  const extensions = files.map((file) => extensionOf(file.name));
  if (extensions.some((extension) => extension === "cso")) return "psp";
  if (
    extensions.some(
      (extension) => extension === "cue" || extension === "m3u" || extension === "bin",
    )
  ) {
    return "psx";
  }
  if (
    extensions.some(
      (extension) => extension === "iso" || extension === "chd" || extension === "pbp",
    )
  ) {
    return "ambiguous";
  }
  return null;
}

export function HomeClient({
  initialFixtures = [],
}: {
  initialFixtures?: Fixture[];
}) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [games, setGames] = useState<StoredGame[]>([]);
  const [fixtures, setFixtures] = useState<Fixture[]>(initialFixtures);
  const [dragActive, setDragActive] = useState(false);
  const [busy, setBusy] = useState(false);
  const [query, setQuery] = useState("");
  const [showAllGames, setShowAllGames] = useState(false);
  const [error, setError] = useState<string | undefined>();
  const [notice, setNotice] = useState<string | undefined>();
  const [pending, setPending] = useState<PendingChoice | null>(null);

  const refreshGames = async () => {
    try {
      setGames(await listGames());
    } catch {
      setGames([]);
    }
  };

  useEffect(() => {
    let cancelled = false;
    listGames()
      .then((stored) => {
        if (!cancelled) setGames(stored);
      })
      .catch(() => {
        if (!cancelled) setGames([]);
      });
    if (initialFixtures.length === 0) {
      loadFixtures()
        .then((available) => {
          if (!cancelled) setFixtures(available);
        })
        .catch(() => {
          if (!cancelled) {
            setFixtures([]);
            setError("The free-game catalog could not be read. Local files still work.");
          }
        });
    }
    return () => {
      cancelled = true;
    };
  }, [initialFixtures.length]);

  useEffect(() => {
    if (process.env.NODE_ENV !== "development") return;
    (window as unknown as { __detect?: unknown }).__detect = {
      detectSystemFromFile,
      extensionOf,
      systemsForExtension: (extension: string) =>
        SYSTEM_LIST.filter((system) => system.extensions.includes(extension)).map(
          (system) => system.id,
        ),
    };
  }, []);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return { fixtures, systems: SYSTEM_LIST };
    const matches = (value: string) => value.toLowerCase().includes(needle);
    return {
      fixtures: fixtures.filter((fixture) => {
        const system = getSystem(fixture.system);
        return matches(`${fixture.name} ${fixture.author} ${system?.name ?? fixture.system}`);
      }),
      systems: SYSTEM_LIST.filter((system) =>
        matches(`${system.name} ${system.shortName} ${system.extensions.join(" ")}`),
      ),
    };
  }, [fixtures, query]);

  const openGame = (system: SystemId, id: string) => {
    router.push(`/play?system=${system}&game=${id}`);
  };

  const storeAndOpen = async (
    file: File,
    system: SystemId,
    name = file.name,
    data?: ArrayBuffer,
  ) => {
    setBusy(true);
    setError(undefined);
    try {
      const bytes = data ?? (await file.arrayBuffer());
      const game = await putGame({ name, system, data: bytes });
      openGame(system, game.id);
    } catch (caught) {
      setError(
        caught instanceof Error ? caught.message : "Could not save that game locally.",
      );
    } finally {
      setBusy(false);
    }
  };

  const bundleAndOpen = async (files: File[]) => {
    const inferred = inferMultiFileSystem(files);
    if (inferred === null) {
      setError("Those files do not look like parts of one game. Drop a .cue with its .bin files.");
      return;
    }
    if (inferred === "ambiguous") {
      setError("This disc image could be PS1 or PSP. Drop a .cue/.m3u for PS1, or a .cso for PSP.");
      return;
    }

    setBusy(true);
    setError(undefined);
    try {
      const entries = await Promise.all(
        files.map(async (file) => ({
          name: file.name,
          data: new Uint8Array(await file.arrayBuffer()),
        })),
      );
      const zip = createStoredZip(entries);
      const cue = files.find((file) => {
        const extension = extensionOf(file.name);
        return extension === "cue" || extension === "m3u";
      });
      const name = cue ? cue.name : `${files[0]?.name ?? "game"}.zip`;
      const game = await putGame({ name, system: inferred, data: zip.buffer as ArrayBuffer });
      openGame(inferred, game.id);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not bundle those files.");
    } finally {
      setBusy(false);
    }
  };

  const handleFiles = async (files: File[], forcedSystem?: SystemId) => {
    if (files.length === 0) return;
    setNotice(undefined);
    setError(undefined);

    if (forcedSystem) {
      const system = getSystem(forcedSystem);
      if (!system) return;
      await storeAndOpen(files[0]!, forcedSystem);
      return;
    }

    if (files.length > 1) {
      await bundleAndOpen(files);
      return;
    }

    const file = files[0]!;
    const detection = await detectSystemFromFile(file);
    if (detection.kind === "detected") {
      await storeAndOpen(file, detection.system);
    } else if (detection.kind === "ambiguous") {
      setPending({ file, systems: detection.systems });
    } else {
      setError(`“${file.name}” is not a supported game file. Try a listed ROM, disc image, or arcade zip.`);
    }
  };

  const choosePending = async (system: SystemId) => {
    const file = pending?.file;
    setPending(null);
    if (file) await storeAndOpen(file, system);
  };

  const removeGame = async (game: StoredGame) => {
    if (!window.confirm(`Remove “${game.name}” and its local save data?`)) return;
    await deleteGame(game.id);
    await refreshGames();
    setNotice(`Removed ${game.name} and its local saves.`);
  };

  const surpriseMe = () => {
    if (fixtures.length === 0) {
      setNotice("No free cartridges are available yet. Insert a local file instead.");
      return;
    }
    const fixture = fixtures[Math.floor(Math.random() * fixtures.length)]!;
    router.push(`/play?system=${fixture.system}&fixture=${fixture.id}`);
  };

  const resultCount = filtered.fixtures.length + filtered.systems.length;
  const visibleFixtures = showAllGames || query.trim().length > 0
    ? filtered.fixtures
    : filtered.fixtures.slice(0, 4);

  return (
    <main id="main-content">
      <RecommendedGames fixtures={fixtures} />

      <section className="library-section" id="catalog" aria-labelledby="catalog-title">
        <div className="section-heading">
          <div><p className="section-index">02 / FREE CARTRIDGES</p><h2 id="catalog-title" className="pixel-font">GAME LIBRARY</h2></div>
          <span>AUTHORED HOMEBREW ONLY</span>
        </div>
        <div className="catalog-tools">
          <label className="search-field">
            <span className="pixel-font">SEARCH LIBRARY</span>
            <span className="search-field__input"><Search width={16} height={16} aria-hidden="true" /><input id="library-search" aria-label="Search library" value={query} onChange={(event) => setQuery(event.target.value)} type="search" placeholder="Title, author, console, extension" /></span>
          </label>
          <div className="catalog-tools__actions">
            {(filtered.fixtures.length > 4 || showAllGames) && (
              <button
                type="button"
                className="pixel-button pixel-button--secondary"
                aria-expanded={showAllGames}
                aria-controls="game-library-grid"
                onClick={() => setShowAllGames((current) => !current)}
              >
                <Layout width={16} height={16} aria-hidden="true" />
                {showAllGames ? "SHOW LESS" : `SHOW ALL (${filtered.fixtures.length})`}
              </button>
            )}
            <button type="button" className="pixel-button pixel-button--secondary" onClick={surpriseMe}>
              <Shuffle width={16} height={16} aria-hidden="true" /> SURPRISE ME
            </button>
          </div>
        </div>
        <p className="sr-only" aria-live="polite">{resultCount} catalog results</p>

        {filtered.fixtures.length > 0 ? (
          <div className="cartridge-grid" id="game-library-grid">
            {visibleFixtures.map((fixture, index) => {
              const system = getSystem(fixture.system);
              return (
                <article key={fixture.id} className={`cartridge-card cartridge-card--${fixture.system}`}>
                  <Link href={`/games/${fixture.id}`} className="cartridge-card__link" onPointerEnter={prefetchEmulatorJS} onFocus={prefetchEmulatorJS}>
                    {fixture.screenshot && (
                      <span className="cartridge-card__shot">
                        <Image
                          src={fixture.screenshot}
                          alt={`${fixture.name} game screen`}
                          width={fixture.screenshotWidth ?? 640}
                          height={fixture.screenshotHeight ?? 360}
                          sizes="(max-width: 760px) 100vw, 50vw"
                          loading={index === 0 ? "eager" : "lazy"}
                          fetchPriority={index === 0 ? "high" : "auto"}
                          preload={index === 0}
                        />
                      </span>
                    )}
                    <div className="cartridge-card__brand">{system && <SystemBadge system={system} />}<span>{fixture.license}</span></div>
                    <h3>{fixture.name}</h3>
                    <p>{fixture.description}</p>
                    <div className="cartridge-card__footer"><span>By {fixture.author}</span><span>Details <ArrowRight width={16} height={16} aria-hidden="true" /></span></div>
                  </Link>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="empty-slot"><Search width={20} height={20} aria-hidden="true" /><p>NO MATCHING CARTRIDGES. Clear search to see the full shelf.</p></div>
        )}
      </section>

      <section className="library-section upload-section" id="play-local" aria-labelledby="upload-title">
        <div className="section-heading">
          <div><p className="section-index">03 / LOCAL FILES</p><h2 id="upload-title" className="pixel-font">Play local</h2></div>
          <span>PRIVATE BY DESIGN</span>
        </div>
        <p className="upload-section__lede">Retro games in your browser. Your files never leave your device.</p>
        <div className="play-local__grid">
          <div className="play-local__upload">
        <div
          className={`drop-panel${dragActive ? " is-dragging" : ""}`}
          onDragEnter={(event) => {
            event.preventDefault();
            setDragActive(true);
          }}
          onDragOver={(event) => {
            event.preventDefault();
            setDragActive(true);
          }}
          onDragLeave={(event) => {
            event.preventDefault();
            if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
              setDragActive(false);
            }
          }}
          onDrop={(event) => {
            event.preventDefault();
            setDragActive(false);
            void handleFiles(Array.from(event.dataTransfer.files));
          }}
        >
          <div className="drop-panel__title">
            <DragAndDrop width={20} height={20} aria-hidden="true" />
            <div>
              <h3>Drop a game file</h3>
              <p>Or choose one from your device. PS1 discs need the .cue and every .bin file.</p>
            </div>
          </div>
          <p className="drop-panel__formats">NES · SNES · GB/GBC · GBA · N64 · DS · PS1 · PSP · ARCADE</p>
          <div className="button-row">
            <button
              type="button"
              className="pixel-button"
              disabled={busy}
              onClick={() => inputRef.current?.click()}
            >
              <Upload width={16} height={16} aria-hidden="true" />
              {busy ? "Saving locally…" : "Choose a file"}
            </button>
          </div>
          <input
            ref={inputRef}
            type="file"
            accept={ACCEPT}
            multiple
            aria-label="Choose a game file"
            className="sr-only"
            onChange={(event) => {
              void handleFiles(Array.from(event.target.files ?? []));
              event.target.value = "";
            }}
          />
        </div>
        {error && (
          <div className="state-message state-message--error" role="alert">
            <SquareAlert width={20} height={20} aria-hidden="true" />
            <div><strong>FILE NOT LOADED</strong><p>{error}</p><p>Check the extension and console, then try again. Nothing was uploaded.</p></div>
          </div>
        )}
        {notice && <p className="state-message" role="status"><CircleInfo width={20} height={20} aria-hidden="true" />{notice}</p>}
          </div>

        <div className="continue-block" aria-labelledby="continue-title">
          <div className="continue-block__heading">
            <div><p className="section-index">MEMORY CARD</p><h3 id="continue-title">Continue playing</h3></div>
            <span>{games.length} LOCAL {games.length === 1 ? "FILE" : "FILES"}</span>
          </div>
          {games.length === 0 ? (
            <div className="empty-slot"><File width={20} height={20} aria-hidden="true" /><p>MEMORY SLOT EMPTY. Insert a file above or choose a game from the library.</p></div>
          ) : (
            <ol className="memory-list">
              {games.map((game, index) => {
                const system = getSystem(game.system);
                return (
                  <li key={game.id}>
                    <span className="memory-list__index">{String(index + 1).padStart(2, "0")}</span>
                    {system && <SystemBadge system={system} />}
                    <div className="memory-list__name"><strong>{game.name}</strong><span>{formatBytes(game.size)} · {formatRelativeTime(game.lastPlayed)}</span></div>
                    <div className="memory-list__actions">
                      <Link href={`/play?system=${game.system}&game=${game.id}`} className="pixel-button pixel-button--small"><Play width={16} height={16} aria-hidden="true" /> PLAY</Link>
                      <button type="button" className="icon-button icon-button--danger" aria-label={`Remove ${game.name} and its saves`} onClick={() => void removeGame(game)}><Trash width={16} height={16} aria-hidden="true" /></button>
                    </div>
                  </li>
                );
              })}
            </ol>
          )}
        </div>
        </div>
      </section>

      <section className="trust-strip" aria-label="Local-play guarantees">
        <p>No accounts. No uploads. No ROM hosting.</p>
        <p>Free homebrew with clear licenses. Your files stay in this browser.</p>
      </section>

      <section className="library-section" id="consoles" aria-labelledby="consoles-title">
        <div className="section-heading">
          <div><p className="section-index">04 / CONSOLE SELECT</p><h2 id="consoles-title" className="pixel-font">CHOOSE YOUR HARDWARE</h2></div>
          <span>{filtered.systems.length} SYSTEMS SHOWN</span>
        </div>
        {filtered.systems.length > 0 ? (
          <div className="console-list">
            {filtered.systems.map((system: SystemDefinition) => (
              <label key={system.id} className={`console-row console-row--${system.id}`}>
                <SystemBadge system={system} />
                <span className="console-row__copy"><strong>{system.name}</strong><span>{system.blurb}</span></span>
                <span className="console-row__formats">{system.extensions.map((extension) => `.${extension}`).join(" ")}</span>
                {system.heavy && <span className="heavy-tag">HEAVY CORE</span>}
                <Gamepad width={20} height={20} aria-hidden="true" />
                <input
                  type="file"
                  accept={system.extensions.map((extension) => `.${extension}`).join(",")}
                  aria-label={`Choose a file for ${system.name}`}
                  onChange={(event) => {
                    void handleFiles(Array.from(event.target.files ?? []), system.id);
                    event.target.value = "";
                  }}
                />
              </label>
            ))}
          </div>
        ) : <div className="empty-slot"><p>NO MATCHING CONSOLES.</p></div>}
      </section>

      <section className="web-lane-strip" aria-labelledby="web-lane-title">
        <div>
          <p className="section-index">NO CART NEEDED</p>
          <h2 id="web-lane-title" className="pixel-font">Browser-native games</h2>
          <p>Official WebAssembly builds of free games. No core, no ROM, no upload.</p>
        </div>
        <Link href="/browser-games" className="pixel-button pixel-button--secondary">
          BROWSE THE LANE <ArrowRight width={16} height={16} aria-hidden="true" />
        </Link>
      </section>

      <section id="how-it-works" className="manual-section" aria-labelledby="manual-title">
        <div className="section-heading"><div><p className="section-index">05 / FIELD MANUAL</p><h2 id="manual-title" className="pixel-font">READ BEFORE PLAYING</h2></div></div>
        <div className="manual-grid">
          <article><h3>Local files</h3><p>The File API reads your game. IndexedDB keeps it on this device for next time. There is no upload route.</p></article>
          <article><h3>Legal cartridges</h3><p>Use homebrew or a dump you are legally entitled to use. The shipped samples credit their authors and licenses.</p></article>
          <article><h3>Real hardware</h3><p>Cores need different amounts of power. N64 and PSP prefer a desktop. DS uses two screens and touch.</p></article>
        </div>
        <details className="legal-details">
          <summary><CircleInfo width={16} height={16} aria-hidden="true" /> LEGALITY / PRIVACY / TRADEMARKS</summary>
          <div><p>Emu does not distribute commercial games. Homebrew and public-domain files are shipped with provenance; your own files never leave the browser.</p><p>Buying a cartridge does not make every downloaded copy legal. Dump your own cartridge where permitted, or use freely licensed homebrew. Local saves are not synced to an account.</p><p>Nintendo, Sony, PlayStation, Game Boy, and related marks belong to their owners. Emu is an independent EmulatorJS interface and is not endorsed by console manufacturers.</p></div>
        </details>
      </section>

      {pending && (
        <PixelDialog title="SELECT SYSTEM" onClose={() => setPending(null)}>
          <div className="system-choice">
            <p><strong>{pending.file.name}</strong></p>
            <p>This file type fits more than one console. Choose the hardware that matches your dump.</p>
            <div className="system-choice__buttons">
              {pending.systems.map((systemId) => {
                const system = getSystem(systemId);
                if (!system) return null;
                return <button key={systemId} type="button" className="pixel-button pixel-button--secondary" onClick={() => void choosePending(systemId)}><SystemBadge system={system} />{system.name}<ArrowRight width={16} height={16} aria-hidden="true" /></button>;
              })}
            </div>
          </div>
        </PixelDialog>
      )}
    </main>
  );
}
