import { describe, expect, it } from "vitest";
import {
  SYSTEMS,
  SYSTEM_LIST,
  acceptAttribute,
  baseNameOf,
  detectSystemFromFile,
  detectSystemFromName,
  extensionOf,
  getSystem,
  isSystemId,
  systemAccepts,
  systemsForExtension,
} from "@/lib/systems";
import { createStoredZip } from "@/lib/zip";
import { makeEngineKey } from "@/lib/game-store";

describe("systems record", () => {
  it("maps extensions to the right systems", () => {
    expect(systemsForExtension("gba")).toEqual(["gba"]);
    expect(systemsForExtension("gbc")).toEqual(["gbc"]);
    expect(systemsForExtension("smc")).toEqual(["snes"]);
    expect(systemsForExtension("z64")).toEqual(["n64"]);
    expect(systemsForExtension("nds")).toEqual(["nds"]);
    expect(systemsForExtension("cue")).toEqual(["psx"]);
    expect(systemsForExtension("cso")).toEqual(["psp"]);
    expect(systemsForExtension("wad")).toEqual(["doom"]);
    expect(systemsForExtension("zip")).toEqual(["arcade"]);
    expect(systemsForExtension("unknown")).toEqual([]);
  });

  it("distinguishes detected, ambiguous, and unknown files", () => {
    expect(detectSystemFromName("game.gba")).toEqual({
      kind: "detected",
      system: "gba",
    });
    expect(detectSystemFromName("disc.iso")).toEqual({
      kind: "ambiguous",
      systems: ["psx", "psp"],
    });
    expect(detectSystemFromName("disc.chd")).toEqual({
      kind: "ambiguous",
      systems: ["psx", "psp"],
    });
    expect(detectSystemFromName("disc.pbp")).toEqual({
      kind: "ambiguous",
      systems: ["psx", "psp"],
    });
    expect(detectSystemFromName("notes.txt")).toEqual({ kind: "unknown" });
  });

  it("keeps every system definition usable", () => {
    for (const system of SYSTEM_LIST) {
      expect(system.extensions.length, system.id).toBeGreaterThan(0);
      expect(system.controls.length, system.id).toBeGreaterThan(0);
      expect(system.engineSystem, system.id).toBeTruthy();
      expect(system.core, system.id).toBeTruthy();
      expect(acceptAttribute(system)).toContain(`.${system.extensions[0]}`);
    }

    expect(SYSTEMS.gbc.engineSystem).toBe("gb");
    expect(SYSTEMS.psx.engineSystem).toBe("mednafen_psx_hw");
    expect(SYSTEMS.doom.engineSystem).toBe("prboom");
    expect(isSystemId("doom")).toBe(true);
    expect(isSystemId("not-a-system")).toBe(false);
    expect(getSystem("doom")?.name).toBe("DOOM Engine");
  });

  it("validates file names against a system", () => {
    expect(systemAccepts(SYSTEMS.gba, "game.GBA")).toBe(true);
    expect(systemAccepts(SYSTEMS.gba, "game.nes")).toBe(false);
    expect(extensionOf("game.nes?download=1")).toBe("nes");
    expect(baseNameOf("folder/My Game.gba")).toBe("My Game");
  });

  it("detects a console ROM inside a zip", async () => {
    const zip = createStoredZip([
      { name: "hello.gba", data: new Uint8Array([1, 2, 3, 4]) },
    ]);
    const file = new File([zip.buffer as ArrayBuffer], "hello.zip", {
      type: "application/zip",
    });
    expect(await detectSystemFromFile(file)).toEqual({
      kind: "detected",
      system: "gba",
    });
  });

  it("detects a cue/bin disc inside a zip", async () => {
    const zip = createStoredZip([
      { name: "game.cue", data: new Uint8Array([1]) },
      { name: "game.bin", data: new Uint8Array([2, 3]) },
    ]);
    const file = new File([zip.buffer as ArrayBuffer], "disc.zip", {
      type: "application/zip",
    });
    expect(await detectSystemFromFile(file)).toEqual({
      kind: "detected",
      system: "psx",
    });
  });

  it("detects a WAD inside a zip", async () => {
    const zip = createStoredZip([
      { name: "freedoom1.wad", data: new Uint8Array([1, 2, 3]) },
    ]);
    const file = new File([zip.buffer as ArrayBuffer], "doom.zip", {
      type: "application/zip",
    });
    expect(await detectSystemFromFile(file)).toEqual({
      kind: "detected",
      system: "doom",
    });
  });
});

describe("engine keys", () => {
  it("preserves the content extension for cores such as prboom", () => {
    const key = makeEngineKey("doom", "freedoom1.wad", new ArrayBuffer(4));
    expect(key).toMatch(/^doom-freedoom1-[a-f0-9]{8}\.wad$/);
  });

  it("keeps extensionless names extensionless", () => {
    const key = makeEngineKey("gba", "hello", new ArrayBuffer(4));
    expect(key).toMatch(/^gba-hello-[a-f0-9]{8}$/);
  });
});
