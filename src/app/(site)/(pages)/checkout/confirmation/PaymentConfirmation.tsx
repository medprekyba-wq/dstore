"use client";

import { sendGTMEvent } from "@next/third-parties/google";
import Link from "next/link";
import { useEffect, useState } from "react";

type Purchase = { transaction_id: string; value: number; currency: "USD" };
type State =
  | { status: "pending" | "unavailable" | "unconfirmed" }
  | { status: "paid"; orderId: string; purchase: Purchase; track: boolean };

// Avoid duplicate pushes when React remounts the client component. Google
// Ads also deduplicates reloads using the same stable transaction ID.
const sentTransactions = new Set<string>();

export default function PaymentConfirmation({ trackingEnabled }: { trackingEnabled: boolean }) {
  const [state, setState] = useState<State>({ status: "pending" });
  const [timedOut, setTimedOut] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    let timer: ReturnType<typeof setTimeout>;
    let attempts = 0;

    async function check() {
      if (controller.signal.aborted) return;
      attempts++;
      try {
        const response = await fetch("/checkout/confirmation/status", {
          cache: "no-store",
          signal: controller.signal,
        });
        const data = await response.json() as State;
        if (controller.signal.aborted) return;
        setState(data);
        if (data.status === "paid") {
          if (trackingEnabled && data.track && !sentTransactions.has(data.purchase.transaction_id)) {
            // GTM must enforce consent before transmitting this custom event.
            // No customer details, product names, or Stripe identifiers are pushed.
            sendGTMEvent({ ecommerce: null });
            sendGTMEvent({ event: "diagnostore_purchase", ecommerce: data.purchase });
            sentTransactions.add(data.purchase.transaction_id);
          }
          return;
        }
        if (data.status !== "pending") return;
      } catch {
        if (controller.signal.aborted) return;
      }
      if (attempts < 20) timer = setTimeout(check, 3000);
      else setTimedOut(true);
    }

    void check();
    return () => {
      controller.abort();
      clearTimeout(timer);
    };
  }, [trackingEnabled]);

  return (
    <main className="bg-gray-2 py-20 px-4">
      <section className="max-w-2xl mx-auto bg-white rounded-xl shadow-1 p-8 text-center">
        <h1 className="text-2xl font-bold text-dark mb-4">
          {state.status === "paid" ? "Payment successful" : "Payment confirmation"}
        </h1>
        <div role="status" aria-live="polite" className="mb-6">
          {state.status === "paid" ? (
            <p>Thank you for your order! Your payment of ${state.purchase.value.toFixed(2)} USD has been confirmed.</p>
          ) : state.status === "pending" ? (
            <p>{timedOut ? "Payment is not yet confirmed. Refresh this page later or contact support before attempting another payment." : "We are verifying your payment. Please wait."}</p>
          ) : (
            <p>We could not confirm your payment from this page. Please check your order or contact support before trying again.</p>
          )}
        </div>
        <div className="flex flex-wrap gap-3 justify-center">
          {state.status === "paid" && <Link className="bg-blue text-white rounded-md px-5 py-3" href={`/order/${state.orderId}`}>View order</Link>}
          {state.status !== "paid" && <Link className="bg-blue text-white rounded-md px-5 py-3" href="/my-account/orders">My orders</Link>}
          <Link className="border border-gray-3 rounded-md px-5 py-3" href="/shop">Continue shopping</Link>
        </div>
      </section>
    </main>
  );
}
