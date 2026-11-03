// What is for sale. The order API recomputes totals from these values, so the page can never set its own price.

export const PRODUCT = {
  id: "ds4-jet-black",
  name: "DualShock 4 Wireless Controller",
  finish: "Jet Black",
  /** Price per controller, in Bangladeshi taka. */
  price: 4999,
  maxQuantity: 10,
};

export const PAYMENT_METHODS = [
  { id: "cod", label: "Cash on delivery" },
  { id: "bkash", label: "bKash" },
  { id: "nagad", label: "Nagad" },
] as const;

export type PaymentMethod = (typeof PAYMENT_METHODS)[number]["id"];

export const taka = (amount: number) => `৳${amount.toLocaleString("en-IN")}`;

/** Bangladeshi mobile number: 01 followed by 9 digits, with an optional +880 or 880 in front. */
export const BD_PHONE = /^(?:\+?880|0)1[3-9]\d{8}$/;
