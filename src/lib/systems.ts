/**
 * Single source of truth for every console the site supports.
 *
 * `engineSystem` is what EmulatorJS receives as `config.system`; `core` is the
 * concrete wasm core we vendored under `public/emulatorjs/cores/`. They differ
 * for a few systems (e.g. PS1 needs the explicit `mednafen_psx_hw` core because
 * EmulatorJS would otherwise pick `pcsx_rearmed`, which we do not ship).
 */

import { listZipEntries } from "./zip";

export type SystemId =
  | "nes"
  | "fds"
  | "snes"
  | "gb"
  | "gbc"
  | "gba"
  | "n64"
  | "nds"
  | "psx"
  | "psp"
  | "arcade"
  | "doom";

export type ControlScheme =
  | "nes"
  | "snes"
  | "gb"
  | "gba"
  | "n64"
  | "nds"
  | "psx"
  | "psp"
  | "arcade";

export type ControlHint = {
  key: string;
  action: string;
};

export type SystemDefinition = {
  id: SystemId;
  /** Human name, e.g. "Game Boy Advance". */
  name: string;
  /** Short badge, e.g. "GBA". */
  shortName: string;
  manufacturer: "Nintendo" | "Sony" | "Arcade" | "PC";
  /** Value passed to EmulatorJS as `config.system`. */
  engineSystem: string;
  /** Concrete EmulatorJS core name. */
  core: string;
  extensions: readonly string[];
  controlScheme: ControlScheme;
  /** Show a "heavier core" notice (N64 / PSP). */
  heavy?: boolean;
  /** Two screens, one touch surface (DS). */
  dualScreen?: boolean;
  /** May need multiple files (cue + bin / m3u). */
  multiDisc?: boolean;
  /** Requires SharedArrayBuffer / COOP+COEP (PSP). */
  threads?: boolean;
  /** Per-system EmulatorJS defaults. */
  defaultOptions?: Record<string, string>;
  controls: readonly ControlHint[];
  blurb: string;
};

const STANDARD_CONTROLS: readonly ControlHint[] = [
  { key: "Arrows", action: "D-pad" },
  { key: "Z", action: "A" },
  { key: "X", action: "B" },
  { key: "Enter", action: "Start" },
  { key: "V", action: "Select" },
];

export const SYSTEMS: Record<SystemId, SystemDefinition> = {
  nes: {
    id: "nes",
    name: "Nintendo Entertainment System",
    shortName: "NES",
    manufacturer: "Nintendo",
    engineSystem: "nes",
    core: "fceumm",
    extensions: ["nes", "unf", "unif"],
    controlScheme: "nes",
    controls: STANDARD_CONTROLS,
    blurb: "8-bit Nintendo. Fast to boot, tiny saves.",
  },
  fds: {
    id: "fds",
    name: "Famicom Disk System",
    shortName: "FDS",
    manufacturer: "Nintendo",
    engineSystem: "nes",
    core: "fceumm",
    extensions: ["fds"],
    controlScheme: "nes",
    controls: STANDARD_CONTROLS,
    blurb: "Disk-based Famicom games, handled by the NES core.",
  },
  snes: {
    id: "snes",
    name: "Super Nintendo",
    shortName: "SNES",
    manufacturer: "Nintendo",
    engineSystem: "snes",
    core: "snes9x",
    extensions: ["smc", "sfc", "fig", "swc", "bsx", "gd3", "gd7"],
    controlScheme: "snes",
    controls: [
      { key: "Arrows", action: "D-pad" },
      { key: "Z", action: "A" },
      { key: "X", action: "B" },
      { key: "A", action: "X" },
      { key: "S", action: "Y" },
      { key: "Q / E", action: "L / R" },
      { key: "Enter", action: "Start" },
      { key: "V", action: "Select" },
    ],
    blurb: "16-bit Nintendo. Mario Kart and Pokémon-era classics.",
  },
  gb: {
    id: "gb",
    name: "Game Boy",
    shortName: "GB",
    manufacturer: "Nintendo",
    engineSystem: "gb",
    core: "gambatte",
    extensions: ["gb"],
    controlScheme: "gb",
    controls: STANDARD_CONTROLS,
    blurb: "The original handheld. Four shades of green, no waiting.",
  },
  gbc: {
    id: "gbc",
    name: "Game Boy Color",
    shortName: "GBC",
    manufacturer: "Nintendo",
    engineSystem: "gb",
    core: "gambatte",
    extensions: ["gbc"],
    controlScheme: "gb",
    controls: STANDARD_CONTROLS,
    blurb: "Color handheld games. Same core, same controls.",
  },
  gba: {
    id: "gba",
    name: "Game Boy Advance",
    shortName: "GBA",
    manufacturer: "Nintendo",
    engineSystem: "gba",
    core: "mgba",
    extensions: ["gba"],
    controlScheme: "gba",
    controls: [
      { key: "Arrows", action: "D-pad" },
      { key: "Z", action: "A" },
      { key: "X", action: "B" },
      { key: "Q / E", action: "L / R" },
      { key: "Enter", action: "Start" },
      { key: "V", action: "Select" },
    ],
    blurb: "32-bit handheld. Mario Kart Super Circuit territory.",
  },
  n64: {
    id: "n64",
    name: "Nintendo 64",
    shortName: "N64",
    manufacturer: "Nintendo",
    engineSystem: "n64",
    core: "mupen64plus_next",
    extensions: ["n64", "z64", "v64"],
    controlScheme: "n64",
    heavy: true,
    controls: [
      { key: "Arrows", action: "D-pad" },
      { key: "H / F / G / T", action: "Stick" },
      { key: "Z", action: "A" },
      { key: "X", action: "B" },
      { key: "Q / E", action: "L / R" },
      { key: "Enter", action: "Start" },
      { key: "I / J / K / L", action: "C buttons" },
    ],
    blurb: "Heavy core. Expect a slower first load on mid-tier devices.",
  },
  nds: {
    id: "nds",
    name: "Nintendo DS",
    shortName: "NDS",
    manufacturer: "Nintendo",
    engineSystem: "nds",
    core: "melonds",
    extensions: ["nds"],
    controlScheme: "nds",
    dualScreen: true,
    controls: [
      { key: "Arrows", action: "D-pad" },
      { key: "Z", action: "A" },
      { key: "X", action: "B" },
      { key: "A", action: "X" },
      { key: "S", action: "Y" },
      { key: "Q / E", action: "L / R" },
      { key: "Enter", action: "Start" },
      { key: "V", action: "Select" },
      { key: "Pointer", action: "Bottom-screen touch" },
    ],
    blurb: "Dual screen + touch. Layout is switchable after boot.",
  },
  psx: {
    id: "psx",
    name: "PlayStation",
    shortName: "PS1",
    manufacturer: "Sony",
    engineSystem: "mednafen_psx_hw",
    core: "mednafen_psx_hw",
    extensions: ["cue", "bin", "iso", "chd", "m3u", "pbp", "elf"],
    controlScheme: "psx",
    multiDisc: true,
    controls: [
      { key: "Arrows", action: "D-pad" },
      { key: "Z", action: "Cross" },
      { key: "X", action: "Circle" },
      { key: "A", action: "Square" },
      { key: "S", action: "Triangle" },
      { key: "Q / E", action: "L1 / R1" },
      { key: "Enter", action: "Start" },
      { key: "V", action: "Select" },
    ],
    blurb: "Disc-based. Drop a .cue + .bin together, or a .zip/.chd.",
  },
  psp: {
    id: "psp",
    name: "PlayStation Portable",
    shortName: "PSP",
    manufacturer: "Sony",
    engineSystem: "ppsspp",
    core: "ppsspp",
    extensions: ["iso", "cso", "pbp"],
    controlScheme: "psp",
    heavy: true,
    threads: true,
    controls: [
      { key: "Arrows", action: "D-pad" },
      { key: "Z", action: "Cross" },
      { key: "X", action: "Circle" },
      { key: "A", action: "Square" },
      { key: "S", action: "Triangle" },
      { key: "Q / E", action: "L / R" },
      { key: "Enter", action: "Start" },
      { key: "V", action: "Select" },
    ],
    blurb: "Heaviest core. Needs threads; expect a slower device notice.",
  },
  arcade: {
    id: "arcade",
    name: "Arcade",
    shortName: "ARC",
    manufacturer: "Arcade",
    engineSystem: "arcade",
    core: "fbneo",
    extensions: ["zip", "7z"],
    controlScheme: "arcade",
    controls: [
      { key: "Arrows", action: "Joystick" },
      { key: "Z / X", action: "Buttons 1 / 2" },
      { key: "A / S", action: "Buttons 3 / 4" },
      { key: "Enter", action: "Start" },
      { key: "V", action: "Coin / Select" },
    ],
    blurb: "FBNeo sets. Drop the original zip, not an extracted folder.",
  },
  doom: {
    id: "doom",
    name: "DOOM Engine",
    shortName: "DOOM",
    manufacturer: "PC",
    engineSystem: "prboom",
    core: "prboom",
    extensions: ["wad", "iwad", "pwad", "zip"],
    controlScheme: "nes",
    controls: [
      { key: "Arrows", action: "Move / turn" },
      { key: "Z", action: "Fire" },
      { key: "X", action: "Use / strafe" },
      { key: "Enter", action: "Menu" },
      { key: "V", action: "Automap" },
    ],
    blurb: "DOOM-engine FPS. Freedoom is included; drop your own WAD to play more.",
  },
};

export const SYSTEM_LIST: readonly SystemDefinition[] = Object.values(SYSTEMS);

export function getSystem(id: string | null | undefined): SystemDefinition | undefined {
  if (!id) return undefined;
  return (SYSTEMS as Record<string, SystemDefinition>)[id];
}

export function isSystemId(id: string): id is SystemId {
  return Object.prototype.hasOwnProperty.call(SYSTEMS, id);
}

const EXTENSION_MAP: Record<string, readonly SystemId[]> = {
  nes: ["nes"],
  fds: ["fds"],
  unf: ["nes"],
  unif: ["nes"],
  smc: ["snes"],
  sfc: ["snes"],
  fig: ["snes"],
  swc: ["snes"],
  bsx: ["snes"],
  gd3: ["snes"],
  gd7: ["snes"],
  gb: ["gb"],
  gbc: ["gbc"],
  gba: ["gba"],
  n64: ["n64"],
  z64: ["n64"],
  v64: ["n64"],
  nds: ["nds"],
  cue: ["psx"],
  bin: ["psx"],
  chd: ["psx", "psp"],
  iso: ["psx", "psp"],
  m3u: ["psx"],
  pbp: ["psx", "psp"],
  elf: ["psx"],
  cso: ["psp"],
  wad: ["doom"],
  iwad: ["doom"],
  pwad: ["doom"],
  zip: ["arcade"],
  "7z": ["arcade"],
};

export function extensionOf(fileName: string): string {
  const clean = fileName.split(/[?#]/)[0] ?? fileName;
  const dot = clean.lastIndexOf(".");
  return dot === -1 ? "" : clean.slice(dot + 1).toLowerCase();
}

export function baseNameOf(fileName: string): string {
  const clean = fileName.split(/[?#]/)[0] ?? fileName;
  const slash = Math.max(clean.lastIndexOf("/"), clean.lastIndexOf("\\"));
  const leaf = slash === -1 ? clean : clean.slice(slash + 1);
  const dot = leaf.lastIndexOf(".");
  return dot === -1 ? leaf : leaf.slice(0, dot);
}

/** Candidate systems for an extension, without inspecting file contents. */
export function systemsForExtension(extension: string): readonly SystemId[] {
  return EXTENSION_MAP[extension.toLowerCase()] ?? [];
}

export type DetectionResult =
  | { kind: "detected"; system: SystemId }
  | { kind: "ambiguous"; systems: SystemId[] }
  | { kind: "unknown" };

/**
 * Synchronous detection from the file name. `.zip` is reported as arcade here;
 * the drop flow calls `detectSystemFromFile` to look inside first.
 */
export function detectSystemFromName(fileName: string): DetectionResult {
  const systems = systemsForExtension(extensionOf(fileName));
  if (systems.length === 0) return { kind: "unknown" };
  if (systems.length === 1) return { kind: "detected", system: systems[0] };
  return { kind: "ambiguous", systems: [...systems] };
}

function systemsInsideArchive(names: readonly string[]): SystemId[] {
  const found = new Set<SystemId>();
  let hasCue = false;
  let hasIso = false;
  let hasDiscImage = false;

  for (const name of names) {
    const extension = extensionOf(name);
    if (extension === "cue" || extension === "m3u") {
      hasCue = true;
      continue;
    }
    if (extension === "iso") {
      hasIso = true;
      continue;
    }
    if (extension === "chd" || extension === "pbp") {
      hasDiscImage = true;
      continue;
    }
    // `.bin` is both a PS1 payload and a common arcade file. Only treat it as
    // PS1 when a cue/m3u is present; otherwise it is almost certainly arcade.
    if (extension === "bin") continue;
    if (extension === "gba") found.add("gba");
    else if (extension === "gb") found.add("gb");
    else if (extension === "gbc") found.add("gbc");
    else if (extension === "nes" || extension === "fds" || extension === "unf" || extension === "unif") found.add("nes");
    else if (["smc", "sfc", "fig", "swc", "bsx", "gd3", "gd7"].includes(extension)) found.add("snes");
    else if (["n64", "z64", "v64"].includes(extension)) found.add("n64");
    else if (extension === "nds") found.add("nds");
    else if (extension === "cso") found.add("psp");
    else if (["wad", "iwad", "pwad"].includes(extension)) found.add("doom");
  }

  if (hasCue) return ["psx"];
  if (hasIso || hasDiscImage) {
    found.add("psx");
    found.add("psp");
  }
  if (found.size === 0) return ["arcade"];
  return [...found];
}

/**
 * Content-aware detection for the drop flow. Zips are inspected via their
 * central directory; everything else falls back to the extension map.
 */
export async function detectSystemFromFile(file: File): Promise<DetectionResult> {
  const extension = extensionOf(file.name);
  const byName = detectSystemFromName(file.name);

  if (extension === "zip") {
    try {
      const bytes = new Uint8Array(await file.arrayBuffer());
      const names = listZipEntries(bytes);
      if (names && names.length > 0) {
        const systems = systemsInsideArchive(names);
        if (systems.length === 1) return { kind: "detected", system: systems[0] };
        return { kind: "ambiguous", systems };
      }
    } catch {
      // Fall through to the name-based result.
    }
  }

  return byName;
}

export function systemAccepts(system: SystemDefinition, fileName: string): boolean {
  return system.extensions.includes(extensionOf(fileName));
}

/** Human-friendly list of extensions for a system's file input. */
export function acceptAttribute(system: SystemDefinition): string {
  return system.extensions.map((extension) => `.${extension}`).join(",");
}
