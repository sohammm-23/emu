"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  ArrowRight,
  AspectRatio,
  Camera,
  Gamepad,
  Home,
  Keyboard,
  Layout,
  Monitor,
  Pause,
  Play,
  Save,
  SquareAlert,
  Stop,
  Upload,
} from "pixelarticons/react";
import { BootRitual } from "./BootRitual";
import { PocketCustomizer } from "./PocketCustomizer";
import { PocketSidePanel } from "./PocketSidePanel";
import { DsLayoutSwitcher } from "./DsLayoutSwitcher";
import { Emulator, type EmulatorStatus } from "./Emulator";
import { PlayerShell } from "./PlayerShell";
import { usePocketCustomization } from "./usePocketCustomization";
import { SystemBadge } from "@/components/ui/SystemBadge";
import { usePreferences } from "@/components/ui/Preferences";
import type { EmulatorJSInstance } from "@/lib/emulatorjs";
import { hasSaveState } from "@/lib/engine-storage";
import { getFixture, loadFixtureBlob } from "@/lib/fixtures";
import { getGame, touchGame, updateGameSavePaths } from "@/lib/game-store";
import { extensionOf, getSystem, type SystemDefinition } from "@/lib/systems";
import type { PocketCategory } from "@/lib/pocket";

type Playable = {
  name: string;
  system: SystemDefinition;
  engineKey: string;
  blob: Blob;
  source: "fixture" | "library";
  gameId?: string;
  fixtureId?: string;
  sourceUrl?: string;
  screenshot?: string;
  author?: string;
  license?: string;
};

type LoadState =
  | { kind: "loading" }
  | { kind: "ready"; playable: Playable }
  | { kind: "empty" }
  | { kind: "error"; message: string };

export function PlayerClient() {
  const { crt, setCrt } = usePreferences();
  const [load, setLoad] = useState<LoadState>({ kind: "loading" });
  const playableForCustomization = load.kind === "ready" ? load.playable : undefined;
  const { customization, update, reset, shuffle } = usePocketCustomization(
    playableForCustomization?.system.id ?? "gb",
  );
  const [started, setStarted] = useState(false);
  const [booting, setBooting] = useState(false);
  const [status, setStatus] = useState<EmulatorStatus>("loading");
  const [detail, setDetail] = useState<string | undefined>();
  const [instance, setInstance] = useState<EmulatorJSInstance | null>(null);
  const [audioState, setAudioState] = useState<string | undefined>();
  const [paused, setPaused] = useState(false);
  const [touchControls, setTouchControls] = useState(false);
  const [gamepadCount, setGamepadCount] = useState(0);
  const [notice, setNotice] = useState<string | undefined>();
  const [controlsOpen, setControlsOpen] = useState(false);
  const [customizerCategory, setCustomizerCategory] = useState<PocketCategory>("shell");
  const [aspect, setAspect] = useState<"contain" | "stretch">("contain");
  const [screenshotBusy, setScreenshotBusy] = useState(false);

  useEffect(() => {
    const update = () => {
      const pads = navigator.getGamepads?.() ?? [];
      setGamepadCount(Array.from(pads).filter(Boolean).length);
    };
    update();
    window.addEventListener("gamepadconnected", update);
    window.addEventListener("gamepaddisconnected", update);
    return () => {
      window.removeEventListener("gamepadconnected", update);
      window.removeEventListener("gamepaddisconnected", update);
    };
  }, []);

  useEffect(() => {
    let cancelled = false;

    const run = async () => {
      const params = new URLSearchParams(window.location.search);
      const fixtureId = params.get("fixture");
      const gameId = params.get("game");
      const systemId = params.get("system");

      try {
        if (fixtureId) {
          const fixture = await getFixture(fixtureId);
          if (!fixture) throw new Error("That free game is not in the manifest.");
          const system = getSystem(fixture.system);
          if (!system) throw new Error("That free game uses an unsupported system.");
          const blob = await loadFixtureBlob(fixture);
          if (cancelled) return;
          setLoad({
            kind: "ready",
            playable: {
              name: fixture.name,
              system,
              engineKey: `${fixture.id}.${extensionOf(fixture.file)}`,
              blob,
              source: "fixture",
              fixtureId: fixture.id,
              sourceUrl: fixture.source,
              screenshot: fixture.screenshot,
              author: fixture.author,
              license: fixture.license,
            },
          });
          return;
        }

        if (gameId) {
          const game = await getGame(gameId);
          if (!game) throw new Error("That game is no longer in this browser's memory card.");
          const system = getSystem(game.system);
          if (!system) throw new Error("That game uses an unsupported system.");
          await touchGame(game.id);
          if (cancelled) return;
          setLoad({
            kind: "ready",
            playable: {
              name: game.name,
              system,
              engineKey: game.engineKey,
              blob: new Blob([game.data], { type: "application/octet-stream" }),
              source: "library",
              gameId: game.id,
            },
          });
          return;
        }

        if (systemId && !getSystem(systemId)) throw new Error("Unknown system.");
        if (!cancelled) setLoad({ kind: "empty" });
      } catch (error) {
        if (!cancelled) {
          setLoad({
            kind: "error",
            message: error instanceof Error ? error.message : "Could not load the game.",
          });
        }
      }
    };

    void run();
    return () => {
      cancelled = true;
    };
  }, []);

  const playable = load.kind === "ready" ? load.playable : undefined;
  const finishBoot = useCallback(() => setBooting(false), []);
  const openCustomizer = (category: PocketCategory) => {
    setCustomizerCategory(category);
    setControlsOpen(true);
  };

  const stop = () => {
    setStarted(false);
    setBooting(false);
    setInstance(null);
    setPaused(false);
    setAudioState(undefined);
    setStatus("loading");
    setDetail(undefined);
    setNotice(undefined);
    setControlsOpen(false);
  };

  const togglePause = () => {
    if (!instance) return;
    if (instance.paused) {
      instance.play?.();
      setPaused(false);
    } else {
      instance.pause?.();
      setPaused(true);
    }
  };

  const fullscreen = () => {
    const element = instance?.elements?.parent;
    if (element?.requestFullscreen) void element.requestFullscreen();
    else setNotice("Fullscreen is not available in this browser.");
  };

  const saveState = () => {
    const button = instance?.elements?.bottomBar?.saveState?.[0];
    if (button) {
      button.click();
      setNotice("SAVE STATE WRITTEN TO THIS BROWSER.");
    } else setNotice("THIS CORE DOES NOT EXPOSE SAVE STATES.");
  };

  const loadState = async () => {
    const button = instance?.elements?.bottomBar?.loadState?.[0];
    if (!button) {
      setNotice("THIS CORE DOES NOT EXPOSE SAVE STATES.");
      return;
    }
    const available = playable ? await hasSaveState(playable.engineKey) : false;
    if (!available) {
      setNotice("NO SAVE STATE YET. USE SAVE STATE FIRST.");
      return;
    }
    button.click();
    setNotice("SAVE STATE LOADED FROM THIS BROWSER.");
  };

  const toggleTouchControls = () => {
    const next = !touchControls;
    instance?.toggleVirtualGamepad?.(next);
    setTouchControls(next);
    setNotice(next ? "TOUCH CONTROLS ON." : "TOUCH CONTROLS OFF.");
  };

  const takeScreenshot = async () => {
    if (!instance || screenshotBusy) return;
    setScreenshotBusy(true);
    let timeout: number | undefined;
    try {
      const capture = instance.takeScreenshot("canvas", "png", 1);
      const result = await Promise.race([
        capture,
        new Promise<never>((_, reject) => {
          timeout = window.setTimeout(() => reject(new Error("Screenshot timed out.")), 10_000);
        }),
      ]);
      if (!result.blob) throw new Error("The canvas returned no image.");
      const url = URL.createObjectURL(result.blob);
      const anchor = document.createElement("a");
      const name = (playable?.name ?? "emu-screenshot").replace(/[^a-z0-9_-]+/gi, "-");
      anchor.href = url;
      anchor.download = `${name}-${new Date().toISOString().slice(0, 19).replace(/[:T]/g, "-")}.${result.format === "jpeg" ? "jpg" : "png"}`;
      anchor.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 1_000);
      setNotice("SCREENSHOT SAVED. GAME OUTPUT ONLY; NO CONSOLE CHROME.");
    } catch (error) {
      setNotice(error instanceof Error ? `SCREENSHOT FAILED: ${error.message}` : "SCREENSHOT FAILED.");
    } finally {
      if (timeout) window.clearTimeout(timeout);
      setScreenshotBusy(false);
    }
  };

  if (load.kind === "loading") {
    return (
      <main id="main-content" className="player-message">
        <div className="pixel-loader" aria-hidden="true"><i /><i /><i /><i /></div>
        <p className="pixel-font">READING MEMORY CARD</p>
      </main>
    );
  }

  if (load.kind === "error") {
    return (
      <main id="main-content" className="player-message">
        <div className="state-panel state-panel--error" role="alert">
          <SquareAlert width={24} height={24} aria-hidden="true" />
          <p className="section-index">LOAD ERROR</p>
          <h1 className="pixel-font">CARTRIDGE NOT FOUND</h1>
          <p>{load.message}</p>
          <p>Your file was not uploaded. For a multi-file PS1 game, return to the library and drop the .cue with every .bin file.</p>
          <Link href="/" className="pixel-button"><Home width={16} height={16} aria-hidden="true" /> BACK TO LIBRARY</Link>
        </div>
      </main>
    );
  }

  if (load.kind === "empty" || !playable) {
    return (
      <main id="main-content" className="player-message">
        <div className="state-panel">
          <Gamepad width={24} height={24} aria-hidden="true" />
          <p className="section-index">PLAYER / EMPTY SLOT</p>
          <h1 className="pixel-font">PLEASE INSERT CARTRIDGE</h1>
          <p>Choose a free game or a local file on the library screen.</p>
          <Link href="/" className="pixel-button"><Home width={16} height={16} aria-hidden="true" /> OPEN LIBRARY</Link>
        </div>
      </main>
    );
  }

  const { system } = playable;

  return (
    <main id="main-content" className={`player-page player-page--${system.id}`}>
      <div className="player-toolbar">
        <div className="player-toolbar__title">
          <Link href="/" className="icon-button" aria-label="Back to library"><Home width={16} height={16} aria-hidden="true" /></Link>
          <SystemBadge system={system} />
          <div><p className="section-index">{playable.source === "fixture" ? "FREE CARTRIDGE" : "LOCAL CARTRIDGE"}</p><h1>{playable.name}</h1></div>
        </div>
        {started && (
          <div className="player-toolbar__actions" aria-label="Player controls">
            <button type="button" className="pixel-button pixel-button--small pixel-button--secondary" disabled={!instance} onClick={togglePause}>{paused ? <Play width={16} height={16} aria-hidden="true" /> : <Pause width={16} height={16} aria-hidden="true" />}{paused ? "RESUME" : "PAUSE"}</button>
            <button type="button" className="pixel-button pixel-button--small pixel-button--secondary" disabled={!instance} onClick={saveState}><Save width={16} height={16} aria-hidden="true" /> SAVE</button>
            <button type="button" className="pixel-button pixel-button--small pixel-button--secondary" disabled={!instance} onClick={() => void loadState()}><Upload width={16} height={16} aria-hidden="true" /> LOAD</button>
            <button type="button" className="pixel-button pixel-button--small pixel-button--secondary" disabled={!instance} onClick={() => openCustomizer("shell")}><Keyboard width={16} height={16} aria-hidden="true" /> CUSTOMIZE</button>
            <button type="button" className="pixel-button pixel-button--small pixel-button--secondary" disabled={!instance || screenshotBusy} onClick={() => void takeScreenshot()}><Camera width={16} height={16} aria-hidden="true" /> {screenshotBusy ? "CAPTURING" : "CAPTURE"}</button>
            <button type="button" className="pixel-button pixel-button--small pixel-button--secondary" disabled={!instance} onClick={fullscreen}><AspectRatio width={16} height={16} aria-hidden="true" /> FULLSCREEN</button>
            <button type="button" className="pixel-button pixel-button--small pixel-button--secondary" onClick={stop}><Stop width={16} height={16} aria-hidden="true" /> STOP</button>
          </div>
        )}
      </div>

      {!started ? (
        <div className="insert-screen">
          <section className={`insert-screen__main insert-screen__main--${system.id}`}>
            <div className="insert-screen__label"><SystemBadge system={system} /><span>{playable.source === "fixture" ? "LICENSED HOMEBREW" : "LOCAL FILE / NEVER UPLOADED"}</span></div>
            <p className="section-index">CARTRIDGE READY / {system.core}</p>
            <h2 className="pixel-font">{playable.name}</h2>
            <p className="insert-screen__blurb">{system.blurb}</p>

            {system.heavy && (
              <div className="hardware-warning" role="note">
                <SquareAlert width={20} height={20} aria-hidden="true" />
                <div><strong>HEAVY TITLE / DESKTOP RECOMMENDED</strong><p>{system.name} needs more processing power. First load can take 60 seconds. Close other tabs; use a desktop if your phone stutters.</p></div>
              </div>
            )}

            <div className="insert-screen__start">
              <button type="button" className="pixel-button pixel-button--start" onClick={() => {
                setStarted(true);
                setBooting(true);
                setStatus("loading");
                setDetail(undefined);
              }}><Play width={20} height={20} aria-hidden="true" /> PRESS START</button>
              <button type="button" className="pixel-button pixel-button--secondary" onClick={() => openCustomizer("shell")}><Layout width={16} height={16} aria-hidden="true" /> CUSTOMIZE</button>
              <span>Audio unlocks after input. Your file stays here.</span>
            </div>

            {playable.source === "fixture" && (
              <p className="fixture-credit">{playable.license}-licensed homebrew by {playable.author}. {playable.sourceUrl && <a href={playable.sourceUrl} target="_blank" rel="noreferrer" className="text-link">SOURCE / LICENSE <ArrowRight width={16} height={16} aria-hidden="true" /></a>}</p>
            )}
          </section>

          <aside className="control-manual" aria-labelledby="controls-title">
            <div className="control-manual__heading"><Keyboard width={20} height={20} aria-hidden="true" /><h3 id="controls-title" className="pixel-font">CONTROL MANUAL</h3></div>
            <dl>
              {system.controls.map((control) => (
                <div key={`${control.key}-${control.action}`}><dt>{control.action}</dt><dd>{control.key}</dd></div>
              ))}
            </dl>
            <p>A connected gamepad works automatically. Remap keyboard controls after boot. Touch devices get an on-screen pad.</p>
          </aside>
        </div>
      ) : (
        <>
          <div className="player-experience">
            <PocketSidePanel
              customization={customization}
              update={update}
              onEditControls={() => openCustomizer("controls")}
              onOpenStudio={() => openCustomizer("shell")}
            />
            <div className="player-stack">
            <PlayerShell
              system={system}
              crt={crt}
              aspect={aspect}
              customization={customization}
              instance={instance}
              onCustomize={() => openCustomizer("shell")}
            >
              <Emulator
                system={system}
                rom={playable.blob}
                engineKey={playable.engineKey}
                title={`${playable.name} on ${system.name}`}
                onStatus={(next, message) => {
                  setStatus(next);
                  setDetail(message);
                }}
                onInstance={setInstance}
                onAudioState={setAudioState}
                onSavePath={(path) => {
                  if (playable.gameId) void updateGameSavePaths(playable.gameId, [path]);
                }}
              />
            </PlayerShell>
            {booting && <div className="boot-overlay"><BootRitual system={system} onDone={finishBoot} /></div>}
            </div>
          </div>

          {system.dualScreen && (
            <div className="ds-rotate-prompt" role="note"><Layout width={20} height={20} aria-hidden="true" /><div><strong>ROTATE FOR TWO SCREENS</strong><span>Landscape gives both DS displays room. Touch remains on the game canvas.</span></div></div>
          )}

          <div className="player-status" aria-label="Emulator status and display settings">
            <div className="player-status__readout">
              <span className={`status-light status-light--${status}`}><i aria-hidden="true" />{status === "running" ? "RUNNING" : status === "error" ? "LOAD FAILED" : "STARTING"}</span>
              <span>CORE / {system.core}</span>
              <span>AUDIO / {audioState === "running" ? "ON" : audioState === "suspended" ? "TAP TO ENABLE" : "WAITING"}</span>
              <span>PAD / {gamepadCount > 0 ? `${gamepadCount} CONNECTED` : "NONE"}</span>
              {playable.source === "library" && <span>MEMORY / LOCAL</span>}
            </div>
            <div className="player-status__settings">
              <button type="button" className="pixel-button pixel-button--small pixel-button--secondary" aria-pressed={touchControls} disabled={!instance} onClick={toggleTouchControls}><Gamepad width={16} height={16} aria-hidden="true" /> TOUCH {touchControls ? "ON" : "OFF"}</button>
              <button type="button" className="pixel-button pixel-button--small pixel-button--secondary" aria-pressed={crt} onClick={() => setCrt(!crt)}><Monitor width={16} height={16} aria-hidden="true" /> CRT {crt ? "ON" : "OFF"}</button>
              <label className="select-field"><span>ASPECT</span><select value={aspect} onChange={(event) => setAspect(event.target.value as "contain" | "stretch")}><option value="contain">ORIGINAL</option><option value="stretch">STRETCH</option></select></label>
            </div>
            {system.dualScreen && <DsLayoutSwitcher instance={instance} />}
          </div>

          <div className="player-notice" aria-live="polite">{(notice || detail) && <p>{notice ?? detail}</p>}</div>

          {status === "error" && (
            <div className="state-message state-message--error" role="alert">
              <SquareAlert width={20} height={20} aria-hidden="true" />
              <div><strong>THE CORE COULD NOT START THIS FILE</strong><p>Confirm that the file matches {system.name}. For discs, include the .cue and every track. For PSP, use a cross-origin-isolated browser window.</p><p>Heavy cores can take longer on phones. Your file was not uploaded.</p><button type="button" className="pixel-button pixel-button--small" onClick={stop}>RETURN TO START</button></div>
            </div>
          )}
        </>
      )}

      <PocketCustomizer
        instance={instance}
        system={system}
        open={controlsOpen}
        onClose={() => setControlsOpen(false)}
        customization={customization}
        update={update}
        reset={reset}
        shuffle={shuffle}
        previewImage={playable.screenshot}
        initialCategory={customizerCategory}
      />
    </main>
  );
}
