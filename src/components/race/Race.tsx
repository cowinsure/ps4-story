"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef } from "react";
import PremiumOffer from "@/components/PremiumOffer";
import { blendAt, useScrollStory } from "@/lib/story";
import { LAPS } from "@/race/chapters";
import { moveRace, race } from "@/race/state";
import styles from "./race.module.css";

const RaceScene = dynamic(() => import("./RaceScene"), {
  ssr: false,
  loading: () => <p className={styles.loading}>Warming the tyres…</p>,
});

const N = LAPS.length;
const MAX_KMH = 320;

/** The speedometer arc: 240° of sweep from the lower left to the lower right. */
const ARC_START = 150;
const ARC_SWEEP = 240;
function polar(cx: number, cy: number, r: number, deg: number) {
  const a = (deg * Math.PI) / 180;
  return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
}
function arc(r: number, from: number, to: number) {
  const [x0, y0] = polar(60, 60, r, from);
  const [x1, y1] = polar(60, 60, r, to);
  return `M${x0.toFixed(2)} ${y0.toFixed(2)}A${r} ${r} 0 ${to - from > 180 ? 1 : 0} 1 ${x1.toFixed(2)} ${y1.toFixed(2)}`;
}
const TICKS = Array.from({ length: 9 }, (_, i) => {
  const deg = ARC_START + (ARC_SWEEP * i) / 8;
  const [x0, y0] = polar(60, 60, 50, deg);
  const [x1, y1] = polar(60, 60, 44, deg);
  const [lx, ly] = polar(60, 60, 35, deg);
  // rounded so the server and the browser print identical coordinates
  return { d: `M${x0.toFixed(1)} ${y0.toFixed(1)}L${x1.toFixed(1)} ${y1.toFixed(1)}`, label: String(i * 40), at: [lx.toFixed(1), ly.toFixed(1)] };
});

export default function Race() {
  const active = useScrollStory(moveRace);
  const needle = useRef<SVGLineElement>(null);
  const kmh = useRef<HTMLSpanElement>(null);
  const throttle = useRef<HTMLDivElement>(null);
  const brake = useRef<HTMLDivElement>(null);
  const lights = useRef<HTMLDivElement>(null);

  // dash: needle, speed, pedals and the start lights follow the lap every frame without re-rendering
  useEffect(() => {
    let frame = 0;
    const tick = () => {
      const at = race.at;
      const speed = blendAt(at, N, (i) => LAPS[i].speed);
      const deg = ARC_START + (Math.min(speed, MAX_KMH) / MAX_KMH) * ARC_SWEEP;
      const [x, y] = polar(60, 60, 40, deg);
      needle.current?.setAttribute("x2", x.toFixed(2));
      needle.current?.setAttribute("y2", y.toFixed(2));
      const text = String(Math.round(speed));
      if (kmh.current && kmh.current.textContent !== text) kmh.current.textContent = text;
      if (throttle.current) throttle.current.style.transform = `scaleY(${blendAt(at, N, (i) => LAPS[i].throttle).toFixed(3)})`;
      if (brake.current) brake.current.style.transform = `scaleY(${blendAt(at, N, (i) => LAPS[i].brake).toFixed(3)})`;
      // the five start lights come on one by one, then all go out as the launch begins
      const lit = at < 0.15 ? 0 : at < 0.55 ? Math.min(5, Math.floor((at - 0.15) / 0.08) + 1) : 0;
      lights.current?.querySelectorAll("span").forEach((dot, i) => dot.toggleAttribute("data-on", i < lit));
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, []);

  const lap = LAPS[Math.min(N - 1, Math.max(0, active))];

  return (
    <div className={styles.page} data-race>
      <div className={styles.stage}>
        <RaceScene />
        <div className={styles.lines} aria-hidden="true" />
      </div>

      <div className={styles.lights} ref={lights} aria-hidden="true">
        {Array.from({ length: 5 }, (_, i) => (
          <span key={i} />
        ))}
      </div>

      <div className={styles.timing} aria-hidden="true">
        <p className={styles.pos}>
          P1<span>/ 20</span>
        </p>
        <p className={styles.sector}>{lap.sector}</p>
      </div>

      <div className={styles.dash} aria-hidden="true">
        <div className={styles.pedals}>
          <div className={styles.pedal}>
            <div className={styles.pedalTrack}>
              <div ref={brake} className={`${styles.pedalFill} ${styles.brakeFill}`} />
            </div>
            <span>L2</span>
          </div>
          <div className={styles.pedal}>
            <div className={styles.pedalTrack}>
              <div ref={throttle} className={styles.pedalFill} />
            </div>
            <span>R2</span>
          </div>
        </div>
        <svg className={styles.gauge} viewBox="0 0 120 120">
          <path d={arc(50, ARC_START, ARC_START + ARC_SWEEP)} className={styles.gaugeTrack} />
          <path d={arc(50, ARC_START + (ARC_SWEEP * 7) / 8, ARC_START + ARC_SWEEP)} className={styles.gaugeRed} />
          {TICKS.map((tick) => (
            <g key={tick.label}>
              <path d={tick.d} className={styles.gaugeTick} />
              <text x={tick.at[0]} y={tick.at[1]} className={styles.gaugeLabel}>
                {tick.label}
              </text>
            </g>
          ))}
          <line ref={needle} x1="60" y1="60" x2="60" y2="20" className={styles.needle} />
          <circle cx="60" cy="60" r="4" className={styles.hub} />
        </svg>
        <div className={styles.readout}>
          <span ref={kmh} className={styles.kmh}>
            0
          </span>
          <span className={styles.unit}>km/h</span>
          <span className={styles.gear}>{lap.gear}</span>
        </div>
      </div>

      <header className={styles.title}>
        <p className={styles.eyebrow}>DualShock 4 · night race</p>
        <h1>Pole Position</h1>
      </header>

      <main className={styles.main}>
        {LAPS.map((l, i) => (
          <section key={l.id} id={l.id} data-chapter className={`${styles.chapter} ${i % 2 ? styles.right : ""}`} aria-labelledby={`${l.id}-t`}>
            <article className={styles.card}>
              <p className={styles.kicker}>{l.sector}</p>
              <h2 id={`${l.id}-t`}>{l.title}</h2>
              {l.lines.map((line) => (
                <p key={line}>{line}</p>
              ))}
              {l.readout && (
                <dl className={styles.telemetry}>
                  {l.readout.map(([k, v]) => (
                    <div key={k}>
                      <dt>{k}</dt>
                      <dd>{v}</dd>
                    </div>
                  ))}
                </dl>
              )}
              {l.id === "flag" && (
                <a className={styles.cta} href="#offer">
                  Take it home ↓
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
