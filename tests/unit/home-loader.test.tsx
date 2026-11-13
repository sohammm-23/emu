import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  push: vi.fn(),
  putGame: vi.fn(),
  listGames: vi.fn(),
  deleteGame: vi.fn(),
  loadFixtures: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: mocks.push }),
}));

vi.mock("@/lib/game-store", () => ({
  listGames: mocks.listGames,
  deleteGame: mocks.deleteGame,
  putGame: mocks.putGame,
}));

vi.mock("@/lib/fixtures", () => ({
  loadFixtures: mocks.loadFixtures,
}));

import { HomeClient } from "@/components/home/HomeClient";

function makeFile(name: string, bytes: number[] = [1, 2, 3]): File {
  return new File([new Uint8Array(bytes)], name, {
    type: "application/octet-stream",
  });
}

function setFiles(input: HTMLElement, files: File[]): void {
  Object.defineProperty(input, "files", {
    configurable: true,
    value: files,
  });
}

describe("HomeClient loader and picker", () => {
  beforeEach(() => {
    mocks.push.mockReset();
    mocks.putGame.mockReset();
    mocks.listGames.mockReset().mockResolvedValue([]);
    mocks.loadFixtures.mockReset().mockResolvedValue([]);
    mocks.deleteGame.mockReset();
    mocks.putGame.mockImplementation(
      async (input: { name: string; system: string; data: ArrayBuffer }) => ({
        id: "stored-1",
        name: input.name,
        system: input.system,
        engineKey: `engine-${input.system}`,
        size: input.data.byteLength,
        createdAt: 0,
        lastPlayed: 0,
        data: input.data,
      }),
    );
  });

  it("stores a dropped GBA file and routes to the player", async () => {
    const { container } = render(<HomeClient />);
    const dropPanel = container.querySelector(".drop-panel");
    expect(dropPanel).not.toBeNull();

    fireEvent.drop(dropPanel!, {
      dataTransfer: { files: [makeFile("hello.gba", [9, 8, 7, 6])] },
    });

    await waitFor(() => expect(mocks.putGame).toHaveBeenCalledTimes(1));
    expect(mocks.putGame).toHaveBeenCalledWith(
      expect.objectContaining({ name: "hello.gba", system: "gba" }),
    );
    const input = mocks.putGame.mock.calls[0]![0] as { data: ArrayBuffer };
    expect(input.data.byteLength).toBe(4);
    expect(mocks.push).toHaveBeenCalledWith(
      "/play?system=gba&game=stored-1",
    );
  });

  it("uses the single-file picker for a ROM", async () => {
    render(<HomeClient />);
    const picker = screen.getByLabelText("Choose a game file");
    setFiles(picker, [makeFile("hello.gba", [1, 2, 3])]);
    fireEvent.change(picker);

    await waitFor(() => expect(mocks.putGame).toHaveBeenCalledTimes(1));
    expect(mocks.putGame.mock.calls[0]![0]).toMatchObject({
      name: "hello.gba",
      system: "gba",
    });
  });

  it("routes a console-row picker with the forced system", async () => {
    render(<HomeClient />);
    const input = screen.getByLabelText(
      "Choose a file for Nintendo Entertainment System",
    );
    setFiles(input, [makeFile("game.nes", [1, 2, 3])]);
    fireEvent.change(input);

    await waitFor(() => expect(mocks.putGame).toHaveBeenCalledTimes(1));
    expect(mocks.putGame.mock.calls[0]![0]).toMatchObject({
      name: "game.nes",
      system: "nes",
    });
    expect(mocks.push).toHaveBeenCalledWith(
      "/play?system=nes&game=stored-1",
    );
  });

  it("asks which system for an ambiguous ISO", async () => {
    const { container } = render(<HomeClient />);
    const dropPanel = container.querySelector(".drop-panel");
    fireEvent.drop(dropPanel!, {
      dataTransfer: { files: [makeFile("game.iso", [1, 2, 3])] },
    });

    const dialog = await screen.findByRole("dialog");
    expect(within(dialog).getByText(/game\.iso/)).toBeInTheDocument();
    fireEvent.click(within(dialog).getByRole("button", { name: /PS1/ }));

    await waitFor(() => expect(mocks.putGame).toHaveBeenCalledTimes(1));
    expect(mocks.putGame.mock.calls[0]![0]).toMatchObject({
      name: "game.iso",
      system: "psx",
    });
  });

  it("shows an error for an unsupported file", async () => {
    const { container } = render(<HomeClient />);
    const dropPanel = container.querySelector(".drop-panel");
    fireEvent.drop(dropPanel!, {
      dataTransfer: { files: [makeFile("notes.txt", [1])] },
    });

    await screen.findByText(/not a supported game file/i);
    expect(mocks.putGame).not.toHaveBeenCalled();
  });
});
