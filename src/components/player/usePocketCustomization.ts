"use client";

import { useCallback, useState } from "react";
import {
  getDefaultCustomization,
  POCKET_BUTTON_AREAS,
  POCKET_BUTTON_SHAPES,
  POCKET_DECALS,
  POCKET_SCREEN_FILTERS,
  POCKET_SKINS,
  sanitizeCustomization,
  type PocketCustomization,
} from "@/lib/pocket";

const STORAGE_KEY = "emu-pocket-customization-v1";

function readCustomization(systemId: string): PocketCustomization {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    return sanitizeCustomization(stored ? JSON.parse(stored) : null, systemId);
  } catch {
    return getDefaultCustomization(systemId);
  }
}

function persistCustomization(customization: PocketCustomization): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(customization));
  } catch {
    // Storage can be unavailable; the customization still works for this tab.
  }
}

function randomIndex(length: number): number {
  return Math.floor(Math.random() * length);
}

function randomItem<Item>(items: readonly Item[]): Item {
  return items[randomIndex(items.length)]!;
}

function randomColor(): string {
  return `#${Math.floor(Math.random() * 0x1000000).toString(16).padStart(6, "0")}`;
}

export function usePocketCustomization(systemId: string) {
  const [customization, setCustomization] = useState<PocketCustomization>(() =>
    typeof window === "undefined"
      ? getDefaultCustomization(systemId)
      : readCustomization(systemId),
  );

  const update = useCallback((patch: Partial<PocketCustomization>) => {
    setCustomization((current) => {
      const next = sanitizeCustomization({ ...current, ...patch }, systemId);
      persistCustomization(next);
      return next;
    });
  }, [systemId]);

  const reset = useCallback(() => {
    const next = getDefaultCustomization(systemId);
    setCustomization(next);
    persistCustomization(next);
  }, [systemId]);

  const shuffle = useCallback(() => {
    setCustomization((current) => {
      const skinIndex = randomIndex(POCKET_SKINS.length);
      const selectedSkin = POCKET_SKINS[skinIndex]!;
      const next: PocketCustomization = {
        ...current,
        skin: selectedSkin.id === current.skin
          ? POCKET_SKINS[(skinIndex + 1) % POCKET_SKINS.length]!.id
          : selectedSkin.id,
        customColor: randomColor(),
        decal: randomItem(POCKET_DECALS).id,
        buttonShape: randomItem(POCKET_BUTTON_SHAPES).id,
        buttonArea: randomItem(POCKET_BUTTON_AREAS).id,
        screenFilter: randomItem(POCKET_SCREEN_FILTERS).id,
      };
      persistCustomization(next);
      return next;
    });
  }, []);

  return { customization, update, reset, shuffle };
}
