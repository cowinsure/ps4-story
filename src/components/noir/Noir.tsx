"use client";

import dynamic from "next/dynamic";

import PremiumOffer from "@/components/PremiumOffer";
import { useScrollStory } from "@/lib/story";
import { NOIR } from "@/noir/chapters";
import { moveNoir } from "@/noir/state";
import styles from "./noir.module.css";

const NoirScene = dynamic(() => import("./NoirScene"), {
  ssr: false,
  loading: () => <p className={styles.loading}>Developing the photographs…</p>,
});

export default function Noir() {
  const active = useScrollStory(moveNoir);

  return (
    <div className={styles.page} data-noir>
      <div className={styles.stage}>
        <NoirScene />
        <div className={styles.rain} aria-hidden="true" />
        <div className={styles.grain} aria-hidden="true" />
        <div className={styles.vignette} aria-hidden="true" />
      </div>

      <header className={styles.title}>
        <p className={styles.eyebrow}>A DualShock 4 mystery</p>
        <h1>The Last Save</h1>
        <p className={styles.reel} aria-hidden="true">
          Reel {String(active + 1).padStart(2, "0")} / {String(NOIR.length).padStart(2, "0")}
        </p>
      </header>

      <main className={styles.main}>
        {NOIR.map((c, i) => (
          <section key={c.id} id={c.id} data-chapter className={`${styles.chapter} ${i % 2 ? styles.right : ""}`} aria-labelledby={`${c.id}-t`}>
            <article className={styles.card}>
              <p className={styles.file}>{c.file}</p>
              <h2 id={`${c.id}-t`}>{c.title}</h2>
              {c.lines.map((line) => (
                <p key={line}>{line}</p>
              ))}
              {c.evidence && (
                <dl className={styles.evidence}>
                  {c.evidence.map(([k, v]) => (
                    <div key={k}>
                      <dt>{k}</dt>
                      <dd>{v}</dd>
                    </div>
                  ))}
                </dl>
              )}
              {c.id === "closed" && (
                <>
                  <p className={styles.stamp} aria-hidden="true">
                    Case closed
                  </p>
                  <a className={styles.buy} href="#offer">
                    See the offer ↓
                  </a>
                </>
              )}
            </article>
          </section>
        ))}
        <PremiumOffer className={styles.offer} />
      </main>
    </div>
  );
}
