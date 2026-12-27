import { NextResponse } from "next/server";

// The current checkout uses /api/create-payment-intent and /api/order.
// This legacy route trusted client-side line items and bypassed product/stock validation.
export async function POST() {
  return NextResponse.json({ error: "Please use the current checkout." }, { status: 410 });
}
