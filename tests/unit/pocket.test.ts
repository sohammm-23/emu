import { describe, expect, it } from "vitest";
import {
  DEFAULT_CUSTOMIZATION,
  POCKET_BUTTON_AREAS,
  POCKET_BUTTON_SHAPES,
  POCKET_DECALS,
  POCKET_SKINS,
  getDefaultCustomization,
  getPocketActions,
  getPocketStyle,
  sanitizeCustomization,
} from "@/lib/pocket";
import { SYSTEMS } from "@/lib/systems";

describe("pocket customization defaults", () => {
  it("offers four built-in shells plus custom", () => {
    expect(POCKET_SKINS.map(({ id }) => id)).toEqual([
      "dmg",
      "arctic",
      "midnight",
      "indigo",
      "custom",
    ]);
    expect(POCKET_SKINS.map(({ body }) => body)).toEqual([
      "#c7c9c6",
      "#ecefe8",
      "#272b38",
      "#4b477d",
      "#c7c9c6",
    ]);
    expect(POCKET_DECALS.map(({ id }) => id)).toEqual([
      "none",
      "stars",
      "grid",
      "stripes",
    ]);
    expect(POCKET_BUTTON_SHAPES.map(({ id }) => id)).toEqual([
      "round",
      "squircle",
      "hex",
    ]);
    expect(POCKET_BUTTON_AREAS.map(({ id }) => id)).toEqual([
      "compact",
      "standard",
      "wide",
    ]);
  });

  it("uses DMG with neutral appearance options by default", () => {
    expect(DEFAULT_CUSTOMIZATION).toEqual({
      skin: "dmg",
      customColor: "#c7c9c6",
      buttonSkin: "match",
      screenFilter: "original",
      decal: "none",
      buttonShape: "round",
      buttonArea: "standard",
    });
    expect(getDefaultCustomization("gb")).toEqual(DEFAULT_CUSTOMIZATION);
    expect(getDefaultCustomization("gbc")).toEqual(DEFAULT_CUSTOMIZATION);
    expect(getDefaultCustomization("nes")).toEqual(DEFAULT_CUSTOMIZATION);
    expect(getDefaultCustomization("unknown")).toEqual(DEFAULT_CUSTOMIZATION);
  });

  it("uses system-specific shells for GBA and NDS", () => {
    expect(getDefaultCustomization("gba")).toEqual({
      ...DEFAULT_CUSTOMIZATION,
      skin: "indigo",
    });
    expect(getDefaultCustomization("nds")).toEqual({
      ...DEFAULT_CUSTOMIZATION,
      skin: "arctic",
    });
  });
});

describe("sanitizeCustomization", () => {
  it("keeps valid stored values", () => {
    const value = {
      skin: "custom",
      customColor: "#Aa10fF",
      buttonSkin: "blue",
      screenFilter: "green",
      decal: "stars",
      buttonShape: "hex",
      buttonArea: "wide",
    };
    expect(sanitizeCustomization(value, "gba")).toEqual(value);
  });

  it("falls back per invalid field using the system defaults", () => {
    expect(sanitizeCustomization({
      skin: "invalid",
      customColor: "#12ab",
      buttonSkin: "charcoal",
      screenFilter: "lcd",
      decal: "sparkles",
      buttonShape: "circle",
      buttonArea: "huge",
    }, "gba")).toEqual({
      skin: "indigo",
      customColor: "#c7c9c6",
      buttonSkin: "charcoal",
      screenFilter: "lcd",
      decal: "none",
      buttonShape: "round",
      buttonArea: "standard",
    });
  });

  it("migrates removed shells and missing new fields safely", () => {
    for (const skin of ["teal", "berry"]) {
      expect(sanitizeCustomization({
        skin,
        buttonSkin: "berry",
        screenFilter: "green",
      }, "nds")).toEqual({
        ...DEFAULT_CUSTOMIZATION,
        skin: "arctic",
        buttonSkin: "berry",
        screenFilter: "green",
      });
    }
  });

  it("rejects malformed stored values and non-hex colors", () => {
    for (const value of [null, undefined, "berry", 7, [], true]) {
      expect(sanitizeCustomization(value)).toEqual(DEFAULT_CUSTOMIZATION);
    }
    for (const customColor of ["c7c9c6", "#c7c9c", "#c7c9c600", "red", 0]) {
      expect(sanitizeCustomization({ customColor }).customColor).toBe("#c7c9c6");
    }
  });
});

describe("getPocketActions", () => {
  it("includes only A/B for NES, GB, and GBA", () => {
    for (const system of [SYSTEMS.nes, SYSTEMS.gb, SYSTEMS.gbc, SYSTEMS.gba]) {
      expect(getPocketActions(system)).toEqual([
        { id: 8, label: "A", controlLabel: "A" },
        { id: 0, label: "B", controlLabel: "B" },
      ]);
    }
  });

  it("maps SNES, NDS, and PSX face buttons", () => {
    for (const system of [SYSTEMS.snes, SYSTEMS.nds, SYSTEMS.psx]) {
      expect(getPocketActions(system)).toEqual([
        { id: 9, label: "X", controlLabel: "X" },
        { id: 1, label: "Y", controlLabel: "Y" },
        { id: 8, label: "A", controlLabel: "A" },
        { id: 0, label: "B", controlLabel: "B" },
      ]);
    }
  });

  it("maps N64 X/Y to the vertical C-pad controls", () => {
    expect(getPocketActions(SYSTEMS.n64)).toEqual([
      { id: 23, label: "X", controlLabel: "C-pad Up" },
      { id: 22, label: "Y", controlLabel: "C-pad Down" },
      { id: 0, label: "A", controlLabel: "A" },
      { id: 1, label: "B", controlLabel: "B" },
    ]);
  });

  it("uses the PSP control names and ids", () => {
    expect(getPocketActions(SYSTEMS.psp)).toEqual([
      { id: 1, label: "X", controlLabel: "Square" },
      { id: 9, label: "Y", controlLabel: "Triangle" },
      { id: 0, label: "A", controlLabel: "Cross" },
      { id: 8, label: "B", controlLabel: "Circle" },
    ]);
  });
});

describe("getPocketStyle", () => {
  it("keeps shell colors and adds hex/wide action styles", () => {
    expect(getPocketStyle({
      ...DEFAULT_CUSTOMIZATION,
      skin: "midnight",
      buttonSkin: "blue",
      screenFilter: "lcd",
      buttonShape: "hex",
      buttonArea: "wide",
    })).toEqual({
      "--pocket-body": "#272b38",
      "--pocket-edge": "#151824",
      "--pocket-ink": "#edf0e8",
      "--pocket-button": "#3e66a3",
      "--pocket-button-ink": "#f3f6ff",
      "--pocket-button-radius": "0",
      "--pocket-button-clip": "polygon(25% 0%, 75% 0%, 100% 50%, 75% 100%, 25% 100%, 0% 50%)",
      "--pocket-action-size": "56px",
      "--pocket-action-step": "40px",
      "--pocket-actions-width": "152px",
      "--pocket-actions-height": "152px",
    });
  });

  it("uses the shell body and ink with round/standard defaults", () => {
    expect(getPocketStyle(DEFAULT_CUSTOMIZATION)).toMatchObject({
      "--pocket-body": "#c7c9c6",
      "--pocket-edge": "#929792",
      "--pocket-ink": "#272b2a",
      "--pocket-button": "#c7c9c6",
      "--pocket-button-ink": "#272b2a",
      "--pocket-button-radius": "50%",
      "--pocket-button-clip": "none",
      "--pocket-action-size": "48px",
      "--pocket-action-step": "34px",
      "--pocket-actions-width": "130px",
      "--pocket-actions-height": "130px",
    });
  });

  it("uses custom colors, a darker edge, and squircle/compact styles", () => {
    expect(getPocketStyle({
      ...DEFAULT_CUSTOMIZATION,
      skin: "custom",
      customColor: "#ffffff",
      buttonShape: "squircle",
      buttonArea: "compact",
    })).toMatchObject({
      "--pocket-body": "#ffffff",
      "--pocket-edge": "#bfbfbf",
      "--pocket-button": "#ffffff",
      "--pocket-button-radius": "12px",
      "--pocket-button-clip": "none",
      "--pocket-action-size": "44px",
      "--pocket-action-step": "28px",
      "--pocket-actions-width": "116px",
      "--pocket-actions-height": "116px",
    });
  });

  it("falls back safely for an invalid custom color", () => {
    const style = getPocketStyle({
      ...DEFAULT_CUSTOMIZATION,
      skin: "custom",
      customColor: "not-a-color",
    });
    expect(style).toMatchObject({
      "--pocket-body": "#c7c9c6",
      "--pocket-edge": "#959795",
    });
    expect(JSON.stringify(style)).not.toContain("NaN");
  });
});
