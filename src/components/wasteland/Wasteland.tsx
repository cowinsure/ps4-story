"use client";

import dynamic from "next/dynamic";
import StoryShell from "@/components/StoryShell";
import { LOGS, moveWasteland } from "@/wasteland/chapters";
import styles from "./wasteland.module.css";

const WastelandScene = dynamic(() => import("./WastelandScene"), {
  ssr: false,
  loading: () => <p className={styles.loading}>Scanning for signal…</p>,
});

export default function Wasteland() {
  return (
    <StoryShell
      story="wasteland"
      styles={styles}
      chapters={LOGS}
      onMove={moveWasteland}
      scene={<WastelandScene />}
      overlay={<div className={styles.grit} aria-hidden="true" />}
      cta="Carry one home ↓"
      title={
        <>
          <p className={styles.eyebrow}>After the grid went down</p>
          <h1>Last Signal</h1>
          <p className={styles.sub}>A DualShock 4, found in the dust</p>
        </>
      }
    />
  );
}
