import type { Metadata } from "next";
import { Courier_Prime, VT323 } from "next/font/google";
import Horror from "@/components/horror/Horror";

// VT323 for the VHS on-screen display and titles, Courier Prime for the tape's notes.
const osd = VT323({ variable: "--font-osd", weight: "400", subsets: ["latin"] });
const tape = Courier_Prime({ variable: "--font-tape", weight: ["400", "700"], subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Low Battery",
  description: "A power cut, a dark hallway, and a DualShock 4 whose light bar is the only light left. Play with the lights on.",
};

export default function HorrorPage() {
  return (
    <div className={`${osd.variable} ${tape.variable}`}>
      <Horror />
    </div>
  );
}
