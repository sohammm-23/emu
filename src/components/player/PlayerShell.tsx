"use client";

import type { ReactNode } from "react";
import { Layout } from "pixelarticons/react";
import type { EmulatorJSInstance } from "@/lib/emulatorjs";
import {
  getPocketStyle,
  type PocketCategory,
  type PocketCustomization,
} from "@/lib/pocket";
import type { SystemDefinition } from "@/lib/systems";
import { PocketControls } from "./PocketControls";

type PlayerShellProps = {
  system: SystemDefinition;
  crt: boolean;
  aspect: "contain" | "stretch";
  children: ReactNode;
  customization: PocketCustomization;
  instance?: EmulatorJSInstance | null;
  onCustomize?: () => void;
  preview?: boolean;
  onPartSelect?: (category: PocketCategory) => void;
  onInput?: (buttonId: number, value: 0 | 1) => void;
};

export function PlayerShell({
  system,
  crt,
  aspect,
  children,
  customization,
  instance,
  onCustomize,
  preview = false,
  onPartSelect,
  onInput,
}: PlayerShellProps) {
  return (
    <section
      className={`pocket-shell console-shell--${system.id}${preview ? " pocket-shell--preview" : ""}`}
      data-system={system.id}
      data-decal={customization.decal}
      style={getPocketStyle(customization)}
      aria-label={`EMU Pocket, ${system.name}`}
    >
      <div className="pocket-shell__top">
        {preview ? (
          <button type="button" className="pocket-wordmark" onClick={() => onPartSelect?.("shell")}>
            EMU <span>POCKET</span>
          </button>
        ) : (
          <span className="pocket-wordmark">EMU <span>POCKET</span></span>
        )}
        <span className="pocket-power"><i aria-hidden="true" /> POWER</span>
      </div>

      <div className="pocket-bezel">
        <div
          className={`pocket-screen console-screen${crt ? " crt-on" : ""}`}
          data-aspect={aspect}
          data-screen-filter={customization.screenFilter}
        >
          {children}
          {crt && <div className="console-screen__crt" aria-hidden="true" />}
          {preview && (
            <button type="button" className="pocket-screen__picker" onClick={() => onPartSelect?.("screen")}>
              SCREEN
            </button>
          )}
        </div>
      </div>

      {system.dualScreen && <div className="pocket-hinge" aria-hidden="true"><span /><span /><span /></div>}

      <PocketControls
        system={system}
        customization={customization}
        instance={instance}
        preview={preview}
        onPartSelect={onPartSelect}
        onInput={onInput}
      />

      <div className="pocket-shell__bottom">
        <span className="pocket-speaker" aria-hidden="true">
          {Array.from({ length: 8 }, (_, index) => <i key={index} />)}
        </span>
        {preview ? (
          <button type="button" className="pocket-customize" onClick={() => onPartSelect?.("shell")}>
            SHELL
          </button>
        ) : onCustomize ? (
          <button type="button" className="pocket-customize" aria-label="Customize handheld" title="Customize handheld" onClick={onCustomize}>
            <Layout width={16} height={16} aria-hidden="true" />
            <span>CUSTOMIZE</span>
          </button>
        ) : <span />}
      </div>
    </section>
  );
}
