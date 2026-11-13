import type {
  EmulatorJSController,
  EmulatorJSInstance,
} from "./emulatorjs";
import type { ControlScheme } from "./systems";

export type ControlMapping = Readonly<{
  id: number;
  label: string;
}>;

const NES_CONTROLS: readonly ControlMapping[] = [
  { id: 8, label: "A" },
  { id: 0, label: "B" },
  { id: 2, label: "Select" },
  { id: 3, label: "Start" },
  { id: 4, label: "Up" },
  { id: 5, label: "Down" },
  { id: 6, label: "Left" },
  { id: 7, label: "Right" },
  // The currently supported NES core is FCEUmm, which exposes both actions.
  { id: 10, label: "Swap Disks" },
  { id: 11, label: "Eject/Insert Disk" },
];

const GB_CONTROLS: readonly ControlMapping[] = NES_CONTROLS.slice(0, 8);

const SNES_CONTROLS: readonly ControlMapping[] = [
  { id: 8, label: "A" },
  { id: 0, label: "B" },
  { id: 9, label: "X" },
  { id: 1, label: "Y" },
  { id: 2, label: "Select" },
  { id: 3, label: "Start" },
  { id: 4, label: "Up" },
  { id: 5, label: "Down" },
  { id: 6, label: "Left" },
  { id: 7, label: "Right" },
  { id: 10, label: "L" },
  { id: 11, label: "R" },
];

const GBA_CONTROLS: readonly ControlMapping[] = [
  { id: 8, label: "A" },
  { id: 0, label: "B" },
  { id: 10, label: "L" },
  { id: 11, label: "R" },
  { id: 2, label: "Select" },
  { id: 3, label: "Start" },
  { id: 4, label: "Up" },
  { id: 5, label: "Down" },
  { id: 6, label: "Left" },
  { id: 7, label: "Right" },
];

const N64_CONTROLS: readonly ControlMapping[] = [
  { id: 0, label: "A" },
  { id: 1, label: "B" },
  { id: 3, label: "Start" },
  { id: 4, label: "D-pad Up" },
  { id: 5, label: "D-pad Down" },
  { id: 6, label: "D-pad Left" },
  { id: 7, label: "D-pad Right" },
  { id: 10, label: "L" },
  { id: 11, label: "R" },
  { id: 12, label: "Z" },
  { id: 19, label: "Stick Up" },
  { id: 18, label: "Stick Down" },
  { id: 17, label: "Stick Left" },
  { id: 16, label: "Stick Right" },
  { id: 23, label: "C-pad Up" },
  { id: 22, label: "C-pad Down" },
  { id: 21, label: "C-pad Left" },
  { id: 20, label: "C-pad Right" },
];

const NDS_CONTROLS: readonly ControlMapping[] = [
  ...SNES_CONTROLS,
  { id: 14, label: "Microphone" },
];

const PSP_CONTROLS: readonly ControlMapping[] = [
  { id: 9, label: "Triangle" },
  { id: 1, label: "Square" },
  { id: 0, label: "Cross" },
  { id: 8, label: "Circle" },
  { id: 2, label: "Select" },
  { id: 3, label: "Start" },
  { id: 4, label: "Up" },
  { id: 5, label: "Down" },
  { id: 6, label: "Left" },
  { id: 7, label: "Right" },
  { id: 10, label: "L" },
  { id: 11, label: "R" },
  { id: 19, label: "Stick Up" },
  { id: 18, label: "Stick Down" },
  { id: 17, label: "Stick Left" },
  { id: 16, label: "Stick Right" },
];

// PSX and arcade use EmulatorJS's generic branch in createControlSettingMenu.
const GENERIC_CONTROLS: readonly ControlMapping[] = [
  { id: 0, label: "B" },
  { id: 1, label: "Y" },
  { id: 2, label: "Select" },
  { id: 3, label: "Start" },
  { id: 4, label: "Up" },
  { id: 5, label: "Down" },
  { id: 6, label: "Left" },
  { id: 7, label: "Right" },
  { id: 8, label: "A" },
  { id: 9, label: "X" },
  { id: 10, label: "L" },
  { id: 11, label: "R" },
  { id: 12, label: "L2" },
  { id: 13, label: "R2" },
  { id: 14, label: "L3" },
  { id: 15, label: "R3" },
  { id: 19, label: "L Stick Up" },
  { id: 18, label: "L Stick Down" },
  { id: 17, label: "L Stick Left" },
  { id: 16, label: "L Stick Right" },
  { id: 23, label: "R Stick Up" },
  { id: 22, label: "R Stick Down" },
  { id: 21, label: "R Stick Left" },
  { id: 20, label: "R Stick Right" },
];

const ARCADE_CONTROLS: readonly ControlMapping[] = GENERIC_CONTROLS.map(
  (mapping) =>
    mapping.id === 2 ? { ...mapping, label: "Insert Coin" } : mapping,
);

/**
 * Gameplay buttons exposed by EmulatorJS 4.2.3's createControlSettingMenu.
 * Global save-state/fast-forward hotkeys are intentionally not gameplay controls.
 */
export const GAMEPLAY_CONTROLS: Readonly<
  Record<ControlScheme, readonly ControlMapping[]>
> = {
  nes: NES_CONTROLS,
  snes: SNES_CONTROLS,
  gb: GB_CONTROLS,
  gba: GBA_CONTROLS,
  n64: N64_CONTROLS,
  nds: NDS_CONTROLS,
  psx: GENERIC_CONTROLS,
  psp: PSP_CONTROLS,
  arcade: ARCADE_CONTROLS,
};

export function getGameplayControls(
  scheme: ControlScheme,
): readonly ControlMapping[] {
  return GAMEPLAY_CONTROLS[scheme];
}

const KEY_NAMES: Readonly<Record<number, string>> = {
  8: "Backspace",
  9: "Tab",
  13: "Enter",
  16: "Shift",
  17: "Control",
  18: "Alt",
  19: "Pause/Break",
  20: "Caps Lock",
  27: "Escape",
  32: "Space",
  33: "Page Up",
  34: "Page Down",
  35: "End",
  36: "Home",
  37: "Left Arrow",
  38: "Up Arrow",
  39: "Right Arrow",
  40: "Down Arrow",
  45: "Insert",
  46: "Delete",
  91: "Left Meta",
  92: "Right Meta",
  93: "Context Menu",
  106: "Numpad Multiply",
  107: "Numpad Add",
  109: "Numpad Subtract",
  110: "Numpad Decimal",
  111: "Numpad Divide",
  144: "Num Lock",
  145: "Scroll Lock",
  186: "Semicolon",
  187: "Equals",
  188: "Comma",
  189: "Minus",
  190: "Period",
  191: "Slash",
  192: "Backtick",
  219: "Left Bracket",
  220: "Backslash",
  221: "Right Bracket",
  222: "Quote",
};

const LEGACY_KEY_NAMES: Readonly<Record<string, string>> = {
  ctrl: "Control",
  "left window key": "Left Meta",
  "right window key": "Right Meta",
  "select key": "Context Menu",
  multiply: "Numpad Multiply",
  add: "Numpad Add",
  subtract: "Numpad Subtract",
  "decimal point": "Numpad Decimal",
  divide: "Numpad Divide",
  "semi-colon": "Semicolon",
  "equal sign": "Equals",
  dash: "Minus",
  period: "Period",
  "forward slash": "Slash",
  "grave accent": "Backtick",
  "open bracket": "Left Bracket",
  "back slash": "Backslash",
  "close braket": "Right Bracket",
  "single quote": "Quote",
};

function titleCase(value: string): string {
  return value.replace(/(^|\s)([a-z])/g, (_, prefix: string, letter: string) =>
    `${prefix}${letter.toUpperCase()}`,
  );
}

/** Converts EmulatorJS's numeric or legacy string key values to readable labels. */
export function formatKeyName(value: number | string | undefined): string {
  if (value === undefined || value === 0 || value === "") return "Unassigned";

  if (typeof value === "number") {
    if (value >= 48 && value <= 57) return String(value - 48);
    if (value >= 65 && value <= 90) return String.fromCharCode(value);
    if (value >= 96 && value <= 105) return `Numpad ${value - 96}`;
    if (value >= 112 && value <= 135) return `F${value - 111}`;
    return KEY_NAMES[value] ?? `Keycode ${value}`;
  }

  const normalized = value.trim().toLowerCase();
  if (!normalized) return "Unassigned";
  const legacyName = LEGACY_KEY_NAMES[normalized];
  if (legacyName) return legacyName;
  if (/^[a-z]$/.test(normalized) || /^f\d+$/.test(normalized)) {
    return normalized.toUpperCase();
  }
  return titleCase(normalized);
}

/** Updates only the keyboard value, retaining the gamepad binding in value2. */
export function remapPlayerOneControl(
  instance: EmulatorJSInstance | null,
  buttonId: number,
  keyCode: number,
): boolean {
  const controller = instance?.controls?.[0];
  if (!instance || !controller) return false;

  controller[buttonId] = {
    ...controller[buttonId],
    value: keyCode,
  };
  instance.checkGamepadInputs?.();
  instance.saveSettings?.();
  return true;
}

function cloneController(controller: EmulatorJSController): EmulatorJSController {
  const clone: EmulatorJSController = {};
  for (const [buttonId, binding] of Object.entries(controller)) {
    clone[Number(buttonId)] = { ...binding };
  }
  return clone;
}

/** Restores player 1 without changing the defaults or any other player. */
export function resetPlayerOneControls(
  instance: EmulatorJSInstance | null,
): boolean {
  const defaults = instance?.defaultControllers?.[0];
  if (!instance?.controls || !defaults) return false;

  instance.controls[0] = cloneController(defaults);
  instance.setupKeys?.();
  instance.checkGamepadInputs?.();
  instance.saveSettings?.();
  return true;
}
