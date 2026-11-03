import type { Metadata, Viewport } from "next";
import { Bangers, Comic_Neue } from "next/font/google";
import "./globals.css";

// Bangers for the masthead and sound effects, Comic Neue for the hand-lettered captions.
const bangers = Bangers({ variable: "--font-bangers", weight: "400", subsets: ["latin"] });
const comicNeue = Comic_Neue({ variable: "--font-letters", weight: ["400", "700"], subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Player One",
  description: "A scroll-driven comic about one night of play, starring a 3D DualShock 4 controller.",
};

export const viewport: Viewport = {
  themeColor: "#f2e6c9",
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${bangers.variable} ${comicNeue.variable}`}>
      <body>{children}</body>
    </html>
  );
}
