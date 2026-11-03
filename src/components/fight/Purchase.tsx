"use client";

import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { BD_PHONE, PAYMENT_METHODS, PRODUCT, taka, type PaymentMethod } from "@/fight/product";
import { PERKS } from "@/shop/offer";
import styles from "./fight.module.css";

type Status = { kind: "idle" } | { kind: "sending" } | { kind: "done"; id: string; total: number; quantity: number } | { kind: "error"; message: string };
type Errors = Partial<Record<"name" | "phone" | "address", string>>;

/** The order form, starting from the quantity a story asked for with ?qty (the "two for couch co-op" offer). */
export function PurchaseFromUrl() {
  const asked = Number(useSearchParams().get("qty"));
  const quantity = Number.isInteger(asked) && asked >= 1 && asked <= PRODUCT.maxQuantity ? asked : 1;
  return <Purchase initialQuantity={quantity} />;
}

/** `initialQuantity` comes from the page's ?qty, so a story's "two for couch co-op" link opens with 2 selected. */
export default function Purchase({ initialQuantity = 1 }: { initialQuantity?: number }) {
  const [quantity, setQuantity] = useState(initialQuantity);
  const [payment, setPayment] = useState<PaymentMethod>("cod");
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const total = quantity * PRODUCT.price;

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const name = String(form.get("name") ?? "").trim();
    const phone = String(form.get("phone") ?? "").replace(/[\s-]/g, "");
    const address = String(form.get("address") ?? "").trim();
    const next: Errors = {};
    if (name.length < 2) next.name = "Enter your full name.";
    if (!BD_PHONE.test(phone)) next.phone = "Enter an 11-digit mobile number, like 01712345678.";
    if (address.length < 10) next.address = "Enter your house, road and area so the courier can find you.";
    setErrors(next);
    if (Object.keys(next).length) return;

    setStatus({ kind: "sending" });
    try {
      const response = await fetch("/api/order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, phone, address, quantity, payment, note: String(form.get("note") ?? "").trim() }),
      });
      const result = await response.json();
      if (!response.ok) {
        setStatus({ kind: "error", message: result.error ?? "The order could not be placed. Check the details and try again." });
        return;
      }
      setStatus({ kind: "done", id: result.id, total: result.total, quantity: result.quantity });
    } catch {
      setStatus({ kind: "error", message: "No connection to the store. Check your internet and try again." });
    }
  }

  if (status.kind === "done") {
    return (
      <section id="buy" className={styles.buy} aria-live="polite">
        <div className={styles.win}>
          <p className={styles.winBanner}>YOU WIN</p>
          <h2>Order received</h2>
          <p>
            Order <strong>{status.id}</strong> · {status.quantity} × {PRODUCT.name} · <strong>{taka(status.total)}</strong>
          </p>
          <p>We&apos;ll call you to confirm before it ships.</p>
        </div>
      </section>
    );
  }

  return (
    <section id="buy" className={styles.buy} aria-labelledby="buy-title">
      <div className={styles.shop}>
        <div className={styles.product}>
          <p className={styles.kicker}>
            <span>06</span> New challenger
          </p>
          <h2 id="buy-title">{PRODUCT.name}</h2>
          <p className={styles.finish}>{PRODUCT.finish}</p>
          <p className={styles.price}>
            {taka(PRODUCT.price)} <span>each</span>
          </p>
          <ul className={styles.includes}>
            <li>Light bar, touch pad, built-in speaker</li>
            <li>Two rumble motors, six-axis motion sensor</li>
            <li>3.7 V, 1000 mAh rechargeable battery</li>
          </ul>
          <ul className={styles.perks}>
            {PERKS.map((perk) => (
              <li key={perk.title}>
                <strong>{perk.title}</strong> {perk.text}
              </li>
            ))}
          </ul>
        </div>

        <form className={styles.order} onSubmit={submit} noValidate>
          <fieldset className={styles.qty}>
            <legend>Quantity</legend>
            <button type="button" onClick={() => setQuantity((q) => Math.max(1, q - 1))} disabled={quantity <= 1} aria-label="One fewer">
              −
            </button>
            <output id="qty" aria-live="polite">
              {quantity}
            </output>
            <button type="button" onClick={() => setQuantity((q) => Math.min(PRODUCT.maxQuantity, q + 1))} disabled={quantity >= PRODUCT.maxQuantity} aria-label="One more">
              +
            </button>
            <p className={styles.total}>
              Total <strong>{taka(total)}</strong>
            </p>
          </fieldset>

          <label className={styles.field}>
            <span>Full name</span>
            <input id="order-name" name="name" autoComplete="name" required aria-invalid={Boolean(errors.name)} aria-describedby={errors.name ? "err-name" : undefined} />
            {errors.name && <em id="err-name">{errors.name}</em>}
          </label>
          <label className={styles.field}>
            <span>Mobile number</span>
            <input
              id="order-phone"
              name="phone"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              placeholder="01XXXXXXXXX"
              required
              aria-invalid={Boolean(errors.phone)}
              aria-describedby={errors.phone ? "err-phone" : undefined}
            />
            {errors.phone && <em id="err-phone">{errors.phone}</em>}
          </label>
          <label className={styles.field}>
            <span>Delivery address</span>
            <textarea
              id="order-address"
              name="address"
              rows={3}
              autoComplete="street-address"
              required
              aria-invalid={Boolean(errors.address)}
              aria-describedby={errors.address ? "err-address" : undefined}
            />
            {errors.address && <em id="err-address">{errors.address}</em>}
          </label>

          <fieldset className={styles.pay}>
            <legend>Payment</legend>
            {PAYMENT_METHODS.map((method) => (
              <label key={method.id}>
                <input type="radio" id={`pay-${method.id}`} name="payment" value={method.id} checked={payment === method.id} onChange={() => setPayment(method.id)} />
                <span>{method.label}</span>
              </label>
            ))}
          </fieldset>

          <label className={styles.field}>
            <span>Note (optional)</span>
            <input id="order-note" name="note" maxLength={200} />
          </label>

          {status.kind === "error" && (
            <p className={styles.formError} role="alert">
              {status.message}
            </p>
          )}
          <button className={styles.place} type="submit" disabled={status.kind === "sending"}>
            {status.kind === "sending" ? "Placing order…" : `Place order · ${taka(total)}`}
          </button>
        </form>
      </div>
    </section>
  );
}
