// Scroll position shared between the page and the 3D scene without re-rendering React each frame.
// `at` runs from 0 (top of the first chapter) to CHAPTERS.length - 1 (the last chapter centred).

export const progress = {
  at: 0,
  /** True while the opening cover is still on screen: the light bar stays off until you scroll. */
  cover: true,
};
