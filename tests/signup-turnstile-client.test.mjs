import assert from "node:assert/strict";
import { test, after } from "node:test";

const oldKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
let renders = 0;
let removes = 0;
let fail = false;
let scripts = 0;
const mockApi = {
  ready(callback) { callback(); },
  render(container, options) {
    renders++;
    assert.equal(options.action, "signup");
    assert.equal(options["response-field"], false);
    assert.equal(options.retry, "never");
    queueMicrotask(() => fail ? options["error-callback"]() : options.callback("token-" + renders));
    return "widget-" + renders;
  },
  remove() { removes++; },
};
globalThis.window = {
  setTimeout, clearTimeout,
};
globalThis.document = {
  createElement() {
    scripts++;
    return { remove() {} };
  },
  head: {
    appendChild(script) {
      assert.equal(script.src, "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit");
      window.turnstile = mockApi;
      queueMicrotask(() => script.onload());
    },
  },
};
process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY = "mock-invisible-key";
const { requestSignupToken } = await import("../src/components/Auth/Signup/turnstile.ts");
after(() => {
  delete globalThis.window;
  delete globalThis.document;
  if (oldKey === undefined) delete process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
  else process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY = oldKey;
});

test("no script on import; retries create fresh widgets and clean them up", async () => {
  assert.equal(scripts, 0);
  const container = { isConnected: true };
  assert.equal(await requestSignupToken(container), "token-1");
  assert.equal(await requestSignupToken(container), "token-2");
  assert.equal(scripts, 1);
  assert.equal(removes, 2);
  fail = true;
  await assert.rejects(requestSignupToken(container));
  assert.equal(removes, 3);
  fail = false;
  assert.equal(await requestSignupToken(container), "token-4");
  assert.equal(removes, 4);
  await assert.rejects(requestSignupToken({ isConnected: false }));
  assert.equal(renders, 4);
});
