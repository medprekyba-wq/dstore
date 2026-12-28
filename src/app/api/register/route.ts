import bcrypt from "bcrypt";
import { prisma } from "@/lib/prismaDB";
import { revalidateTag } from "next/cache";
import { signupRateLimitKey, verifySignupToken } from "@/lib/signupProtection";
import { rateLimit } from "@/lib/rateLimit";
import { UserRole } from "@prisma/client";
import { NextResponse } from "next/server";
import { sendWelcomeEmail } from "@/lib/emailService";

const verificationError = "Registration verification failed. Please try again.";
const unavailable = "Registration is temporarily unavailable. Please try again later.";

export async function POST(request: Request) {
  // Reuse the existing 5 attempts/minute in-memory limiter. This is a
  // best-effort limit per instance, not a distributed Vercel-wide limit.
  try {
    const limitResult = await rateLimit(signupRateLimitKey(request));
    if (!limitResult.success) {
      return new NextResponse("Too many registration attempts. Please try again later.", {
        status: 429,
        headers: { "Retry-After": "60" },
      });
    }
  } catch {
    // Do not continue if the local limiter unexpectedly throws.
    console.error("[REGISTER_POST] Signup rate limiter unavailable");
    return new NextResponse(unavailable, { status: 503 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return new NextResponse("Invalid registration data", { status: 400 });
  }
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return new NextResponse("Invalid registration data", { status: 400 });
  }
  const { name, email, password, website_url, turnstileToken } =
    body as Record<string, unknown>;

  // Missing/non-empty honeypot values and missing/malformed tokens fail closed.
  if (website_url !== "" || typeof turnstileToken !== "string" ||
      !turnstileToken || turnstileToken.length > 2048) {
    return new NextResponse(verificationError, { status: 400 });
  }

  if (typeof name !== "string" || !name.trim() || name.length > 200 ||
      typeof email !== "string" || email.length > 254 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ||
      typeof password !== "string" ||
      !/^(?=.*\d)(?=.*[a-z])(?=.*[A-Z]).{6,}$/.test(password) ||
      Buffer.byteLength(password, "utf8") > 72) {
    return new NextResponse("Invalid registration data. Check your name, email and password (maximum 72 UTF-8 bytes).", { status: 400 });
  }

  try {
    if (!(await verifySignupToken(turnstileToken))) {
      return new NextResponse(verificationError, { status: 400 });
    }
  } catch {
    console.error("[REGISTER_POST] Turnstile verification unavailable");
    return new NextResponse(unavailable, { status: 503 });
  }

  const formattedEmail = email.trim().toLowerCase();

  try {
    const exist = await prisma.user.findUnique({
      where: { email: formattedEmail },
    });

    if (exist) {
      return new NextResponse("Email already exists", { status: 400 });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    // Public signup cannot assign administrative privileges based on an
    // unverified email address. Promote accounts through admin management.
    const user = await prisma.user.create({
      data: {
        name: name.trim(),
        email: formattedEmail,
        password: hashedPassword,
        role: UserRole.USER,
      },
    });
    revalidateTag("users", { expire: 0 });

    // A mail delivery failure must not make an already-created account appear
    // to have failed registration.
    try {
      await sendWelcomeEmail({
        to: user.email!,
        username: user.name || "User",
      });
    } catch {
      console.error("[REGISTER_POST] Welcome email delivery failed");
    }

    return NextResponse.json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (error: unknown) {
    if (error && typeof error === "object" && "code" in error &&
        error.code === "P2002") {
      return new NextResponse("Email already exists", { status: 400 });
    }
    console.error("[REGISTER_POST] Account creation failed");
    return new NextResponse("Internal error", { status: 500 });
  }
}
