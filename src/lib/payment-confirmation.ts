import { createHmac, timingSafeEqual } from "node:crypto";

export const CONFIRMATION_COOKIE = "diagnostore_payment_confirmation";
export const CONFIRMATION_PATH = "/checkout/confirmation";
export const CONFIRMATION_MAX_AGE = 60 * 60;

type Receipt = { orderId: string; intentId: string; expires: number };

function signature(payload: string, secret: string) {
  return createHmac("sha256", secret)
    .update("diagnostore:payment-confirmation:" + payload)
    .digest("base64url");
}

export function createConfirmationReceipt(orderId: string, intentId: string, secret: string, now = Date.now()) {
  const receipt: Receipt = { orderId, intentId, expires: now + CONFIRMATION_MAX_AGE * 1000 };
  const payload = Buffer.from(JSON.stringify(receipt)).toString("base64url");
  return payload + "." + signature(payload, secret);
}

export function readConfirmationReceipt(token: string | undefined, secret: string | undefined, now = Date.now()): Receipt | null {
  if (!token || !secret || token.length > 1024) return null;
  try {
    const [payload, mac, extra] = token.split(".");
    if (!payload || !mac || extra !== undefined) return null;
    const expected = Buffer.from(signature(payload, secret));
    const actual = Buffer.from(mac);
    if (expected.length !== actual.length || !timingSafeEqual(expected, actual)) return null;
    const receipt = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    if (
      typeof receipt.orderId !== "string" || !receipt.orderId ||
      typeof receipt.intentId !== "string" || !receipt.intentId.startsWith("pi_") ||
      typeof receipt.expires !== "number" || receipt.expires <= now
    ) return null;
    return receipt;
  } catch {
    return null;
  }
}

export function verifiedPurchase(
  order: { id: string; orderNumber: number; totalAmount: number; paymentMethod: string; paymentStatus: string },
  intent: { metadata: { orderId?: string }; status: string; currency: string; amount: number; amount_received: number }
) {
  const cents = Math.round(order.totalAmount * 100);
  if (
    order.paymentMethod === "cod" ||
    !["pending", "paid"].includes(order.paymentStatus) ||
    intent.metadata.orderId !== order.id ||
    intent.status !== "succeeded" ||
    intent.currency !== "usd" ||
    !Number.isSafeInteger(cents) || cents <= 0 ||
    intent.amount !== cents || intent.amount_received !== cents
  ) return null;
  return { transaction_id: String(order.orderNumber), value: cents / 100, currency: "USD" as const };
}
