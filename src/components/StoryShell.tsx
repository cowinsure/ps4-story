"use client";

import PremiumOffer from "@/components/PremiumOffer";
import { useScrollStory } from "@/lib/story";

export type ShellChapter = {
  id: string;
  label: string;
  title: string;
  lines: string[];
  facts?: Array<[string, string]>;
};

/**
 * A story's CSS module. The shell uses these classes: page, stage, title, main, chapter, right, card,
 * kicker, facts, cta and offer.
 */
export type ShellStyles = Readonly<Record<string, string>>;

/**
 * The shared frame of a scroll story: a fixed 3D stage, a title screen, one card per chapter scrolling
 * over the stage, and the premium offer at the end. Each story brings its own scene, look and words.
 */
export default function StoryShell({
  story,
  styles,
  chapters,
  scene,
  overlay,
  hud,
  title,
  onMove,
  cta,
}: {
  story: string;
  styles: ShellStyles;
  chapters: ShellChapter[];
  scene: React.ReactNode;
  overlay?: React.ReactNode;
  hud?: (active: number) => React.ReactNode;
  title: React.ReactNode;
  onMove: (at: number) => void;
  cta: string;
}) {
  const active = useScrollStory(onMove);
  const last = chapters.length - 1;

  return (
    <div className={styles.page} data-story={story}>
      <div className={styles.stage}>
        {scene}
        {overlay}
      </div>
      {hud?.(active)}
      <header className={styles.title}>{title}</header>
      <main className={styles.main}>
        {chapters.map((c, i) => (
          <section key={c.id} id={c.id} data-chapter className={`${styles.chapter} ${i % 2 ? styles.right : ""}`} aria-labelledby={`${c.id}-t`}>
            <article className={styles.card}>
              <p className={styles.kicker}>{c.label}</p>
              <h2 id={`${c.id}-t`}>{c.title}</h2>
              {c.lines.map((line) => (
                <p key={line}>{line}</p>
              ))}
              {c.facts && (
                <dl className={styles.facts}>
                  {c.facts.map(([k, v]) => (
                    <div key={k}>
                      <dt>{k}</dt>
                      <dd>{v}</dd>
                    </div>
                  ))}
                </dl>
              )}
              {i === last && (
                <a className={styles.cta} href="#offer">
                  {cta}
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
