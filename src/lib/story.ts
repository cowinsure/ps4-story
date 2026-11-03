"use client";

import { useEffect, useRef, useState } from "react";

/** Shared between a story page and its 3D scene: `at` runs from 0 (first chapter centred) to count - 1. */
export type StoryProgress = { at: number };

export const smooth = (t: number) => t * t * (3 - 2 * t);
export const clamp01 = (t: number) => Math.min(1, Math.max(0, t));

/** Blend a number from the chapters either side of the scroll position. */
export function blendAt(at: number, count: number, pick: (i: number) => number) {
  const i = Math.min(count - 2, Math.max(0, Math.floor(at)));
  const t = smooth(clamp01(at - i));
  return pick(i) + (pick(i + 1) - pick(i)) * t;
}

/**
 * Tracks which chapter is centred in the viewport. Chapters are the page's elements marked
 * `data-chapter`, in order. `onMove` gets the continuous position every scroll frame (for the 3D
 * scene); the nearest chapter index comes back as state.
 */
export function useScrollStory(onMove: (at: number) => void) {
  const [active, setActive] = useState(0);

  useEffect(() => {
    let frame = 0;
    const measure = () => {
      frame = 0;
      const sections = [...document.querySelectorAll<HTMLElement>("[data-chapter]")];
      if (sections.length < 2) return;
      const mid = window.scrollY + window.innerHeight / 2;
      const centres = sections.map((el) => {
        const box = el.getBoundingClientRect();
        return box.top + window.scrollY + box.height / 2;
      });
      let at = 0;
      if (mid >= centres[centres.length - 1]) at = centres.length - 1;
      else if (mid > centres[0]) {
        const i = centres.findIndex((c, k) => mid >= c && mid < centres[k + 1]);
        at = i + (mid - centres[i]) / (centres[i + 1] - centres[i]);
      }
      onMove(at);
      setActive(Math.round(at));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };
    measure();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(frame);
    };
  }, [onMove]);

  return active;
}

/** True while the reader asks for reduced motion; read inside frame loops without re-rendering. */
export function useStillRef() {
  const still = useRef(false);
  useEffect(() => {
    const query = matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      still.current = query.matches;
    };
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);
  return still;
}
