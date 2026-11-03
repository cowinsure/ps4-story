import type { Shot } from "@/lib/camera";
import type { StoryProgress } from "@/lib/story";

// "Last Signal": after the collapse, a scavenger finds a DualShock 4 in the dust, charges it from scrap
// solar, and its light bar becomes a beacon. Low-poly, PS1-era: big shapes, flat shading, dust fog.

export type Log = {
  id: string;
  label: string;
  title: string;
  lines: string[];
  facts?: Array<[string, string]>;
  shot: Shot;
  /** Light bar brightness, 0 to 1. */
  bar: number;
  /** How thick the dust is: 0 clear, 1 storm. */
  storm: number;
  /** The charging cable from the solar panel, 0 to 1. */
  cable: number;
  /** Other players' lights on the horizon, 0 to 1. */
  survivors: number;
};

export const DUST = "#c4935c";
export const STORM = "#6b4a33";
export const SIGNAL = "#3b78ff";
export const P2 = "#ff3a3a";
export const P3 = "#3ce07a";
export const P4 = "#ff6fd0";

export const LOGS: Log[] = [
  {
    id: "dust",
    label: "Field log · day 412",
    title: "The screens went dark",
    lines: ["No grid. No signal. Just wind over what used to be the city.", "I walk the ruins every morning, looking for anything that still works."],
    shot: { orbit: 30, height: 2.6, distance: 9.5, look: [0, 0.6, 0] },
    bar: 0,
    storm: 0.25,
    cable: 0,
    survivors: 0,
  },
  {
    id: "find",
    label: "Field log · day 413",
    title: "Something in the rubble",
    lines: ["Under a collapsed shop sign: a black controller, still in one piece.", "Grips, sticks, every button. Somebody looked after this one."],
    shot: { orbit: -20, height: 1.4, distance: 3.0, look: [0, 0.2, 0] },
    bar: 0,
    storm: 0.15,
    cable: 0,
    survivors: 0,
  },
  {
    id: "spark",
    label: "Field log · day 413, noon",
    title: "Sunlight into a battery",
    lines: ["A cracked solar panel, a USB cable, an hour of noon sun.", "The battery inside is 3.7 volts, 1000 mAh. Enough."],
    shot: { orbit: 55, height: 1.8, distance: 4.4, look: [0.6, 0.3, -0.2] },
    bar: 0.35,
    storm: 0.1,
    cable: 1,
    survivors: 0,
    facts: [
      ["Battery", "3.7 V · 1000 mAh"],
      ["Charging", "USB"],
    ],
  },
  {
    id: "signal",
    label: "Field log · day 414",
    title: "Blue in the storm",
    lines: ["Dust storm. I can't see my own hands.", "But the light bar glows blue through all of it: Player 1. A signal that someone still plays."],
    shot: { orbit: 175, height: 0.9, distance: 3.2, look: [0, 0.35, -0.3] },
    bar: 1,
    storm: 1,
    cable: 0,
    survivors: 0,
    facts: [["Light bar", "Player 1 · blue"]],
  },
  {
    id: "answer",
    label: "Field log · day 415",
    title: "Red. Green. Pink.",
    lines: ["When the dust settled, there were lights on the horizon.", "Players two, three and four. We weren't the last ones playing."],
    shot: { orbit: 8, height: 1.6, distance: 5.5, look: [1, 1.4, -16] },
    bar: 1,
    storm: 0.3,
    cable: 0,
    survivors: 1,
  },
  {
    id: "carry",
    label: "Field log · day 416",
    title: "The world ended. Game night didn't.",
    lines: ["Out here you only carry what's worth carrying.", "I carry this."],
    shot: { orbit: 10, height: 2.0, distance: 4.6, look: [0, 0.4, 0] },
    bar: 1,
    storm: 0.2,
    cable: 0,
    survivors: 0.6,
  },
];

export const wasteland: StoryProgress = { at: 0 };
export const moveWasteland = (at: number) => {
  wasteland.at = at;
};
