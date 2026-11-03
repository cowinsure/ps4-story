// One night of play, told in comic panels. Each chapter sets how the controller is posed,
// what its light bar shows, and which sound effect bursts onto the page.

export type Pose = {
  /** Rotation of the controller in radians: tilt toward the reader, turn, roll. */
  rotation: [number, number, number];
  /** Where the controller sits in the panel, in scene units. */
  position: [number, number, number];
  /** Camera distance: smaller is closer. */
  distance: number;
};

export type Chapter = {
  id: string;
  issue: string;
  title: string;
  captions: string[];
  sfx: string;
  /** Which side of the panel the caption box sits on. */
  side: "left" | "right";
  pose: Pose;
  /** Light bar colour, or null when it is off. */
  bar: string | null;
  /** Face buttons pressed in turn while this chapter is on screen. */
  press?: Array<"Triangle" | "Circle" | "Cross" | "Square">;
  /** Rumble strength, 0 to 1. */
  rumble?: number;
  /** Light bar breathes instead of holding steady. */
  breathe?: boolean;
  facts?: Array<[string, string]>;
};

export const PLAYER_BLUE = "#2f6bff";
export const TENSION_RED = "#ff2a3a";
export const CHARGE_ORANGE = "#ff8a1a";

export const CHAPTERS: Chapter[] = [
  {
    id: "wake",
    issue: "Page 1",
    title: "Late. Dark. One button.",
    captions: ["It's past midnight. The room is dark.", "Your thumb finds the PS button without looking."],
    sfx: "CLICK!",
    side: "left",
    pose: { rotation: [0.32, Math.PI, 0], position: [0, -0.05, 0], distance: 3.1 },
    bar: PLAYER_BLUE,
    facts: [["Light bar", "Player 1 · blue"]],
  },
  {
    id: "grip",
    issue: "Page 2",
    title: "Your hands already know",
    captions: ["The grips fall into your palms.", "Inside each one, a rumble motor waits. The left spins a heavier weight for the deep hits."],
    sfx: "BZZZZT!",
    side: "right",
    pose: { rotation: [0.75, 0.55, 0], position: [0, 0, 0], distance: 2.7 },
    bar: PLAYER_BLUE,
    rumble: 1,
    facts: [["Size", "162 × 52 × 98 mm"], ["Weight", "about 210 g"], ["Rumble", "2 motors"]],
  },
  {
    id: "move",
    issue: "Page 3",
    title: "Thumbs on the sticks",
    captions: ["Each stick reads two axes.", "A millimetre of push becomes a step, a turn, an aim. Push down to click: L3, R3."],
    sfx: "WHOOSH!",
    side: "left",
    pose: { rotation: [1.05, -0.35, 0.05], position: [0.38, -0.12, 0], distance: 1.8 },
    bar: PLAYER_BLUE,
    facts: [["Sticks", "2"], ["Axes", "4"], ["Click", "L3 · R3"]],
  },
  {
    id: "choose",
    issue: "Page 4",
    title: "Four symbols. Every choice.",
    captions: ["Jump. Attack. Talk. Run.", "Under each cap, a rubber dome. Press, and a carbon pill closes a contact on the board."],
    sfx: "TAP! TAP!",
    side: "right",
    pose: { rotation: [1.15, 0.25, 0], position: [-0.42, -0.12, 0], distance: 1.45 },
    bar: PLAYER_BLUE,
    press: ["Triangle", "Circle", "Cross", "Square"],
    facts: [["Face buttons", "△ ○ × □"], ["Since", "1994"]],
  },
  {
    id: "tension",
    issue: "Page 5",
    title: "Hold your breath",
    captions: ["The boss has one hit left. So do you.", "L2 and R2 are analog: the board reads how far you pull. The light bar turns red with you."],
    sfx: "KRAKA-BOOM!",
    side: "left",
    pose: { rotation: [0.12, Math.PI - 0.55, 0.06], position: [0, 0.05, 0], distance: 2.3 },
    bar: TENSION_RED,
    rumble: 0.7,
    facts: [["Triggers", "L2 · R2 analog"], ["Light bar", "RGB"]],
  },
  {
    id: "inside",
    issue: "Page 6",
    title: "What you were holding",
    captions: ["Four screws. Two shells. Thirteen assemblies.", "Here it is, taken apart on the bench."],
    sfx: "SNAP!",
    side: "right",
    pose: { rotation: [1.35, 0, 0], position: [0, 0, 0], distance: 3.4 },
    bar: PLAYER_BLUE,
    facts: [["Battery", "3.7 V · 1000 mAh"], ["Radio", "Bluetooth 2.1 + EDR"], ["Motion", "six-axis"]],
  },
  {
    id: "rest",
    issue: "Page 7",
    title: "One more game. Tomorrow.",
    captions: ["Rest mode. Plug it in.", "The light bar breathes orange while the battery fills. Tomorrow it turns blue again, and you're Player One again."],
    sfx: "zzz…",
    side: "left",
    pose: { rotation: [0.5, Math.PI + 0.4, 0], position: [0.25, 0.05, 0], distance: 3.0 },
    bar: CHARGE_ORANGE,
    breathe: true,
  },
];
