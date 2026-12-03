"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { Home, Layout } from "pixelarticons/react";
import { PocketCustomizer } from "@/components/player/PocketCustomizer";
import { PocketSidePanel } from "@/components/player/PocketSidePanel";
import { PlayerShell } from "@/components/player/PlayerShell";
import { usePocketCustomization } from "@/components/player/usePocketCustomization";
import { usePreferences } from "@/components/ui/Preferences";
import type { PocketCategory } from "@/lib/pocket";
import { SYSTEMS } from "@/lib/systems";

type AnarchWindow = Window & {
  down?: (button: number) => void;
  up?: (button: number) => void;
};

const BUTTON_TO_ANARCH: Record<number, number | undefined> = {
  2: 4, // Select also strafes left.
  3: 6, // Start opens the menu.
  4: 0,
  5: 1,
  6: 3,
  7: 2,
  8: 5,
  0: 4,
};

export function AnarchPlayer() {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [ready, setReady] = useState(false);
  const [customizerOpen, setCustomizerOpen] = useState(false);
  const [category, setCategory] = useState<PocketCategory>("shell");
  const { crt } = usePreferences();
  const { customization, update, reset, shuffle } = usePocketCustomization("anarch");
  const system = SYSTEMS.nes;

  const openCustomizer = (next: PocketCategory) => {
    setCategory(next);
    setCustomizerOpen(true);
  };

  const prepareFrame = useCallback(() => {
    const frame = iframeRef.current;
    const document = frame?.contentDocument;
    if (!frame || !document) return;
    document.querySelector("header")?.remove();
    document.querySelector("table")?.remove();
    document.querySelector(".note")?.remove();
    document.body.style.overflow = "hidden";
    const main = document.querySelector("main");
    if (main instanceof HTMLElement) main.style.padding = "0";
    const canvas = document.querySelector("canvas");
    if (canvas) {
      canvas.style.width = "100%";
      canvas.style.height = "100%";
      canvas.style.margin = "0";
    }
    setReady(true);
  }, []);

  useEffect(() => {
    prepareFrame();
  }, [prepareFrame]);

  const onInput = (buttonId: number, value: 0 | 1) => {
    const button = BUTTON_TO_ANARCH[buttonId];
    if (!ready || button === undefined) return;
    const gameWindow = iframeRef.current?.contentWindow as AnarchWindow | null;
    if (value === 1) gameWindow?.down?.(button);
    else gameWindow?.up?.(button);
  };

  return (
    <main id="main-content" className="player-page player-page--nes">
      <div className="player-toolbar">
        <div className="player-toolbar__title">
          <Link href="/browser-games/anarch" className="icon-button" aria-label="Back to Anarch details">
            <Home width={16} height={16} aria-hidden="true" />
          </Link>
          <div><p className="section-index">BROWSER-NATIVE / CC0</p><h1>Anarch</h1></div>
        </div>
        <button type="button" className="pixel-button pixel-button--secondary" onClick={() => openCustomizer("shell")}>
          <Layout width={16} height={16} aria-hidden="true" /> CUSTOMIZE
        </button>
      </div>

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
            aspect="contain"
            customization={customization}
            onCustomize={() => openCustomizer("shell")}
            onInput={ready ? onInput : undefined}
          >
            <div className="anarch-host">
              <iframe
                ref={iframeRef}
                src="/browser-games/anarch/play.html"
                title="Anarch game canvas"
                className="anarch-frame"
                onLoad={prepareFrame}
              />
            </div>
          </PlayerShell>
        </div>
      </div>

      <div className="player-status" aria-label="Anarch status">
        <span className="status-light status-light--running"><i aria-hidden="true" />{ready ? "RUNNING" : "LOADING"}</span>
        <span>INPUT / POCKET + KEYBOARD + TOUCH</span>
        <span>MEMORY / LOCAL</span>
      </div>

      <PocketCustomizer
        instance={null}
        system={system}
        open={customizerOpen}
        onClose={() => setCustomizerOpen(false)}
        customization={customization}
        update={update}
        reset={reset}
        shuffle={shuffle}
        initialCategory={category}
      />
    </main>
  );
}
