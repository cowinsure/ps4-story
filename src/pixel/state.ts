import type { StoryProgress } from "@/lib/story";

export const pixel: StoryProgress = { at: 0 };
export const movePixel = (at: number) => {
  pixel.at = at;
};
