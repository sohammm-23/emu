/**
 * The only module that knows EmulatorJS is a global script.
 *
 * We instantiate it directly instead of using the upstream loader: the config
 * is explicit, there are no `window.EJS_*` globals to clean up, and React can
 * tear the instance down deterministically.
 */

export type EmulatorJSConfig = {
  gameUrl: string;
  gameName?: string;
  system: string;
  controlScheme?: string;
  dataPath: string;
  threads?: boolean;
  startOnLoad?: boolean;
  disableDatabases?: boolean;
  disableLocalStorage?: boolean;
  color?: string;
  volume?: number;
  defaultOptions?: Record<string, string>;
  buttonOpts?: Record<string, boolean | Record<string, unknown>>;
  noAutoFocus?: boolean;
  backgroundColor?: string;
  capture?: Record<string, unknown>;
  hideSettings?: string[];
};

type EngineElement = {
  parent: HTMLElement;
  canvas?: HTMLCanvasElement;
  bottomBar?: Record<string, HTMLElement[]>;
};

export type EmulatorJSControlBinding = {
  /** Keyboard key code, or a legacy key name before `setupKeys()` runs. */
  value?: number | string;
  /** EmulatorJS gamepad button/axis label. */
  value2?: number | string;
};

export type EmulatorJSController = Record<number, EmulatorJSControlBinding>;
export type EmulatorJSControls = Record<number, EmulatorJSController>;

export type EmulatorJSInstance = {
  on(event: string, callback: (...args: unknown[]) => void): void;
  callEvent(event: string, data?: unknown): number;
  pause?: (dontUpdate?: boolean) => void;
  play?: (dontUpdate?: boolean) => void;
  setVolume?: (volume: number) => void;
  changeSettingOption?: (title: string, value: string, startup?: boolean) => void;
  getSettingValue?: (id: string) => string;
  toggleVirtualGamepad?: (show: boolean) => void;
  controls?: EmulatorJSControls;
  defaultControllers?: EmulatorJSControls;
  setupKeys?: () => void;
  checkGamepadInputs?: () => void;
  saveSettings?: () => void;
  takeScreenshot(
    source?: string,
    format?: string,
    upscale?: number,
  ): Promise<{ blob: Blob | null; format: string }>;
  gameManager?: {
    getSaveFile?: (save?: boolean) => Uint8Array | null;
    saveSaveFiles?: () => void;
    loadState?: (state: Uint8Array) => void;
    getState?: () => Uint8Array;
    getCoreOptions?: () => string;
    getSaveFilePath?: () => string;
    loadSaveFiles?: () => void;
    supportsStates?: () => boolean;
    simulateInput?: (player: number, index: number, value: number) => void;
  };
  elements?: EngineElement;
  canvas?: HTMLCanvasElement;
  Module?: {
    AL?: {
      currentCtx?: {
        audioCtx?: AudioContext;
        sources?: Array<{ gain?: { gain?: { value: number } } }>;
      };
    };
  };
  started?: boolean;
  paused?: boolean;
  failedToStart?: boolean;
  volume?: number;
  muted?: boolean;
};

type EmulatorJSConstructor = new (
  element: string,
  config: EmulatorJSConfig,
) => EmulatorJSInstance;

declare global {
  interface Window {
    EmulatorJS?: EmulatorJSConstructor;
  }
}

const SCRIPT_PATH = "/emulatorjs/emulator.min.js";
const CSS_PATH = "/emulatorjs/emulator.min.css";

let scriptPromise: Promise<void> | null = null;

export function loadEmulatorJS(): Promise<void> {
  if (typeof window === "undefined") {
    return Promise.reject(new Error("EmulatorJS can only load in the browser."));
  }
  if (window.EmulatorJS) return Promise.resolve();
  if (scriptPromise) return scriptPromise;

  scriptPromise = new Promise<void>((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(
      'script[data-emulatorjs="true"]',
    );

    const script = existing ?? document.createElement("script");
    const finish = () => {
      if (window.EmulatorJS) {
        resolve();
      } else {
        scriptPromise = null;
        reject(new Error("EmulatorJS loaded but did not expose its constructor."));
      }
    };
    const fail = () => {
      scriptPromise = null;
      reject(new Error("Could not load the EmulatorJS engine."));
    };

    script.addEventListener("load", finish, { once: true });
    script.addEventListener("error", fail, { once: true });

    if (!existing) {
      script.src = SCRIPT_PATH;
      script.async = true;
      script.dataset.emulatorjs = "true";
      // Compat shim: the vendored engine probes the MediaRecorder global,
      // unguarded, while building its settings menu. Firefox and some WebKit
      // builds lack it (or deny it headless), which aborted engine boot
      // before this patch. An inert fallback keeps boot intact; video
      // recording was already unavailable on those browsers.
      const w = window as typeof window & { MediaRecorder?: unknown };
      if (typeof w.MediaRecorder === "undefined") {
        w.MediaRecorder = class {
          static isTypeSupported(): boolean {
            return false;
          }
        } as unknown as typeof MediaRecorder;
        console.info("emu: MediaRecorder unavailable; engine boot shim applied.");
      }
      document.head.appendChild(script);
    }
  });

  return scriptPromise;
}

export function ensureEmulatorJSCss(): void {
  if (typeof document === "undefined") return;
  if (document.querySelector('link[data-emulatorjs-css="true"]')) return;
  const link = document.createElement("link");
  link.rel = "stylesheet";
  link.href = CSS_PATH;
  link.dataset.emulatorjsCss = "true";
  document.head.appendChild(link);
}

/** Starts downloading the engine on catalog intent. Never creates an instance. */
export function prefetchEmulatorJS(): void {
  if (typeof window === "undefined") return;
  ensureEmulatorJSCss();
  void loadEmulatorJS().catch(() => {
    // A failed prefetch is harmless; the player will retry on start.
  });
}

export function getAudioContext(
  instance: EmulatorJSInstance,
): AudioContext | undefined {
  const context = instance.Module?.AL?.currentCtx?.audioCtx;
  return context instanceof AudioContext ? context : undefined;
}

export async function resumeAudio(
  instance: EmulatorJSInstance,
): Promise<string | undefined> {
  const context = getAudioContext(instance);
  if (!context) return undefined;
  if (context.state === "suspended") {
    try {
      await context.resume();
    } catch {
      // The browser may still refuse until the next real gesture.
    }
  }
  return context.state;
}

export type CoreOption = {
  key: string;
  current: string;
  options: string[];
};

/**
 * Parses the `key|current; option|option|...` string returned by the core.
 * Used for the DS layout switcher and other core-native options.
 */
export function parseCoreOptions(raw: string): CoreOption[] {
  return raw
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .flatMap((line) => {
      const separator = line.indexOf("; ");
      if (separator === -1) return [];
      const left = line.slice(0, separator);
      const right = line.slice(separator + 2);
      const [key, currentRaw] = left.split("|");
      if (!key) return [];
      const options = right
        .split("|")
        .map((option) => option.replace(/^\(Default\)\s*/, "").trim())
        .filter(Boolean);
      if (options.length === 0) return [];
      const current =
        (currentRaw ?? "").replace(/^\(Default\)\s*/, "").trim() || options[0]!;
      return [{ key, current, options }];
    });
}
