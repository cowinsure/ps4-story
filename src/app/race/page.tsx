import type { Metadata } from "next";
import { Saira, Saira_Condensed } from "next/font/google";
import Race from "@/components/race/Race";

// Saira Condensed for the timing graphics and dash, like a motorsport broadcast; Saira for reading.
const sairaCondensed = Saira_Condensed({ variable: "--font-saira-condensed", weight: ["600", "700", "800"], style: ["normal"], subsets: ["latin"] });
const saira = Saira({ variable: "--font-saira", weight: ["400", "500"], subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Pole Position",
  description: "One night lap with a DualShock 4: R2 is the throttle, L2 the brake, the light bar lights the road.",
};

export default function RacePage() {
  return (
    <div className={`${sairaCondensed.variable} ${saira.variable}`}>
      <Race />
    </div>
  );
}
