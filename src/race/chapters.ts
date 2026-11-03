// "Pole Position": one night lap. L2 and R2 are brake and throttle, the left stick steers, the light bar
// lights the road. Every number on the dash comes from the chapter the reader is on.

export type RaceShot = {
  /** Camera sideways offset, height and distance behind the controller, in scene units. */
  side: number;
  height: number;
  distance: number;
};

export type Lap = {
  id: string;
  sector: string;
  title: string;
  lines: string[];
  /** Road speed in km/h shown on the dash; also sets how fast the track scrolls. */
  speed: number;
  /** R2 and L2 pull, 0 to 1. */
  throttle: number;
  brake: number;
  /** Left stick, -1 (full left) to 1 (full right). */
  steer: number;
  /** Rumble strength, 0 to 1. */
  rumble: number;
  gear: string;
  shot: RaceShot;
  readout?: Array<[string, string]>;
};

export const CYAN = "#19e3ff";
export const SIGNAL = "#ff2a2a";

export const LAPS: Lap[] = [
  {
    id: "grid",
    sector: "Grid · lights",
    title: "Five red lights",
    lines: ["Engines idle. Your right index finger rests on R2.", "Lights out and away we go."],
    speed: 0,
    throttle: 0,
    brake: 0,
    steer: 0,
    rumble: 0.15,
    gear: "N",
    shot: { side: 0.9, height: 0.7, distance: 2.6 },
  },
  {
    id: "launch",
    sector: "Sector 1 · launch",
    title: "Feather the throttle",
    lines: ["R2 is analog. The game reads every millimetre of the pull, not just on or off.", "Squeeze it smoothly off the line, or spin the wheels."],
    speed: 238,
    throttle: 1,
    brake: 0,
    steer: 0,
    rumble: 0.35,
    gear: "6",
    shot: { side: 0, height: 0.75, distance: 3.0 },
    readout: [["R2", "100%"], ["Pull", "analog"]],
  },
  {
    id: "brake",
    sector: "Sector 2 · braking zone",
    title: "Trail the brake",
    lines: ["L2 squeezes like a brake pedal. Half a pull is half the brakes.", "Trail it into the corner and let the car settle."],
    speed: 96,
    throttle: 0,
    brake: 0.8,
    steer: -0.15,
    rumble: 0.2,
    gear: "3",
    shot: { side: -0.6, height: 0.35, distance: 2.1 },
    readout: [["L2", "80%"], ["Gear", "3"]],
  },
  {
    id: "apex",
    sector: "Sector 2 · apex",
    title: "A few degrees of thumb",
    lines: ["The left stick reads two axes. The difference between the apex and the gravel is a few degrees of thumb.", "Hold the line. Unwind the stick as you exit."],
    speed: 142,
    throttle: 0.45,
    brake: 0,
    steer: -0.75,
    rumble: 0.25,
    gear: "4",
    shot: { side: 1.6, height: 1.6, distance: 2.4 },
    readout: [["Stick", "2 axes"], ["Steer", "75% left"]],
  },
  {
    id: "kerb",
    sector: "Sector 3 · kerb",
    title: "You feel the kerb first",
    lines: ["Clip the rumble strip and the motors in both grips tell you before the screen does.", "Left motor heavy, right motor quick. Your palms read the track."],
    speed: 176,
    throttle: 0.8,
    brake: 0,
    steer: 0.35,
    rumble: 1,
    gear: "5",
    shot: { side: -1.0, height: 0.5, distance: 2.2 },
    readout: [["Rumble", "2 motors"]],
  },
  {
    id: "flag",
    sector: "Final lap · flag",
    title: "P1. Chequered flag.",
    lines: ["Flat out down the straight. The light bar is the only headlight you need.", "Pole to flag. Now take it home."],
    speed: 291,
    throttle: 1,
    brake: 0,
    steer: 0,
    rumble: 0.3,
    gear: "7",
    shot: { side: 0, height: 1.3, distance: 3.4 },
  },
];
