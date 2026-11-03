import type { Metadata } from "next";
import { Barlow, Teko } from "next/font/google";
import Fight from "@/components/fight/Fight";

// Teko for the fighting-game HUD and banners, Barlow for reading and the order form.
const teko = Teko({ variable: "--font-teko", weight: ["500", "600", "700"], subsets: ["latin"] });
const barlow = Barlow({ variable: "--font-barlow", weight: ["400", "500", "700"], subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Final Round",
  description: "The DualShock 4 told as one fighting-game match, from character select to K.O. Get yours for ৳4,999.",
};

export default function FightPage() {
  return (
    <div className={`${teko.variable} ${barlow.variable}`}>
      <Fight />
    </div>
  );
}
