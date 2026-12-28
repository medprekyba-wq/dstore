// Run with Node.js 22.18+ or 24: node --test tests/signup-protection.test.mjs
import assert from "node:assert/strict";
import { test, afterEach } from "node:test";
import {
  signupRateLimitKey,
  verifySignupToken,
} from "../src/lib/signupProtection.ts";

const originalFetch = globalThis.fetch;
const originalEnv = { ...process.env };

afterEach(() => {
  globalThis.fetch = originalFetch;
  for (const key of Object.keys(process.env)) {
    if (!(key in originalEnv)) delete process.env[key];
  }
  Object.assign(process.env, originalEnv);
});

function production() {
  Object.assign(process.env, {
    NODE_ENV: "production",
    VERCEL: "1",
    TURNSTILE_SECRET_KEY: "mock-production-secret",
    TURNSTILE_ALLOWED_HOSTNAMES: "diagnostore.com, www.diagnostore.com",
  });
}
function request() {
  return new Request("https://www.diagnostore.com/api/register", {
    headers: {
      "x-vercel-forwarded-for": "203.0.113.8",
      "x-forwarded-for": "198.51.100.1",
      "cf-connecting-ip": "198.51.100.2",
    },
  });
}

test("uses trusted Vercel IP and ignores arbitrary forwarded headers", () => {
  production();
  assert.equal(signupRateLimitKey(request()), "signup:203.0.113.8");
  assert.equal(signupRateLimitKey(new Request(request().url)), "signup:unknown");
  assert.equal(signupRateLimitKey(new Request(request().url, {
    headers: { "x-vercel-forwarded-for": "203.0.113.8, 198.51.100.2" },
  })), "signup:unknown");
});

test("local development uses a stable local bucket", () => {
  process.env.NODE_ENV = "development";
  delete process.env.VERCEL;
  assert.equal(signupRateLimitKey(request()), "signup:unknown");
});

test("valid Turnstile token checks hostname, action and success", async () => {
  production();
  globalThis.fetch = async (url, options) => {
    assert.equal(url, "https://challenges.cloudflare.com/turnstile/v0/siteverify");
    assert.equal(options.body.get("secret"), "mock-production-secret");
    assert.equal(options.body.get("response"), "example-token");
    return Response.json({ success: true, hostname: "www.diagnostore.com", action: "signup" });
  };
  assert.equal(await verifySignupToken("example-token"), true);
  for (const response of [
    { success: true, hostname: "evil.example", action: "signup" },
    { success: true, hostname: "diagnostore.com", action: "contact" },
    { success: true, hostname: "diagnostore.com" },
    { success: false, "error-codes": ["timeout-or-duplicate"] },
    { success: false, "error-codes": ["invalid-input-response"] },
  ]) {
    globalThis.fetch = async () => Response.json(response);
    assert.equal(await verifySignupToken("example-token"), false);
  }
  assert.equal(await verifySignupToken(""), false);
  assert.equal(await verifySignupToken("a".repeat(2049)), false);
});

test("dummy secret only allowed during non-Vercel local development", async () => {
  production();
  process.env.TURNSTILE_SECRET_KEY = "1x0000000000000000000000000000000AA";
  globalThis.fetch = async () => Response.json({ success: true, hostname: "example.com" });
  await assert.rejects(verifySignupToken("dummy"));
  process.env.NODE_ENV = "development";
  await assert.rejects(verifySignupToken("dummy"));
  delete process.env.VERCEL;
  assert.equal(await verifySignupToken("dummy"), true);
});

test("Turnstile outage and missing secrets fail closed", async () => {
  production();
  globalThis.fetch = async () => new Response("outage", { status: 503 });
  await assert.rejects(verifySignupToken("example-token"));
  globalThis.fetch = async () => Response.json({
    success: false, "error-codes": ["internal-error"],
  });
  await assert.rejects(verifySignupToken("example-token"));
  delete process.env.TURNSTILE_SECRET_KEY;
  await assert.rejects(verifySignupToken("example-token"));
});
