import type { StoryProgress } from "@/lib/story";

export const race: StoryProgress = { at: 0 };
export const moveRace = (at: number) => {
  race.at = at;
};
