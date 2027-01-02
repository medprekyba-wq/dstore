import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prismaDB";
import { stripe } from "@/lib/stripe";
import { CONFIRMATION_COOKIE, readConfirmationReceipt, verifiedPurchase } from "@/lib/payment-confirmation";

function result(data: object, status = 200) {
  return NextResponse.json(data, { status, headers: { "Cache-Control": "private, no-store" } });
}

export async function GET(request: NextRequest) {
  const receipt = readConfirmationReceipt(request.cookies.get(CONFIRMATION_COOKIE)?.value, process.env.NEXTAUTH_SECRET);
  if (!receipt) return result({ status: "unavailable" }, 404);

  try {
    const order = await prisma.order.findUnique({
      where: { id: receipt.orderId },
      select: { id: true, orderNumber: true, totalAmount: true, paymentMethod: true, paymentStatus: true },
    });
    if (!order) return result({ status: "unavailable" }, 404);

    const intent = await stripe.paymentIntents.retrieve(receipt.intentId);
    if (intent.metadata.orderId !== order.id) return result({ status: "unavailable" }, 404);

    const purchase = verifiedPurchase(order, intent);
    if (purchase) {
      return result({
        status: "paid",
        orderId: order.id,
        purchase,
        // Stripe test orders cannot pollute the live conversion action.
        track: intent.livemode || process.env.CONVERSION_TRACKING_TEST_MODE === "true",
      });
    }
    if (["processing", "requires_action", "requires_confirmation", "requires_capture"].includes(intent.status)) {
      return result({ status: "pending" });
    }
    return result({ status: "unconfirmed" });
  } catch {
    // A temporary Stripe or database problem must not look like a failed payment.
    return result({ status: "pending" }, 503);
  }
}
