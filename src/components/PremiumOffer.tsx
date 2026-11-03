import Link from "next/link";
import { PRODUCT, taka } from "@/fight/product";
import { CHECKS, PERKS, PROMISE } from "@/shop/offer";
import styles from "./premium-offer.module.css";

/**
 * The closing sales section every story ends on. It takes its colours and display face from the story
 * through CSS variables (--offer-bg, --offer-panel, --offer-ink, --offer-muted, --offer-line, --offer-accent,
 * --offer-on-accent, --offer-display), so it reads as part of that story's world.
 */
export default function PremiumOffer({ id = "offer", className }: { id?: string; className?: string }) {
  return (
    <section id={id} className={`${styles.offer} ${className ?? ""}`} aria-labelledby={`${id}-title`}>
      <div className={styles.inner}>
        <div className={styles.pitch}>
          <p className={styles.eyebrow}>{PROMISE.eyebrow}</p>
          <h2 id={`${id}-title`}>{PROMISE.headline}</h2>
          <p className={styles.body}>{PROMISE.body}</p>
          <div className={styles.buy}>
            <p className={styles.price}>
              {taka(PRODUCT.price)} <span>each</span>
            </p>
            <p className={styles.product}>
              {PRODUCT.name} · {PRODUCT.finish}
            </p>
            <div className={styles.actions}>
              <Link className={styles.primary} href="/fight#buy">
                Order now
              </Link>
              <Link className={styles.secondary} href="/fight?qty=2#buy">
                Two for couch co-op · {taka(PRODUCT.price * 2)}
              </Link>
            </div>
          </div>
        </div>

        <ul className={styles.perks}>
          {PERKS.map((perk) => (
            <li key={perk.title}>
              <strong>{perk.title}</strong>
              <span>{perk.text}</span>
            </li>
          ))}
        </ul>

        <div className={styles.checks}>
          <h3>The {CHECKS.length}-point check every controller passes</h3>
          <ul>
            {CHECKS.map((check) => (
              <li key={check}>{check}</li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
