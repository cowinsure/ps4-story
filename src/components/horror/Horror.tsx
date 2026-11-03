"use client";

import dynamic from "next/dynamic";
import StoryShell from "@/components/StoryShell";
import { SCENES, moveHorror } from "@/horror/chapters";
import styles from "./horror.module.css";

const HorrorScene = dynamic(() => import("./HorrorScene"), {
  ssr: false,
  loading: () => <p className={styles.loading}>▶ PLAY</p>,
});

export default function Horror() {
  return (
    <StoryShell
      story="horror"
      styles={styles}
      chapters={SCENES}
      onMove={moveHorror}
      scene={<HorrorScene />}
      overlay={
        <>
          <div className={styles.noise} aria-hidden="true" />
          <div className={styles.osd} aria-hidden="true">
            <span>▶ PLAY</span>
            <span>SP 0:02:13</span>
          </div>
        </>
      }
      cta="Don't get caught in the dark ↓"
      title={
        <>
          <p className={styles.eyebrow}>A DualShock 4 horror story</p>
          <h1>Low Battery</h1>
          <p className={styles.warning}>Play with the lights on.</p>
        </>
      }
    />
  );
}
