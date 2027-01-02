// Run with Node 22.18+ / 24: node --test scripts/test-payment-confirmation.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { createConfirmationReceipt, readConfirmationReceipt, verifiedPurchase } from "../src/lib/payment-confirmation.ts";

const now = 1000000;
const secret = "local-test-secret";
const receipt = createConfirmationReceipt("order_1", "pi_1", secret, now);
test("signed checkout receipt", () => {
  assert.equal(readConfirmationReceipt(receipt, secret, now)?.orderId, "order_1");
  assert.equal(readConfirmationReceipt(receipt, "wrong", now), null);
  assert.equal(readConfirmationReceipt(receipt + "x", secret, now), null);
  assert.equal(readConfirmationReceipt(receipt, secret, now + 3600000), null);
  assert.equal(readConfirmationReceipt(undefined, secret, now), null);
});
const order = { id: "order_1", orderNumber: 12, totalAmount: 120.5, paymentMethod: "bank", paymentStatus: "pending" };
const intent = { metadata: { orderId: order.id }, status: "succeeded", currency: "usd", amount: 12050, amount_received: 12050 };
test("only confirmed matching USD payments produce a stable purchase", () => {
  assert.deepEqual(verifiedPurchase(order, intent), { transaction_id: "12", value: 120.5, currency: "USD" });
  for (const status of ["processing", "canceled", "requires_payment_method", "requires_action"]) {
    assert.equal(verifiedPurchase(order, { ...intent, status }), null);
  }
  assert.equal(verifiedPurchase(order, { ...intent, currency: "eur" }), null);
  assert.equal(verifiedPurchase(order, { ...intent, amount_received: 10000 }), null);
  assert.equal(verifiedPurchase(order, { ...intent, metadata: { orderId: "other" } }), null);
  assert.equal(verifiedPurchase({ ...order, paymentMethod: "cod" }, intent), null);
  assert.equal(verifiedPurchase({ ...order, paymentStatus: "refunded" }, intent), null);
});
