export type WebGameMode = "self-hosted" | "outbound";

export type WebGame = {
  id: string;
  title: string;
  author: string;
  genre: string;
  description: string;
  license: string;
  licenseUrl: string;
  sourceUrl: string;
  /** Local play page for self-hosted builds; the official site for outbound. */
  playUrl: string;
  mode: WebGameMode;
  loadSize: string;
  input: string;
  mobile: boolean;
  heavy: boolean;
  provenance: string;
};

/**
 * Browser-native games with official WebAssembly/WebGL builds.
 *
 * This lane is deliberately separate from `systems.ts` and the emulator
 * fixture manifest: these are not ROMs, they have no core, and they must not
 * inherit IGDB-shaped metadata. Each entry needs a verified license that covers
 * both code and assets.
 */
export const WEB_GAMES: readonly WebGame[] = [
  {
    id: "anarch",
    title: "Anarch",
    author: "Miloslav Číž (drummyfish)",
    genre: "Raycast FPS",
    description:
      "A from-scratch, public-domain 90s-style shooter with robots instead of gore. Tiny, fast, and built to run anywhere.",
    license: "CC0 1.0",
    licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/",
    sourceUrl: "https://github.com/szymor/anarch",
    playUrl: "/browser-games/anarch/play.html",
    mode: "self-hosted",
    loadSize: "0.9 MB",
    input: "Keyboard, mouse, touch",
    mobile: true,
    heavy: false,
    provenance:
      "Official WebAssembly build from the project's GitLab Pages, self-hosted unmodified. Code and assets are CC0 1.0.",
  },
  {
    id: "warzone-2100",
    title: "Warzone 2100",
    author: "Warzone 2100 Project",
    genre: "Real-time strategy",
    description:
      "The open-source 3D RTS classic. Build a base, research new technology, and command The Project through the original campaign or a skirmish.",
    license: "GPL-3.0-or-later",
    licenseUrl:
      "https://github.com/Warzone2100/warzone2100/blob/master/README-LICENSING.md",
    sourceUrl: "https://github.com/Warzone2100/warzone2100",
    playUrl: "https://play.wz2100.net/latest/",
    mode: "outbound",
    loadSize: "~45–60 MB",
    input: "Mouse + keyboard",
    mobile: false,
    heavy: true,
    provenance:
      "Official Web Edition hosted by the Warzone 2100 Project. The Play button opens their site; the game does not run on emu's origin.",
  },
] as const;

export function getWebGame(id: string): WebGame | undefined {
  return WEB_GAMES.find((game) => game.id === id);
}
