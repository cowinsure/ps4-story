import { BD_PHONE, PAYMENT_METHODS, PRODUCT } from "@/fight/product";

// Takes an order from the fight page. The price comes from PRODUCT, never from the request.
// Orders are only logged for now: connect this to your order store (database, sheet or email) before taking real orders.

type Body = { name?: unknown; phone?: unknown; address?: unknown; quantity?: unknown; payment?: unknown; note?: unknown };

const text = (value: unknown) => (typeof value === "string" ? value.trim() : "");

export async function POST(request: Request) {
  let body: Body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "The order was not sent as JSON." }, { status: 400 });
  }

  const name = text(body.name);
  const phone = text(body.phone).replace(/[\s-]/g, "");
  const address = text(body.address);
  const note = text(body.note).slice(0, 200);
  const quantity = Number(body.quantity);
  const payment = PAYMENT_METHODS.find((method) => method.id === body.payment);

  if (name.length < 2 || name.length > 80) return Response.json({ error: "Enter your full name." }, { status: 400 });
  if (!BD_PHONE.test(phone)) return Response.json({ error: "Enter an 11-digit mobile number, like 01712345678." }, { status: 400 });
  if (address.length < 10 || address.length > 400) return Response.json({ error: "Enter your house, road and area." }, { status: 400 });
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > PRODUCT.maxQuantity)
    return Response.json({ error: `Choose between 1 and ${PRODUCT.maxQuantity} controllers.` }, { status: 400 });
  if (!payment) return Response.json({ error: "Choose a payment method." }, { status: 400 });

  const id = `DS4-${Date.now().toString(36).toUpperCase()}`;
  const total = quantity * PRODUCT.price;
  console.log("order", { id, product: PRODUCT.id, quantity, total, payment: payment.id, name, phone, address, note });

  return Response.json({ id, quantity, total }, { status: 201 });
}
