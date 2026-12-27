import { getActiveProductIds, parseProductIds } from "@/lib/product-availability";
import { stripe } from "@/lib/stripe";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const { amount, productIds } = await request.json();

    // USD amount must be a positive integer in cents.
    if (
      typeof amount !== "number" ||
      !Number.isSafeInteger(amount) ||
      amount <= 0
    ) {
      return NextResponse.json(
        { error: "Invalid payment amount" },
        { status: 400 }
      );
    }

    const ids = parseProductIds(productIds);
    if (!ids?.length) {
      return NextResponse.json({ error: "Your cart is empty or invalid" }, { status: 400 });
    }
    if ((await getActiveProductIds(ids)).length !== ids.length) {
      return NextResponse.json({ error: "Your cart contains an unavailable product. Please remove it and try again." }, { status: 409 });
    }

    const paymentIntent = await stripe.paymentIntents.create({
      amount,
      currency: "usd",
      automatic_payment_methods: {
        enabled: true,
      },
    });

    return NextResponse.json({
      clientSecret: paymentIntent.client_secret,
      paymentIntentId: paymentIntent.id,
    });
  } catch (error) {
    console.error("PaymentIntent creation failed:", error);

    return NextResponse.json(
      { error: "Unable to initialize payment" },
      { status: 500 }
    );
  }
}