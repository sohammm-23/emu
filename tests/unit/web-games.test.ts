import { describe, expect, it } from "vitest";
import { getWebGame, WEB_GAMES } from "@/lib/web-games";

describe("browser-native game manifest", () => {
  it("has unique ids and complete provenance", () => {
    const ids = WEB_GAMES.map((game) => game.id);
    expect(new Set(ids).size).toBe(ids.length);

    for (const game of WEB_GAMES) {
      expect(game.title).not.toHaveLength(0);
      expect(game.author).not.toHaveLength(0);
      expect(game.license).not.toHaveLength(0);
      expect(game.licenseUrl).toMatch(/^https:\/\//);
      expect(game.sourceUrl).toMatch(/^https:\/\//);
      expect(game.provenance).not.toHaveLength(0);
    }
  });

  it("uses local play pages for self-hosted games and https for outbound", () => {
    for (const game of WEB_GAMES) {
      if (game.mode === "self-hosted") {
        expect(game.playUrl).toMatch(/^\/browser-games\//);
      } else {
        expect(game.playUrl).toMatch(/^https:\/\//);
      }
    }
  });

  it("looks games up by id", () => {
    expect(getWebGame("anarch")?.title).toBe("Anarch");
    expect(getWebGame("warzone-2100")?.mode).toBe("outbound");
    expect(getWebGame("missing")).toBeUndefined();
  });
});
