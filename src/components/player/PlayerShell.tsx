import type { ReactNode } from "react";
import type { SystemDefinition } from "@/lib/systems";

type PlayerShellProps = {
  system: SystemDefinition;
  crt: boolean;
  aspect: "contain" | "stretch";
  children: ReactNode;
  compact?: boolean;
};

export function PlayerShell({ system, crt, aspect, children, compact = false }: PlayerShellProps) {
  const isDmgshell = system.id === "gb" || system.id === "gbc" || system.id === "gba";

  return (
    <section
      className={`console-shell console-shell--${system.id}${compact ? " console-shell--compact" : ""}`}
      data-system={system.id}
      aria-label={`${system.name} console frame`}
    >
      <div className="console-shell__header">
        <span className="pixel-font">EMU / {system.shortName}</span>
        <span className="console-shell__power"><i aria-hidden="true" /> POWER</span>
      </div>
      <div className="console-shell__slot" aria-hidden="true">
        {system.id === "psx" ? "DISC DRIVE / LOCAL IMAGE" : system.id === "psp" ? "UMD / LOCAL IMAGE" : "CARTRIDGE SLOT"}
      </div>
      <div className={`console-screen${crt ? " crt-on" : ""}`} data-aspect={aspect}>
        {children}
        {crt && <div className="console-screen__crt" aria-hidden="true" />}
      </div>
      {system.dualScreen && <div className="console-shell__hinge" aria-hidden="true"><span /><span /><span /></div>}
      <div className="console-shell__controls" aria-hidden="true">
        {isDmgshell ? (
          <>
            <span className="dpad-motif"><i /><b /></span>
            <span className="shell-wordmark pixel-font">DOT MATRIX / LOCAL</span>
            <span className="button-motif"><i>A</i><i>B</i></span>
          </>
        ) : system.id === "psx" ? (
          <>
            <span className="memory-slots pixel-font">MEMORY CARD 1&nbsp;&nbsp; / &nbsp;&nbsp;MEMORY CARD 2</span>
            <span className="shell-wordmark pixel-font">LOCAL STATION</span>
          </>
        ) : system.dualScreen ? (
          <>
            <span className="shell-wordmark pixel-font">DUAL SCREEN / TOUCH</span>
            <span className="button-motif"><i>X</i><i>A</i><i>B</i><i>Y</i></span>
          </>
        ) : (
          <>
            <span className="shell-wordmark pixel-font">{system.shortName} / INPUT 01</span>
            <span className="button-motif"><i>A</i><i>B</i></span>
          </>
        )}
      </div>
    </section>
  );
}
