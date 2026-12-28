// Run with Node.js 22.18+ or 24, without a database or real API credentials.
import assert from "node:assert/strict";
import { test, beforeEach, after } from "node:test";
import { registerHooks } from "node:module";

let attempts = 0;
let creates = 0;
let welcomes = 0;
let hashes = 0;
let lastUser;
let rateResult = true;
let lastRateKey;
let verified = true;
let rateError = false;
let verificationError = false;

// Only external dependencies are mocked. The real POST handler runs unchanged.
globalThis.signupRouteMocks = {
  async rateLimit(key) { attempts++; lastRateKey = key; if (rateError) throw Error(); return { success: rateResult }; },
  async verify() { if (verificationError) throw Error(); return verified; },
  async hash() { hashes++; return "hashed"; },
  async create({ data }) { creates++; lastUser = data; return { id: "1", ...data }; },
  async welcome() { welcomes++; },
};
const modules = {
  bcrypt: "export default {hash: (...args) => globalThis.signupRouteMocks.hash(...args)}",
  "@/lib/prismaDB": "export const prisma = {user:{findUnique: async () => null, create: (...args) => globalThis.signupRouteMocks.create(...args)}}",
  "next/cache": "export const revalidateTag = () => {}",
  "@/lib/rateLimit": "export const rateLimit = (...args) => globalThis.signupRouteMocks.rateLimit(...args)",
  "@/lib/signupProtection": "export const signupRateLimitKey = () => 'signup:test'; export const verifySignupToken = (...args) => globalThis.signupRouteMocks.verify(...args)",
  "@prisma/client": "export const UserRole = {USER:'USER',ADMIN:'ADMIN'}",
  "next/server": "export const NextResponse = Response",
  "@/lib/emailService": "export const sendWelcomeEmail = (...args) => globalThis.signupRouteMocks.welcome(...args)",
};
const hook = registerHooks({
  resolve(specifier, context, nextResolve) {
    if (Object.hasOwn(modules, specifier)) {
      return { url: "data:text/javascript," + encodeURIComponent(modules[specifier]), shortCircuit: true };
    }
    return nextResolve(specifier, context);
  },
});
const { POST } = await import("../src/app/api/register/route.ts");
const oldAdminEmails = process.env.ADMIN_EMAILS;
after(() => {
  hook.deregister();
  delete globalThis.signupRouteMocks;
  if (oldAdminEmails === undefined) delete process.env.ADMIN_EMAILS;
  else process.env.ADMIN_EMAILS = oldAdminEmails;
});
beforeEach(() => {
  attempts = creates = welcomes = hashes = 0;
  rateResult = true;
  lastRateKey = undefined;
  verified = true;
  rateError = verificationError = false;
  lastUser = undefined;
});
const valid = {
  name: "Test User", email: "Test@example.com", password: "Abc12345",
  website_url: "", turnstileToken: "mock-token",
};
function post(body) {
  return POST(new Request("https://www.diagnostore.com/api/register", {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  }));
}
function assertNoSideEffects() {
  assert.equal(creates, 0);
  assert.equal(welcomes, 0);
  assert.equal(hashes, 0);
}
test("direct API calls without token or with filled honeypot are rejected", async () => {
  assert.equal((await post({ ...valid, turnstileToken: undefined })).status, 400);
  assert.equal((await post({ ...valid, website_url: "bot" })).status, 400);
  assert.equal((await post({ ...valid, website_url: undefined })).status, 400);
  assert.equal(attempts, 3);
  assertNoSideEffects();
});
test("invalid inputs and rejected Turnstile are blocked before side effects", async () => {
  assert.equal((await post({ ...valid, password: "bad" })).status, 400);
  verified = false;
  assert.equal((await post(valid)).status, 400);
  assertNoSideEffects();
});
test("existing rate limiter rejects with HTTP 429 and Retry-After", async () => {
  rateResult = false;
  const response = await post(valid);
  assert.equal(response.status, 429);
  assert.equal(response.headers.get("retry-after"), "60");
  assert.equal(lastRateKey, "signup:test");
  assertNoSideEffects();
});
test("dependency outages do not allow account creation", async () => {
  rateError = true;
  assert.equal((await post(valid)).status, 503);
  rateError = false;
  verificationError = true;
  assert.equal((await post(valid)).status, 503);
  assertNoSideEffects();
});
test("valid signup creates only USER even for an ADMIN_EMAILS address", async () => {
  process.env.ADMIN_EMAILS = "test@example.com";
  const response = await post(valid);
  assert.equal(response.status, 200);
  assert.equal(lastUser.role, "USER");
  assert.equal(lastUser.email, "test@example.com");
  assert.equal(creates, 1);
  assert.equal(welcomes, 1);
  assert.equal(hashes, 1);
  assert.deepEqual(await response.json(), {
    user: { id: "1", name: "Test User", email: "test@example.com" },
  });
});
