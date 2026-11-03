import type { Metadata } from "next";
import { Bebas_Neue, Special_Elite } from "next/font/google";
import Noir from "@/components/noir/Noir";

// Bebas Neue for title cards like an old film poster, Special Elite for the detective's typed case notes.
const headline = Bebas_Neue({ variable: "--font-headline", weight: "400", subsets: ["latin"] });
const typewriter = Special_Elite({ variable: "--font-typewriter", weight: "400", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "The Last Save",
  description: "A black-and-white detective story about a DualShock 4 left glowing on a desk at 1:47 a.m.",
};

export default function NoirPage() {
  return (
    <div className={`${headline.variable} ${typewriter.variable}`}>
      <Noir />
    </div>
  );
}
