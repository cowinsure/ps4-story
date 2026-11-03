// "Final Round": the controller's story told as one fighting-game match.
// Each round sets the camera, the light bar, what the controller does, and what the HUD shows.

export type Shot = {
  /** Camera orbit around the controller, in degrees: 0 looks at the face buttons from the player's side. */
  orbit: number;
  /** Camera height above the arena floor, in scene units. */
  height: number;
  /** Camera distance from the controller. */
  distance: number;
  /** How much the controller leans toward the camera, in radians. */
  tilt: number;
};

export type Round = {
  id: string;
  banner: string;
  kicker: string;
  title: string;
  lines: string[];
  /** Button inputs shown like a move list, e.g. ["↓", "↘", "→", "□"]. */
  inputs?: string[];
  shot: Shot;
  bar: string;
  /** Face buttons hammered in this round, in order. */
  combo?: Array<"Triangle" | "Circle" | "Cross" | "Square">;
  /** Hits per second while the round is on screen; drives sparks, shake and the combo counter. */
  hitRate?: number;
  /** Boss health left when this round is centred, 0 to 1. */
  boss: number;
  /** Super meter, 0 to 1. */
  meter: number;
  side: "left" | "right";
  stats?: Array<[string, string]>;
};

export const P1 = "#2f7bff";
export const BOSS = "#ff2b45";
export const SUPER = "#ffd23f";

export const ROUNDS: Round[] = [
  {
    id: "select",
    banner: "CHOOSE YOUR WEAPON",
    kicker: "Character select",
    title: "One controller. Every fight.",
    lines: ["Before the round starts, you pick what goes in your hands.", "Light enough to hold for hours. Fast enough for frame-perfect inputs."],
    shot: { orbit: 25, height: 0.9, distance: 3.4, tilt: 0.35 },
    bar: P1,
    boss: 1,
    meter: 0,
    side: "left",
    stats: [
      ["Weight", "about 210 g"],
      ["Inputs", "18 buttons, 2 sticks"],
      ["Battery", "1000 mAh"],
      ["Connection", "Bluetooth or USB"],
    ],
  },
  {
    id: "round1",
    banner: "ROUND 1",
    kicker: "Movement",
    title: "Dash in. Read the gap.",
    lines: ["The left stick reads two axes, so a quarter-circle is just a curve your thumb draws.", "Click it down for L3. Every dash, every sidestep, starts here."],
    inputs: ["↓", "↘", "→"],
    shot: { orbit: -35, height: 0.55, distance: 2.4, tilt: 0.7 },
    bar: P1,
    boss: 0.92,
    meter: 0.15,
    side: "right",
  },
  {
    id: "combo",
    banner: "COMBO!",
    kicker: "Face buttons",
    title: "Four buttons. Infinite strings.",
    lines: ["Each press lands on a rubber dome and a carbon contact: short travel, sharp click, no mush.", "Chain them before the boss can block."],
    inputs: ["□", "□", "△", "○"],
    shot: { orbit: 55, height: 0.75, distance: 1.55, tilt: 0.95 },
    bar: P1,
    combo: ["Square", "Square", "Triangle", "Circle"],
    hitRate: 7,
    boss: 0.55,
    meter: 0.6,
    side: "left",
  },
  {
    id: "super",
    banner: "SUPER!",
    kicker: "Triggers",
    title: "Pull both. Unleash it.",
    lines: ["L2 and R2 are analog: the game reads how far you pull, not just whether you did.", "Meter full. Light bar burning. Squeeze."],
    inputs: ["L2", "+", "R2"],
    shot: { orbit: 180, height: 0.35, distance: 2.1, tilt: 0.15 },
    bar: SUPER,
    hitRate: 3,
    boss: 0.2,
    meter: 1,
    side: "right",
  },
  {
    id: "ko",
    banner: "K.O.",
    kicker: "Rumble",
    title: "You feel the last hit land.",
    lines: ["Two rumble motors sit in the grips. The left one spins the heavier weight for the knockout thud.", "The boss goes down. Your palms know before your eyes do."],
    shot: { orbit: 160, height: 1.6, distance: 3.0, tilt: 0.55 },
    bar: BOSS,
    hitRate: 1.5,
    boss: 0,
    meter: 0,
    side: "left",
  },
  {
    id: "continue",
    banner: "CONTINUE?",
    kicker: "Your turn",
    title: "Next match is yours.",
    lines: ["The arena resets. The light bar turns blue again.", "Take this controller into your own fights."],
    shot: { orbit: 0, height: 1.1, distance: 2.9, tilt: 0.85 },
    bar: P1,
    boss: 0,
    meter: 0,
    side: "right",
  },
];
