"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { CHAPTERS } from "@/story/chapters";
import { progress } from "@/story/progress";

// WebGL only exists in the browser, so the 3D panel is never prerendered.
const Scene = dynamic(() => import("./Scene"), {
  ssr: false,
  loading: () => <p className="loading">Inking the controller…</p>,
});

export default function Story() {
  const cover = useRef<HTMLElement>(null);
  const beats = useRef<Array<HTMLElement | null>>([]);
  const [active, setActive] = useState(-1);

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
      const coverEl = cover.current;
      progress.cover = coverEl ? window.scrollY < coverEl.offsetHeight * 0.55 : false;
      progress.at = at;
      setActive(progress.cover ? -1 : Math.round(at));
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

  const chapter = active >= 0 ? CHAPTERS[active] : null;
  const action = chapter ? Boolean(chapter.rumble) : false;

  return (
    <div className="comic" style={{ "--bar": chapter?.bar ?? "#111111" } as React.CSSProperties}>
      <div className="stage" aria-hidden={false}>
        <div className={`speed ${action ? "on" : ""}`} aria-hidden="true" />
        <div className="scene-wrap">
          <Scene />
        </div>
        <div className="dots" aria-hidden="true" />
        {chapter && (
          <p key={chapter.id} className={`sfx sfx-${chapter.id}`} aria-hidden="true">
            {chapter.sfx}
          </p>
        )}
        <p className="folio" aria-hidden="true">
          {chapter ? chapter.issue : "Cover"} <span>/ 7</span>
        </p>
      </div>

      <header className="cover" ref={cover}>
        <div className="masthead">
          <p className="issue">
            No. 1 <span>·</span> One night of play
          </p>
          <h1>
            Player
            <br />
            One
          </h1>
          <p className="tagline">The secret life of a DualShock 4</p>
        </div>
        <p className="scroll-cue">Scroll to read</p>
      </header>

      <main>
        {CHAPTERS.map((c, i) => (
          <section
            key={c.id}
            id={c.id}
            ref={(el) => {
              beats.current[i] = el;
            }}
            className={`beat ${c.side}`}
            aria-labelledby={`${c.id}-title`}
          >
            <div className="caption">
              <p className="caption-issue">{c.issue}</p>
              <h2 id={`${c.id}-title`}>{c.title}</h2>
              {c.captions.map((line) => (
                <p key={line}>{line}</p>
              ))}
              {c.facts && (
                <dl className="facts">
                  {c.facts.map(([k, v]) => (
                    <div key={k}>
                      <dt>{k}</dt>
                      <dd>{v}</dd>
                    </div>
                  ))}
                </dl>
              )}
              {c.id === "inside" && (
                <a className="blueprint-link" href="#blueprint">
                  Open the blueprint ↓
                </a>
              )}
            </div>
            {c.id === "inside" && (
              <figure className="blueprint" id="blueprint">
                <figcaption>Blueprint · the teardown, 13 assemblies. Hover a part.</figcaption>
                <iframe src="/anatomy/index.html" title="Interactive teardown of the DualShock 4: hover a part to lift it off the bench mat" loading="lazy" />
              </figure>
            )}
          </section>
        ))}
      </main>

      <footer className="credits">
        <p>
          <strong>Player One</strong> · The 3D controller is the DualShock 4 model, shaded in three ink tones with WebGL. Figures: Sony&apos;s published size,
          weight and battery for the CUH-ZCT2.
        </p>
        <p className="the-end">The End?</p>
      </footer>
    </div>
  );
}
