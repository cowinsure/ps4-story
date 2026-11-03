// "Stage 01": the controller as the hero of a retro 8-bit run. Rendered at a real low resolution with a
// 16-colour palette (Sweetie 16 by GrafxKid, free to use), so every pixel on screen is a pixel in the scene.

export const PAL = {
  night: "#1a1c2c",
  plum: "#5d275d",
  red: "#b13e53",
  orange: "#ef7d57",
  yellow: "#ffcd75",
  lime: "#a7f070",
  green: "#38b764",
  teal: "#257179",
  navy: "#29366f",
  blue: "#3b5dc9",
  sky: "#41a6f6",
  cyan: "#73eff7",
  white: "#f4f4f4",
  silver: "#94b0c2",
  slate: "#566c86",
  steel: "#333c57",
};

export type Stage = {
  id: string;
  label: string;
  title: string;
  lines: string[];
  /** Camera orbit (degrees), height and distance around the hero. */
  shot: { orbit: number; height: number; distance: number };
  bar: string;
  /** Coins collected by the end of this stage, out of COINS. */
  coins: number;
  score: number;
  /** How high the hero hops, 0 to 1. */
  hop: number;
  /** The boss's presence, 0 to 1. */
  boss: number;
  press?: "Cross" | "Square" | "Triangle" | "Circle";
  power?: Array<[string, string]>;
};

export const COINS = 12;

export const STAGES: Stage[] = [
  {
    id: "start",
    label: "Stage 01-1",
    title: "Press start",
    lines: ["A new save file. Three hearts. One controller.", "Ready, player one?"],
    shot: { orbit: 20, height: 1.1, distance: 4.2 },
    bar: PAL.blue,
    coins: 0,
    score: 0,
    hop: 0,
    boss: 0,
  },
  {
    id: "jump",
    label: "Stage 01-2",
    title: "× to jump",
    lines: ["In a thousand games, × is jump.", "Under the cap is a rubber dome and a carbon pill. One press, one jump."],
    shot: { orbit: -30, height: 0.9, distance: 3.4 },
    bar: PAL.blue,
    coins: 3,
    score: 1200,
    hop: 1,
    boss: 0,
    press: "Cross",
  },
  {
    id: "coins",
    label: "Stage 01-3",
    title: "Collect every coin",
    lines: ["The d-pad is one piece of plastic with four arrows, made for games that need exact steps.", "Up, up, right. The secret coin was behind the wall."],
    shot: { orbit: 35, height: 1.6, distance: 3.6 },
    bar: PAL.cyan,
    coins: 9,
    score: 4650,
    hop: 0.45,
    boss: 0,
    power: [["D-pad", "4 directions"], ["Coins", "9 / 12"]],
  },
  {
    id: "boss",
    label: "Stage 01-4 · Boss",
    title: "The big one",
    lines: ["The boss fills the screen. The light bar turns red.", "L2 and R2 are analog, so a half pull charges half a shot. Pull all the way."],
    shot: { orbit: -55, height: 1.3, distance: 5.2 },
    bar: PAL.red,
    coins: 11,
    score: 9900,
    hop: 0.2,
    boss: 1,
    power: [["L2 · R2", "analog"], ["Light bar", "RGB"]],
  },
  {
    id: "oneup",
    label: "Bonus · 1-UP",
    title: "Extra life",
    lines: ["The built-in battery is 3.7 V, 1000 mAh.", "When it runs low, plug in the USB cable and keep playing while it charges."],
    shot: { orbit: 0, height: 2.2, distance: 3.0 },
    bar: PAL.lime,
    coins: 12,
    score: 12400,
    hop: 0.35,
    boss: 0,
    power: [["Battery", "1000 mAh"], ["Charge", "while you play"]],
  },
  {
    id: "clear",
    label: "Stage clear",
    title: "Stage clear!",
    lines: ["All 12 coins. Boss down. New high score.", "Ready for the next world?"],
    shot: { orbit: 15, height: 1.4, distance: 3.8 },
    bar: PAL.yellow,
    coins: 12,
    score: 15000,
    hop: 0.6,
    boss: 0,
  },
];
