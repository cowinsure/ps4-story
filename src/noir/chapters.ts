// "The Last Save": a black-and-white detective case. The light bar is the only colour in the city.

export type NoirShot = {
  /** Camera orbit around the desk in degrees: 0 is the player's side, 180 looks at the light bar. */
  orbit: number;
  height: number;
  distance: number;
  /** Where the camera looks, relative to the controller centre: [x, y, z] in scene units. */
  look: [number, number, number];
};

export type NoirChapter = {
  id: string;
  file: string;
  title: string;
  lines: string[];
  shot: NoirShot;
  /** Light bar brightness, 0 to 1. */
  bar: number;
  evidence?: Array<[string, string]>;
  pressed?: "Triangle" | "Circle" | "Cross" | "Square";
  /** The detective's flashlight on the evidence, 0 to 1. */
  torch?: number;
};

export const LIGHT_BAR = "#3b78ff";

export const NOIR: NoirChapter[] = [
  {
    id: "night",
    file: "Case 0417 · 1:47 a.m.",
    title: "The city was asleep",
    lines: ["Rain on the window. A desk lamp left off.", "And on the desk, the only thing in the room still awake: a small blue glow."],
    shot: { orbit: 30, height: 2.4, distance: 4.2, look: [0, 0, 0] },
    bar: 0.45,
  },
  {
    id: "witness",
    file: "Exhibit A · the witness",
    title: "The light bar never lies",
    lines: ["Blue means Player 1 was here. Red, green and pink mean others.", "It faces the screen, so it saw everything the player saw."],
    shot: { orbit: 180, height: 0.45, distance: 1.9, look: [0, 0.05, -0.35] },
    bar: 1,
    evidence: [["Colour", "Player 1 · blue"], ["Facing", "the screen"]],
  },
  {
    id: "prints",
    file: "Exhibit B · the prints",
    title: "Somebody swiped here",
    lines: ["The touch pad reads two fingers at once, and it clicks when pressed.", "Whoever held this knew exactly where the map was."],
    shot: { orbit: 0, height: 1.7, distance: 1.55, look: [0, 0.2, -0.22] },
    bar: 0.8,
    torch: 0.8,
    evidence: [["Touch pad", "2-point capacitive"], ["Click", "yes"]],
  },
  {
    id: "suspect",
    file: "Exhibit C · the suspect",
    title: "Black. Light. No alibi.",
    lines: ["About 210 grams. 162 by 98 millimetres, 52 deep.", "Rumble motors in both grips. Six-axis motion sensor. It felt every move."],
    shot: { orbit: -45, height: 1.0, distance: 2.6, look: [0, 0, 0] },
    bar: 0.8,
    evidence: [["Weight", "about 210 g"], ["Size", "162 × 52 × 98 mm"], ["Motion", "six-axis"]],
  },
  {
    id: "motive",
    file: "Exhibit D · the motive",
    title: "Worn shiny from use",
    lines: ["Square, triangle, circle, cross. Thousands of presses under each one.", "The motive was never a mystery. It was always one more game."],
    shot: { orbit: 8, height: 1.55, distance: 0.95, look: [0.5, 0.15, -0.21] },
    bar: 0.8,
    torch: 1,
    pressed: "Cross",
  },
  {
    id: "closed",
    file: "Case 0417 · closed",
    title: "I let it go",
    lines: ["No charges. Everyone deserves a controller that remembers them.", "If you're looking for your own, I know a place."],
    shot: { orbit: 0, height: 3.6, distance: 1.2, look: [0, 0, 0] },
    bar: 0.6,
  },
];
