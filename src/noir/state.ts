import type { StoryProgress } from "@/lib/story";

export const noir: StoryProgress = { at: 0 };
export const moveNoir = (at: number) => {
  noir.at = at;
};
