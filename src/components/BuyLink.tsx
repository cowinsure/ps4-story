import Link from "next/link";
import { PRODUCT, taka } from "@/fight/product";

/** Every story ends at the same order screen, so the price and checkout live in one place. */
export default function BuyLink({ className, children }: { className?: string; children?: React.ReactNode }) {
  return (
    <Link className={className} href="/fight#buy">
      {children ?? <>Get yours · {taka(PRODUCT.price)}</>}
    </Link>
  );
}
