import { isIP } from "node:net";

// Keep the existing in-memory limiter, with a separate key prefix for signup.
// Only trust the Vercel-provided address when actually running on Vercel.
// Unknown addresses share a conservative bucket rather than trusting a
// caller-controlled forwarding header.
export function signupRateLimitKey(request: Request): string {
  const ip = process.env.VERCEL === "1"
    ? request.headers.get("x-vercel-forwarded-for")?.trim()
    : undefined;
  return `signup:${ip && isIP(ip) ? ip.toLowerCase() : "unknown"}`;
}

export async function verifySignupToken(token: string): Promise<boolean> {
  if (!token || token.length > 2048) return false;
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) throw new Error("Turnstile secret not configured");
  const isTestSecret = /^[123]x0+AA$/.test(secret);
  const localTest =
    isTestSecret && process.env.NODE_ENV === "development" &&
    process.env.VERCEL !== "1";
  // Cloudflare dummy keys are deliberately insecure and must never be enabled
  // on Vercel (including previews) or in a production build.
  if (isTestSecret && !localTest) throw new Error("Turnstile test key not allowed");

  const hostnames = (process.env.TURNSTILE_ALLOWED_HOSTNAMES || "")
    .split(",").map((host) => host.trim().toLowerCase()).filter(Boolean);
  if (!localTest && hostnames.length === 0) {
    throw new Error("Turnstile hostnames not configured");
  }

  const response = await fetch(
    "https://challenges.cloudflare.com/turnstile/v0/siteverify",
    {
      method: "POST",
      body: new URLSearchParams({ secret, response: token }),
      cache: "no-store",
      signal: AbortSignal.timeout(5000),
    }
  );
  if (!response.ok) throw new Error("Turnstile unavailable");
  const result = await response.json();
  if (result.success !== true) {
    if (result["error-codes"]?.some?.((code: string) =>
      ["internal-error", "missing-input-secret", "invalid-input-secret"].includes(code)
    )) throw new Error("Turnstile unavailable or misconfigured");
    return false;
  }
  // Test Siteverify responses use example.com and omit the action.
  if (localTest) return result.hostname === "example.com";
  return typeof result.hostname === "string" &&
    hostnames.includes(result.hostname.toLowerCase()) &&
    result.action === "signup";
}
