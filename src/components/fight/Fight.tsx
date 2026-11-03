"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { Suspense, useEffect, useRef, useState } from "react";
import { ROUNDS } from "@/fight/rounds";
import { fight } from "@/fight/state";
import { PRODUCT, taka } from "@/fight/product";
import Purchase, { PurchaseFromUrl } from "./Purchase";
import styles from "./fight.module.css";

const Arena = dynamic(() => import("./Arena"), {
  ssr: false,
  loading: () => <p className={styles.loading}>Entering the arena…</p>,
});

const smooth = (t: number) => t * t * (3 - 2 * t);
function blend(at: number, pick: (i: number) => number) {
  const i = Math.min(ROUNDS.length - 2, Math.max(0, Math.floor(at)));
  const t = smooth(Math.min(1, Math.max(0, at - i)));
  return pick(i) + (pick(i + 1) - pick(i)) * t;
}

export default function Fight() {
  const beats = useRef<Array<HTMLElement | null>>([]);
  const bossBar = useRef<HTMLDivElement>(null);
  const meterBar = useRef<HTMLDivElement>(null);
  const timer = useRef<HTMLSpanElement>(null);
  const combo = useRef<HTMLParagraphElement>(null);
  const [active, setActive] = useState(0);
  const [shopping, setShopping] = useState(false);

  // once the order screen is in view, the fight overlays step aside so the form reads cleanly
  useEffect(() => {
    const shop = document.getElementById("buy");
    if (!shop) return;
    const seen = new IntersectionObserver(([entry]) => setShopping(entry.isIntersecting), { threshold: 0.2 });
    seen.observe(shop);
    return () => seen.disconnect();
  }, []);

  // scroll position → which round is on screen
  useEffect(() => {
    let frame = 0;
    const measure = () => {
      frame = 0;
      const mid = window.scrollY + window.innerHeight / 2;
      const centres = beats.current.map((el) => {
        if (!el) return 0;
        const box = el.getBoundingClientRect();
        return box.top + window.scrollY + box.height / 2;
      });
      let at = 0;
      if (mid >= centres[centres.length - 1]) at = centres.length - 1;
      else if (mid > centres[0]) {
        const i = centres.findIndex((c, k) => mid >= c && mid < centres[k + 1]);
        at = i + (mid - centres[i]) / (centres[i + 1] - centres[i]);
      }
      fight.at = at;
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
  }, []);

  // HUD: health, meter, clock and combo count follow the fight every frame, without re-rendering
  useEffect(() => {
    let frame = 0;
    let shownHits = -1;
    let comboStart = 0;
    let lastRound = -1;
    const tick = () => {
      const at = fight.at;
      if (bossBar.current) bossBar.current.style.transform = `scaleX(${blend(at, (i) => ROUNDS[i].boss).toFixed(3)})`;
      if (meterBar.current) meterBar.current.style.transform = `scaleX(${blend(at, (i) => ROUNDS[i].meter).toFixed(3)})`;
      if (timer.current) {
        const left = Math.max(0, Math.round(99 - (at / (ROUNDS.length - 1)) * 92));
        const text = String(left).padStart(2, "0");
        if (timer.current.textContent !== text) timer.current.textContent = text;
      }
      const round = Math.round(at);
      if (round !== lastRound) {
        lastRound = round;
        comboStart = fight.hits;
      }
      const count = fight.hits - comboStart;
      if (combo.current && count !== shownHits) {
        shownHits = count;
        combo.current.textContent = count > 1 ? `${count} HITS` : "";
        combo.current.dataset.on = count > 1 ? "true" : "false";
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, []);

  const round = ROUNDS[Math.min(ROUNDS.length - 1, Math.max(0, active))];

  return (
    <div className={styles.page} data-fight data-shopping={shopping ? "true" : "false"}>
      <div className={styles.arena}>
        <Arena />
      </div>

      <header className={styles.hud} aria-hidden="true">
        <div className={styles.fighter}>
          <p className={styles.tag}>
            <span className={styles.p1}>P1</span> You · DS4
          </p>
          <div className={styles.health}>
            <div className={styles.healthFill} />
          </div>
        </div>
        <p className={styles.clock}>
          <span ref={timer}>99</span>
        </p>
        <div className={`${styles.fighter} ${styles.right}`}>
          <p className={styles.tag}>
            Final Boss <span className={styles.cpu}>CPU</span>
          </p>
          <div className={`${styles.health} ${styles.bossHealth}`}>
            <div ref={bossBar} className={styles.healthFill} />
          </div>
        </div>
      </header>

      <div className={styles.meter} aria-hidden="true">
        <span>Super</span>
        <div className={styles.meterTrack}>
          <div ref={meterBar} className={styles.meterFill} />
        </div>
      </div>
      <p ref={combo} className={styles.combo} aria-hidden="true" data-on="false" />
      <p key={round.id} className={`${styles.banner} ${round.id === "ko" ? styles.ko : ""}`} aria-hidden="true">
        {round.banner}
      </p>

      <main className={styles.rounds}>
        {ROUNDS.map((r, i) => (
          <section
            key={r.id}
            id={r.id}
            ref={(el) => {
              beats.current[i] = el;
            }}
            className={`${styles.round} ${r.side === "right" ? styles.onRight : ""}`}
            aria-labelledby={`${r.id}-title`}
          >
            <article className={styles.card}>
              <p className={styles.kicker}>
                <span>{String(i).padStart(2, "0")}</span> {r.kicker}
              </p>
              <h2 id={`${r.id}-title`}>{r.title}</h2>
              {r.lines.map((line) => (
                <p key={line}>{line}</p>
              ))}
              {r.inputs && (
                <p className={styles.inputs} aria-label={`Input: ${r.inputs.join(" ")}`}>
                  {r.inputs.map((key, k) => (
                    <kbd key={`${key}-${k}`}>{key}</kbd>
                  ))}
                </p>
              )}
              {r.stats && (
                <dl className={styles.stats}>
                  {r.stats.map(([k, v]) => (
                    <div key={k}>
                      <dt>{k}</dt>
                      <dd>{v}</dd>
                    </div>
                  ))}
                </dl>
              )}
              {r.id === "continue" && (
                <a className={styles.cta} href="#buy">
                  Get yours · {taka(PRODUCT.price)}
                </a>
              )}
            </article>
          </section>
        ))}

        {/* the order form reads ?qty from the URL; until it has, it shows a quantity of 1 */}
        <Suspense fallback={<Purchase />}>
          <PurchaseFromUrl />
        </Suspense>
      </main>

      <footer className={styles.footer}>
        <p>
          Specs from Sony&apos;s published figures for the DualShock 4 (CUH-ZCT2). <Link href="/">Read the comic story</Link>
        </p>
      </footer>
    </div>
  );
}
