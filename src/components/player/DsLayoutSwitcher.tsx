"use client";

import { useEffect, useState } from "react";
import { Layout } from "pixelarticons/react";
import { parseCoreOptions, type EmulatorJSInstance } from "@/lib/emulatorjs";

type DsLayoutSwitcherProps = {
  instance: EmulatorJSInstance | null;
};

type DsOptions = {
  layout: { current: string; options: string[] } | null;
  hybridSmall: { current: string; options: string[] } | null;
};

const EMPTY: DsOptions = { layout: null, hybridSmall: null };

/** Drive melonDS's native layout so touch coordinates remain intact. */
export function DsLayoutSwitcher({ instance }: DsLayoutSwitcherProps) {
  const [snapshot, setSnapshot] = useState<{
    instance: EmulatorJSInstance | null;
    options: DsOptions;
  }>({ instance: null, options: EMPTY });

  useEffect(() => {
    if (!instance) return;
    let cancelled = false;
    let timer: ReturnType<typeof setInterval> | undefined;

    const read = (): boolean => {
      let raw = "";
      try {
        raw = instance.gameManager?.getCoreOptions?.() ?? "";
      } catch {
        // The core may still be initializing; try again on the next poll.
        return false;
      }
      if (!raw) return false;
      const parsed = parseCoreOptions(raw);
      const layout = parsed.find((option) => option.key === "melonds_screen_layout");
      const hybridSmall = parsed.find((option) => option.key === "melonds_hybrid_small_screen");
      if (!layout && !hybridSmall) return false;
      if (!cancelled) {
        setSnapshot({
          instance,
          options: {
            layout: layout ? { current: layout.current, options: layout.options } : null,
            hybridSmall: hybridSmall ? { current: hybridSmall.current, options: hybridSmall.options } : null,
          },
        });
      }
      return true;
    };

    queueMicrotask(() => {
      if (!cancelled && !read()) {
        timer = setInterval(() => {
          if (read() && timer) clearInterval(timer);
        }, 750);
      }
    });

    return () => {
      cancelled = true;
      if (timer) clearInterval(timer);
    };
  }, [instance]);

  const options = snapshot.instance === instance ? snapshot.options : EMPTY;

  if (!options.layout && !options.hybridSmall) {
    return <p className="ds-layout__waiting">DS SCREEN OPTIONS APPEAR WHEN THE CORE IS RUNNING.</p>;
  }

  const change = (key: string, value: string) => {
    instance?.changeSettingOption?.(key, value);
    setSnapshot((current) => {
      if (current.instance !== instance) return current;
      if (key === "melonds_screen_layout" && current.options.layout) {
        return { ...current, options: { ...current.options, layout: { ...current.options.layout, current: value } } };
      }
      if (key === "melonds_hybrid_small_screen" && current.options.hybridSmall) {
        return { ...current, options: { ...current.options, hybridSmall: { ...current.options.hybridSmall, current: value } } };
      }
      return current;
    });
  };

  return (
    <div className="ds-layout">
      <span className="ds-layout__title"><Layout width={16} height={16} aria-hidden="true" /> DS HINGE</span>
      {options.layout && (
        <label className="select-field"><span>SCREENS</span><select value={options.layout.current} onChange={(event) => change("melonds_screen_layout", event.target.value)}>{options.layout.options.map((option) => <option key={option} value={option}>{option}</option>)}</select></label>
      )}
      {options.hybridSmall && (
        <label className="select-field"><span>SMALL SCREEN</span><select value={options.hybridSmall.current} onChange={(event) => change("melonds_hybrid_small_screen", event.target.value)}>{options.hybridSmall.options.map((option) => <option key={option} value={option}>{option}</option>)}</select></label>
      )}
    </div>
  );
}
