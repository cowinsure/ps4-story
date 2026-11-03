"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef } from "react";
import PremiumOffer from "@/components/PremiumOffer";
import { blendAt, useScrollStory } from "@/lib/story";
import { COINS, STAGES } from "@/pixel/stages";
import { movePixel, pixel } from "@/pixel/state";
import styles from "./pixel.module.css";

const PixelScene = dynamic(() => import("./PixelScene"), {
  ssr: false,
  loading: () => <p className={styles.loading}>LOADING…</p>,
});

const N = STAGES.length;

export default function Pixel() {
  const active = useScrollStory(movePixel);
  const score = useRef<HTMLSpanElement>(null);
  const coins = useRef<HTMLSpanElement>(null);

  // the score counts up like an arcade cabinet; coins tick over as they're collected
  useEffect(() => {
    let frame = 0;
    let shown = 0;
    const tick = () => {
      const target = Math.round(blendAt(pixel.at, N, (i) => STAGES[i].score) / 50) * 50;
      shown += (target - shown) * 0.12;
      if (Math.abs(target - shown) < 1) shown = target;
      const text = String(Math.round(shown)).padStart(6, "0");
      if (score.current && score.current.textContent !== text) score.current.textContent = text;
      const got = String(Math.floor(blendAt(pixel.at, N, (i) => STAGES[i].coins) + 0.001)).padStart(2, "0");
      if (coins.current && coins.current.textContent !== got) coins.current.textContent = got;
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, []);

  const stage = STAGES[Math.min(N - 1, Math.max(0, active))];

  return (
    <div className={styles.page} data-pixel>
      <div className={styles.stage}>
        <div className={styles.sky} aria-hidden="true" />
        <PixelScene />
        <div className={styles.scanlines} aria-hidden="true" />
      </div>

      <div className={styles.hud} aria-hidden="true">
        <p>
          Score <span ref={score}>000000</span>
        </p>
        <p>
          <span className={styles.coin} /> × <span ref={coins}>00</span>
          <span className={styles.of}>/{COINS}</span>
        </p>
        <p className={styles.world}>{stage.label}</p>
        <p className={styles.hearts}>
          <span />
          <span />
          <span />
        </p>
      </div>

      <header className={styles.title}>
        <p className={styles.small}>DualShock 4</p>
        <h1>Stage 01</h1>
        <p className={styles.blink}>Press start ▼</p>
      </header>

      <main className={styles.main}>
        {STAGES.map((s, i) => (
          <section key={s.id} id={s.id} data-chapter className={`${styles.chapter} ${i % 2 ? styles.right : ""}`} aria-labelledby={`${s.id}-t`}>
            <article className={styles.box}>
              <p className={styles.label}>{s.label}</p>
              <h2 id={`${s.id}-t`}>{s.title}</h2>
              {s.lines.map((line) => (
                <p key={line}>{line}</p>
              ))}
              {s.power && (
                <dl className={styles.power}>
                  {s.power.map(([k, v]) => (
                    <div key={k}>
                      <dt>{k}</dt>
                      <dd>{v}</dd>
                    </div>
                  ))}
                </dl>
              )}
              {s.id === "clear" && (
                <a className={styles.next} href="#offer">
                  ▶ Continue
                </a>
              )}
            </article>
          </section>
        ))}
        <PremiumOffer className={styles.offer} />
      </main>
    </div>
  );
}
