import type { Metadata } from "next";
import { IBM_Plex_Mono, Saira_Stencil } from "next/font/google";
import Wasteland from "@/components/wasteland/Wasteland";

// Saira Stencil for spray-painted titles, IBM Plex Mono for the scavenger's field log.
const stencil = Saira_Stencil({ variable: "--font-stencil", weight: "700", subsets: ["latin"] });
const log = IBM_Plex_Mono({ variable: "--font-log", weight: ["400", "700"], subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Last Signal",
  description: "After the collapse, a DualShock 4 found in the dust lights up blue, and other players answer from the horizon.",
};

export default function WastelandPage() {
  return (
    <div className={`${stencil.variable} ${log.variable}`}>
      <Wasteland />
    </div>
  );
}
