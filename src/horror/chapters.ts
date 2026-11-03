import type { Shot } from "@/lib/camera";
import type { StoryProgress } from "@/lib/story";

// "Low Battery": PS1-style survival horror. A power cut leaves the controller's light bar as the only
// light in the hallway, and the battery is running down. Unsettling, never gory.

export type Scene = {
  id: string;
  label: string;
  title: string;
  lines: string[];
  facts?: Array<[string, string]>;
  shot: Shot;
  /** Light bar brightness and colour. */
  bar: number;
  barColour: string;
  /** Ceiling lamps, 0 off to 1 on. */
  lamps: number;
  /** The figure at the end of the hall: presence 0 to 1, and how far down the hall it stands. */
  figure: number;
  figureZ: number;
  /** The controller buzzing on the floor, 0 to 1. */
  rumble: number;
};

export const BLUE = "#3b78ff";
export const HURT = "#ff2a2a";

export const SCENES: Scene[] = [
  {
    id: "cut",
    label: "Tape 1 · 02:13 a.m.",
    title: "The power went out",
    lines: ["The TV died mid-game. The ceiling lights flickered and gave up.", "Only one thing in the house is still lit: the controller on the floor."],
    shot: { orbit: 0, height: 1.1, distance: 3.2, look: [0, 0.2, -2] },
    bar: 1,
    barColour: BLUE,
    lamps: 0.15,
    figure: 0,
    figureZ: -14,
    rumble: 0,
  },
  {
    id: "hall",
    label: "Tape 1 · 02:14 a.m.",
    title: "Two metres of light",
    lines: ["You pick it up and hold it out like a torch.", "The light bar reaches about two metres down the hallway. After that, nothing."],
    shot: { orbit: 0, height: 0.45, distance: 1.2, look: [0, 0.35, -6] },
    bar: 1,
    barColour: BLUE,
    lamps: 0,
    figure: 0,
    figureZ: -13,
    rumble: 0,
  },
  {
    id: "buzz",
    label: "Tape 1 · 02:16 a.m.",
    title: "It buzzed. You didn't touch it.",
    lines: ["Both rumble motors kick in, rattling it against the floorboards.", "At the end of the hall, something is standing where nothing stood before."],
    shot: { orbit: 18, height: 0.6, distance: 2.0, look: [0, 0.6, -8] },
    bar: 0.9,
    barColour: BLUE,
    lamps: 0,
    figure: 0.55,
    figureZ: -12,
    rumble: 1,
    facts: [["Rumble", "2 motors"]],
  },
  {
    id: "red",
    label: "Tape 1 · 02:17 a.m.",
    title: "The light turns red",
    lines: ["Games can set the light bar to any colour. Some flicker it with your torch. Some turn it red when you're hurt.", "It's red now."],
    shot: { orbit: -25, height: 0.9, distance: 2.4, look: [0, 0.6, -7] },
    bar: 1,
    barColour: HURT,
    lamps: 0,
    figure: 0.85,
    figureZ: -8.5,
    rumble: 0.4,
    facts: [["Light bar", "any colour"]],
  },
  {
    id: "low",
    label: "Tape 1 · 02:19 a.m.",
    title: "Low battery",
    lines: ["The battery holds 1000 mAh. Not forever.", "The light is fading, and every time it dims, the hallway gets shorter."],
    shot: { orbit: 0, height: 0.5, distance: 1.5, look: [0, 0.5, -5] },
    bar: 0.25,
    barColour: HURT,
    lamps: 0,
    figure: 1,
    figureZ: -4.6,
    rumble: 0.15,
    facts: [["Battery", "3.7 V · 1000 mAh"]],
  },
  {
    id: "plug",
    label: "Tape 1 · 02:20 a.m.",
    title: "Plug it in",
    lines: ["USB cable in. It charges while you play. The lights come back, and the hall is empty again.", "Never get caught in the dark with a controller you can't trust."],
    shot: { orbit: 15, height: 1.3, distance: 3.6, look: [0, 0.4, -3] },
    bar: 1,
    barColour: BLUE,
    lamps: 1,
    figure: 0,
    figureZ: -14,
    rumble: 0,
    facts: [["Charging", "USB, while you play"]],
  },
];

export const horror: StoryProgress = { at: 0 };
export const moveHorror = (at: number) => {
  horror.at = at;
};
