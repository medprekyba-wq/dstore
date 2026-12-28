type TurnstileApi = {
  render: (container: HTMLElement, options: {
    sitekey: string;
    action: string;
    execution: "render";
    "response-field": boolean;
    retry: "never";
    callback: (token: string) => void;
    "error-callback": () => void;
    "expired-callback": () => void;
    "timeout-callback": () => void;
  }) => string;
  remove: (widgetId: string) => void;
};

type TurnstileWindow = Window & {
  turnstile?: TurnstileApi;
  __diagnostoreTurnstileLoaded?: () => void;
};
let scriptPromise: Promise<TurnstileApi> | undefined;
const failure = () => new Error(
  "Unable to verify your registration. Please try again or allow Cloudflare Turnstile in your browser."
);

function loadTurnstile(): Promise<TurnstileApi> {
  const browser = window as TurnstileWindow;
  if (scriptPromise) return scriptPromise;
  if (browser.turnstile) return Promise.resolve(browser.turnstile);

  const promise = new Promise<TurnstileApi>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit&onload=__diagnostoreTurnstileLoaded";
    script.async = true;

    const cleanup = () => {
      window.clearTimeout(timer);
      delete browser.__diagnostoreTurnstileLoaded;
      script.onerror = null;
    };
    const fail = () => {
      cleanup();
      script.remove();
      reject(failure());
    };
    const timer = window.setTimeout(fail, 15000);
    script.onerror = fail;
    // Cloudflare invokes this callback when its asynchronously loaded API is
    // ready. Calling turnstile.ready() on an async script causes a runtime error.
    browser.__diagnostoreTurnstileLoaded = () => {
      const api = browser.turnstile;
      if (!api) { fail(); return; }
      cleanup();
      resolve(api);
    };
    document.head.appendChild(script);
  });
  scriptPromise = promise.catch((error) => {
    scriptPromise = undefined;
    throw error;
  });
  return scriptPromise;
}

// Called only after the visitor submits a valid signup form. A new widget
// generates a fresh single-use token each time, so stale forms can still submit.
export async function requestSignupToken(container: HTMLElement): Promise<string> {
  const sitekey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
  if (!sitekey) throw failure();
  const turnstile = await loadTurnstile();
  if (!container.isConnected) throw failure();

  let widgetId: string | undefined;
  let timer: number | undefined;
  try {
    return await new Promise<string>((resolve, reject) => {
      const fail = () => reject(failure());
      timer = window.setTimeout(fail, 30000);
      widgetId = turnstile.render(container, {
        sitekey,
        action: "signup",
        execution: "render",
        "response-field": false,
        retry: "never",
        callback: (token) => token ? resolve(token) : fail(),
        "error-callback": fail,
        "expired-callback": fail,
        "timeout-callback": fail,
      });
    });
  } finally {
    if (timer !== undefined) window.clearTimeout(timer);
    if (widgetId !== undefined) {
      try { turnstile.remove(widgetId); } catch { /* Already removed. */ }
    }
  }
}
