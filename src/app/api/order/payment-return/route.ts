import { NextRequest, NextResponse } from "next/server";

// Stripe may append its PaymentIntent client secret to the return URL.
// Redirect before rendering any page or Google tag so those parameters
// never appear in the confirmation page's URL.
export function GET(request: NextRequest) {
  const response = NextResponse.redirect(new URL("/checkout/confirmation", request.url), 303);
  response.headers.set("Cache-Control", "no-store");
  response.headers.set("Referrer-Policy", "no-referrer");
  return response;
}
