import type { CSSProperties } from "react";
import { getGameplayControls, type ControlMapping } from "./controls";
import type { SystemDefinition } from "./systems";

export type PocketSkinId = "dmg" | "arctic" | "midnight" | "indigo" | "custom";
export type PocketButtonSkinId = "match" | "charcoal" | "berry" | "blue";
export type PocketScreenFilter = "original" | "lcd" | "green";
export type PocketCategory = "shell" | "decal" | "buttons" | "shape" | "area" | "screen" | "controls";
export type PocketDecalId = "none" | "stars" | "grid" | "stripes";
export type PocketButtonShape = "round" | "squircle" | "hex";
export type PocketButtonArea = "compact" | "standard" | "wide";

export type PocketCustomization = {
  skin: PocketSkinId;
  customColor: string;
  buttonSkin: PocketButtonSkinId;
  screenFilter: PocketScreenFilter;
  decal: PocketDecalId;
  buttonShape: PocketButtonShape;
  buttonArea: PocketButtonArea;
};

type PocketSkin = {
  readonly id: PocketSkinId;
  readonly name: string;
  readonly body: string;
  readonly edge: string;
  readonly ink: string;
};

type PocketButtonSkin = {
  readonly id: PocketButtonSkinId;
  readonly name: string;
  readonly button: string;
  readonly ink: string;
};

type NamedOption<Id extends string> = {
  readonly id: Id;
  readonly name: string;
};

const HEX_COLOR = /^#[\da-f]{6}$/i;

function isHexColor(value: unknown): value is string {
  return typeof value === "string" && HEX_COLOR.test(value);
}

function shadeHex(hex: string): string {
  const safeHex = isHexColor(hex) ? hex : "#c7c9c6";
  const channels = [1, 3, 5].map((start) =>
    Math.round(Number.parseInt(safeHex.slice(start, start + 2), 16) * 0.75),
  );
  return `#${channels.map((channel) =>
    channel.toString(16).padStart(2, "0"),
  ).join("")}`;
}

export const POCKET_SKINS: readonly PocketSkin[] = [
  { id: "dmg", name: "DMG Gray", body: "#c7c9c6", edge: "#929792", ink: "#272b2a" },
  { id: "arctic", name: "Arctic White", body: "#ecefe8", edge: "#b8beb8", ink: "#29312f" },
  { id: "midnight", name: "Midnight", body: "#272b38", edge: "#151824", ink: "#edf0e8" },
  { id: "indigo", name: "Atomic Purple", body: "#4b477d", edge: "#2d2a52", ink: "#f1eddf" },
  { id: "custom", name: "Custom", body: "#c7c9c6", edge: "#959795", ink: "#272b2a" },
];

export const POCKET_BUTTON_SKINS: readonly PocketButtonSkin[] = [
  { id: "match", name: "Match Shell", button: "", ink: "" },
  { id: "charcoal", name: "Charcoal", button: "#292c31", ink: "#f5f2e9" },
  { id: "berry", name: "Berry", button: "#a83f62", ink: "#fff4ec" },
  { id: "blue", name: "Blue", button: "#3e66a3", ink: "#f3f6ff" },
];

export const POCKET_SCREEN_FILTERS: readonly NamedOption<PocketScreenFilter>[] = [
  { id: "original", name: "Original" },
  { id: "lcd", name: "LCD" },
  { id: "green", name: "Green" },
];

export const POCKET_DECALS: readonly NamedOption<PocketDecalId>[] = [
  { id: "none", name: "None" },
  { id: "stars", name: "Stars" },
  { id: "grid", name: "Grid" },
  { id: "stripes", name: "Stripes" },
];

export const POCKET_BUTTON_SHAPES: readonly NamedOption<PocketButtonShape>[] = [
  { id: "round", name: "Round" },
  { id: "squircle", name: "Squircle" },
  { id: "hex", name: "Hex" },
];

export const POCKET_BUTTON_AREAS: readonly NamedOption<PocketButtonArea>[] = [
  { id: "compact", name: "Compact" },
  { id: "standard", name: "Standard" },
  { id: "wide", name: "Wide" },
];

export const DEFAULT_CUSTOMIZATION: PocketCustomization = {
  skin: "dmg",
  customColor: "#c7c9c6",
  buttonSkin: "match",
  screenFilter: "original",
  decal: "none",
  buttonShape: "round",
  buttonArea: "standard",
};

export function getDefaultCustomization(systemId: string): PocketCustomization {
  const normalized = systemId.toLowerCase();
  const skin: PocketSkinId = normalized === "gba"
    ? "indigo"
    : normalized === "nds"
      ? "arctic"
      : "dmg";
  return { ...DEFAULT_CUSTOMIZATION, skin };
}

const BUTTON_SHAPE_STYLES: Record<PocketButtonShape, { radius: string; clip: string }> = {
  round: { radius: "50%", clip: "none" },
  squircle: { radius: "12px", clip: "none" },
  hex: {
    radius: "0",
    clip: "polygon(25% 0%, 75% 0%, 100% 50%, 75% 100%, 25% 100%, 0% 50%)",
  },
};

const BUTTON_AREA_STYLES: Record<PocketButtonArea, { size: number; step: number }> = {
  compact: { size: 44, step: 28 },
  standard: { size: 48, step: 34 },
  wide: { size: 56, step: 40 },
};

export function getPocketStyle(
  customization: PocketCustomization,
): CSSProperties {
  const skin = POCKET_SKINS.find(({ id }) => id === customization.skin)
    ?? POCKET_SKINS[0]!;
  const buttonSkin = POCKET_BUTTON_SKINS.find(
    ({ id }) => id === customization.buttonSkin,
  ) ?? POCKET_BUTTON_SKINS[0]!;
  const body = skin.id === "custom" && isHexColor(customization.customColor)
    ? customization.customColor
    : skin.body;
  const shape = BUTTON_SHAPE_STYLES[customization.buttonShape]
    ?? BUTTON_SHAPE_STYLES.round;
  const area = BUTTON_AREA_STYLES[customization.buttonArea]
    ?? BUTTON_AREA_STYLES.standard;
  const actionSpan = area.size * 2 + area.step;

  return {
    "--pocket-body": body,
    "--pocket-edge": skin.id === "custom" ? shadeHex(body) : skin.edge,
    "--pocket-ink": skin.ink,
    "--pocket-button": buttonSkin.button || body,
    "--pocket-button-ink": buttonSkin.ink || skin.ink,
    "--pocket-button-radius": shape.radius,
    "--pocket-button-clip": shape.clip,
    "--pocket-action-size": `${area.size}px`,
    "--pocket-action-step": `${area.step}px`,
    "--pocket-actions-width": `${actionSpan}px`,
    "--pocket-actions-height": `${actionSpan}px`,
  } as CSSProperties;
}

type PocketAction = {
  id: number;
  label: "X" | "Y" | "A" | "B";
  controlLabel: string;
};
type ActionSpec = readonly [PocketAction["label"], string];

function toAction(
  controls: readonly ControlMapping[],
  [label, controlLabel]: ActionSpec,
): PocketAction {
  const control = controls.find((mapping) => mapping.label === controlLabel);
  if (!control) throw new Error(`Missing gameplay control: ${controlLabel}`);
  return { id: control.id, label, controlLabel: control.label };
}

export function getPocketActions(system: SystemDefinition): PocketAction[] {
  const controls = getGameplayControls(system.controlScheme);
  let specs: readonly ActionSpec[];

  switch (system.controlScheme) {
    case "n64":
      specs = [["X", "C-pad Up"], ["Y", "C-pad Down"], ["A", "A"], ["B", "B"]];
      break;
    case "psp":
      specs = [["X", "Square"], ["Y", "Triangle"], ["A", "Cross"], ["B", "Circle"]];
      break;
    case "snes":
    case "nds":
    case "psx":
      specs = [["X", "X"], ["Y", "Y"], ["A", "A"], ["B", "B"]];
      break;
    default:
      specs = [["A", "A"], ["B", "B"]];
  }

  return specs.map((spec) => toAction(controls, spec));
}

function hasId<Id extends string>(
  options: readonly { readonly id: Id }[],
  value: unknown,
): value is Id {
  return options.some(({ id }) => id === value);
}

export function sanitizeCustomization(
  value: unknown,
  systemId = "gb",
): PocketCustomization {
  const defaults = getDefaultCustomization(systemId);
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return defaults;
  }

  const stored = value as Record<string, unknown>;
  return {
    skin: hasId(POCKET_SKINS, stored.skin) ? stored.skin : defaults.skin,
    customColor: isHexColor(stored.customColor)
      ? stored.customColor
      : defaults.customColor,
    buttonSkin: hasId(POCKET_BUTTON_SKINS, stored.buttonSkin)
      ? stored.buttonSkin
      : defaults.buttonSkin,
    screenFilter: hasId(POCKET_SCREEN_FILTERS, stored.screenFilter)
      ? stored.screenFilter
      : defaults.screenFilter,
    decal: hasId(POCKET_DECALS, stored.decal) ? stored.decal : defaults.decal,
    buttonShape: hasId(POCKET_BUTTON_SHAPES, stored.buttonShape)
      ? stored.buttonShape
      : defaults.buttonShape,
    buttonArea: hasId(POCKET_BUTTON_AREAS, stored.buttonArea)
      ? stored.buttonArea
      : defaults.buttonArea,
  };
}
