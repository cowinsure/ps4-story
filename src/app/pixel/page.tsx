import type { Metadata } from "next";
import { Press_Start_2P, VT323 } from "next/font/google";
import Pixel from "@/components/pixel/Pixel";

// Press Start 2P for the arcade HUD and headings, VT323 for the dialogue text.
const pressStart = Press_Start_2P({ variable: "--font-press-start", weight: "400", subsets: ["latin"] });
const vt323 = VT323({ variable: "--font-vt323", weight: "400", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Stage 01",
  description: "A DualShock 4 as the hero of a retro 8-bit run: jump, collect every coin, beat the boss, then get yours.",
};

export default function PixelPage() {
  return (
    <div className={`${pressStart.variable} ${vt323.variable}`}>
      <Pixel />
    </div>
  );
}
