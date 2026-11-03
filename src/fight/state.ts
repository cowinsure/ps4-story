// Scroll position shared by the fight page and its 3D arena, read every frame without re-rendering React.
// `at` runs from 0 (first round centred) to ROUNDS.length - 1 (last round centred).

export const fight = {
  at: 0,
  /** Seconds since a hit last landed; the arena uses it for sparks, flash and shake. */
  lastHit: -10,
  /** Count of hits that have landed, for the combo counter. */
  hits: 0,
};
