import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { DsLayoutSwitcher } from "@/components/player/DsLayoutSwitcher";
import type { EmulatorJSInstance } from "@/lib/emulatorjs";

const DS_OPTIONS = [
  "melonds_screen_layout|Top/Bottom; Top/Bottom|Bottom/Top|Left/Right|Right/Left|Top Only|Bottom Only|Hybrid Top|Hybrid Bottom",
  "melonds_hybrid_small_screen|Bottom; Bottom|Top|Duplicate",
].join("\n");

function fakeInstance(getCoreOptions: () => string) {
  const changeSettingOption = vi.fn();
  const instance = {
    on: vi.fn(),
    callEvent: vi.fn(),
    takeScreenshot: vi.fn(),
    gameManager: {
      getCoreOptions: vi.fn(getCoreOptions),
    },
    changeSettingOption,
  } as unknown as EmulatorJSInstance;
  return { instance, changeSettingOption };
}

describe("DsLayoutSwitcher", () => {
  it("renders the melonDS options and applies a layout change without reload", async () => {
    const { instance, changeSettingOption } = fakeInstance(() => DS_OPTIONS);
    render(<DsLayoutSwitcher instance={instance} />);

    const layout = await screen.findByRole("combobox", {
      name: /SCREENS/i,
    });
    expect(layout).toHaveValue("Top/Bottom");
    expect(
      screen.getByRole("combobox", { name: /SMALL SCREEN/i }),
    ).toHaveValue("Bottom");

    fireEvent.change(layout, { target: { value: "Left/Right" } });

    expect(changeSettingOption).toHaveBeenCalledWith(
      "melonds_screen_layout",
      "Left/Right",
    );
    expect(layout).toHaveValue("Left/Right");
  });

  it("shows a standby message until options are available", () => {
    const { instance } = fakeInstance(() => "");
    render(<DsLayoutSwitcher instance={instance} />);
    expect(
      screen.getByText(/DS SCREEN OPTIONS APPEAR WHEN THE CORE IS RUNNING/i),
    ).toBeInTheDocument();
  });

  it("recovers when the core is not ready on the first read", async () => {
    const getCoreOptions = vi
      .fn()
      .mockImplementationOnce(() => {
        throw new Error("core not ready");
      })
      .mockReturnValue(DS_OPTIONS);
    const instance = {
      on: vi.fn(),
      callEvent: vi.fn(),
      takeScreenshot: vi.fn(),
      gameManager: { getCoreOptions },
      changeSettingOption: vi.fn(),
    } as unknown as EmulatorJSInstance;

    render(<DsLayoutSwitcher instance={instance} />);

    expect(
      await screen.findByRole(
        "combobox",
        { name: /SCREENS/i },
        { timeout: 4_000 },
      ),
    ).toBeInTheDocument();
  });
});
