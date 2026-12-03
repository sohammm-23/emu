import type { Metadata } from "next";
import { AnarchPlayer } from "@/components/browser-games/AnarchPlayer";

export const metadata: Metadata = {
  title: "Play Anarch — emu",
  description: "Play the CC0 browser-native Anarch FPS inside a customizable EMU Pocket.",
};

export default function AnarchPlayPage() {
  return <AnarchPlayer />;
}
