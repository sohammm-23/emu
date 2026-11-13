"use client";

import { useEffect } from "react";
import { Power } from "pixelarticons/react";
import { usePreferences } from "@/components/ui/Preferences";
import type { SystemDefinition } from "@/lib/systems";

type BootRitualProps = {
  system: SystemDefinition;
  onDone: () => void;
};

export function BootRitual({ system, onDone }: BootRitualProps) {
  const { playBootJingle } = usePreferences();

  useEffect(() => {
    playBootJingle();
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timer = window.setTimeout(onDone, reduced ? 0 : 1100);
    return () => window.clearTimeout(timer);
  }, [onDone, playBootJingle]);

  return (
    <div className={`boot-ritual boot-ritual--${system.controlScheme}`} role="status" aria-live="polite">
      <Power width={24} height={24} aria-hidden="true" />
      <p className="pixel-font">EMU / {system.shortName}</p>
      <span>NOW LOADING</span>
      <div className="boot-ritual__meter" aria-hidden="true"><i /><i /><i /><i /><i /><i /><i /><i /></div>
      <button type="button" className="pixel-button pixel-button--secondary" onClick={onDone}>
        SKIP BOOT
      </button>
    </div>
  );
}
