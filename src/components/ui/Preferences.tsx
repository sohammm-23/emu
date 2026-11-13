"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { Moon, Sun, Volume, VolumeX } from "pixelarticons/react";

type Preferences = {
  theme: "dark" | "light";
  sound: boolean;
  crt: boolean;
};

type PreferencesContextValue = Preferences & {
  setTheme: (theme: Preferences["theme"]) => void;
  setSound: (sound: boolean) => void;
  setCrt: (crt: boolean) => void;
  playBootJingle: () => void;
};

const DEFAULT_PREFERENCES: Preferences = {
  theme: "dark",
  sound: false,
  crt: false,
};

const PreferencesContext = createContext<PreferencesContextValue | null>(null);

function audioContext(): AudioContext | undefined {
  const AudioContextConstructor =
    window.AudioContext ??
    (window as typeof window & { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  return AudioContextConstructor ? new AudioContextConstructor() : undefined;
}

export function PreferencesProvider({ children }: { children: ReactNode }) {
  const [preferences, setPreferences] = useState(DEFAULT_PREFERENCES);
  const audioRef = useRef<AudioContext | undefined>(undefined);
  const lastHoverRef = useRef<{ element: Element; time: number } | null>(null);

  useEffect(() => {
    queueMicrotask(() => {
      try {
        const theme = window.localStorage.getItem("emu-theme");
        setPreferences({
          theme: theme === "light" ? "light" : "dark",
          sound: window.localStorage.getItem("emu-ui-sound") === "on",
          crt: window.localStorage.getItem("emu-crt") === "on",
        });
      } catch {
        // Storage can be unavailable in private browsing; defaults still work.
      }
    });
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = preferences.theme;
    document.documentElement.style.colorScheme = preferences.theme;
  }, [preferences.theme]);

  useEffect(
    () => () => {
      if (audioRef.current) void audioRef.current.close();
    },
    [],
  );

  const getAudio = useCallback(() => {
    if (!audioRef.current || audioRef.current.state === "closed") {
      audioRef.current = audioContext();
    }
    if (audioRef.current?.state === "suspended") {
      void audioRef.current.resume();
    }
    return audioRef.current;
  }, []);

  const tone = useCallback(
    (frequency: number, duration: number, delay = 0, gainValue = 0.012) => {
      const context = getAudio();
      if (!context) return;
      const start = context.currentTime + delay;
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      oscillator.type = "square";
      oscillator.frequency.setValueAtTime(frequency, start);
      gain.gain.setValueAtTime(0, start);
      gain.gain.linearRampToValueAtTime(gainValue, start + 0.004);
      gain.gain.setValueAtTime(gainValue, start + duration - 0.008);
      gain.gain.linearRampToValueAtTime(0, start + duration);
      oscillator.connect(gain);
      gain.connect(context.destination);
      oscillator.start(start);
      oscillator.stop(start + duration);
    },
    [getAudio],
  );

  useEffect(() => {
    if (!preferences.sound) return;

    const interactive = (target: EventTarget | null) =>
      target instanceof Element
        ? target.closest("a, button, select, input, [role='button']")
        : null;
    const onPointerOver = (event: PointerEvent) => {
      const element = interactive(event.target);
      if (!element || (event.relatedTarget instanceof Node && element.contains(event.relatedTarget))) {
        return;
      }
      const now = performance.now();
      if (
        lastHoverRef.current?.element === element &&
        now - lastHoverRef.current.time < 120
      ) {
        return;
      }
      lastHoverRef.current = { element, time: now };
      tone(150, 0.025, 0, 0.007);
    };
    const onClick = (event: MouseEvent) => {
      if (interactive(event.target)) tone(230, 0.035);
    };

    document.addEventListener("pointerover", onPointerOver);
    document.addEventListener("click", onClick);
    return () => {
      document.removeEventListener("pointerover", onPointerOver);
      document.removeEventListener("click", onClick);
    };
  }, [preferences.sound, tone]);

  const update = useCallback(<Key extends keyof Preferences>(key: Key, value: Preferences[Key]) => {
    setPreferences((current) => ({ ...current, [key]: value }));
    const storageKey = key === "theme" ? "emu-theme" : key === "sound" ? "emu-ui-sound" : "emu-crt";
    try {
      if (key === "theme") window.localStorage.setItem(storageKey, String(value));
      else window.localStorage.setItem(storageKey, value ? "on" : "off");
    } catch {
      // The preference remains valid for this tab.
    }
  }, []);

  const playBootJingle = useCallback(() => {
    if (!preferences.sound) return;
    // Original three-note square-wave figure; not a console manufacturer's chime.
    tone(196, 0.07, 0, 0.014);
    tone(294, 0.07, 0.075, 0.014);
    tone(392, 0.1, 0.15, 0.014);
  }, [preferences.sound, tone]);

  return (
    <PreferencesContext.Provider
      value={{
        ...preferences,
        setTheme: (theme) => update("theme", theme),
        setSound: (sound) => update("sound", sound),
        setCrt: (crt) => update("crt", crt),
        playBootJingle,
      }}
    >
      {children}
    </PreferencesContext.Provider>
  );
}

export function usePreferences() {
  const context = useContext(PreferencesContext);
  if (!context) throw new Error("usePreferences must be used inside PreferencesProvider.");
  return context;
}

export function PreferenceControls() {
  const { theme, sound, setTheme, setSound } = usePreferences();
  const ThemeIcon = theme === "dark" ? Moon : Sun;
  const SoundIcon = sound ? Volume : VolumeX;

  return (
    <div className="preference-controls" aria-label="Display and sound preferences">
      <button
        type="button"
        className="icon-button"
        aria-label={`Use ${theme === "dark" ? "light" : "dark"} mode`}
        aria-pressed={theme === "light"}
        title={`Use ${theme === "dark" ? "light" : "dark"} mode`}
        onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
      >
        <ThemeIcon width={16} height={16} aria-hidden="true" />
      </button>
      <button
        type="button"
        className="icon-button"
        aria-label={`Turn interface blips ${sound ? "off" : "on"}`}
        aria-pressed={sound}
        title={`Interface blips ${sound ? "on" : "off"}`}
        onClick={() => setSound(!sound)}
      >
        <SoundIcon width={16} height={16} aria-hidden="true" />
      </button>
    </div>
  );
}
