// The one place that talks to the Order Craft backend and keeps the session.
import { SITE } from "../site.js";

const KEY = "oc-session";
const SESSION_CHANGED = "oc-session-changed"; // the header listens, see Layout.jsx

export const session = {
  get: () => localStorage.getItem(KEY),
  set: (token) => { localStorage.setItem(KEY, token); dispatchEvent(new Event(SESSION_CHANGED)); },
  clear: () => { localStorage.removeItem(KEY); dispatchEvent(new Event(SESSION_CHANGED)); },
};

export const SESSION_OVER = "oc-session-over";

export class ApiError extends Error {
  constructor(code, field) {
    super(code);
    this.code = code;
    this.field = field;
  }
}

/** Answers with the parsed body, or throws an ApiError whose code picks the message shown. */
export async function api(method, path, body) {
  const token = session.get();
  let response;
  try {
    response = await fetch(SITE.apiUrl + path, {
      method,
      credentials: "omit",
      headers: {
        ...(body === undefined ? {} : { "Content-Type": "application/json" }),
        ...(token ? { "X-Customer-Session": token } : {}),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new ApiError("NETWORK");
  }
  if (response.status === 204) return null;
  const data = await response.json().catch(() => null);
  if (response.ok) return data;
  const code = data?.code || "UNKNOWN";
  // Ignore an old answer that arrives after a new sign-in.
  if (code === "CUSTOMER_SESSION_INVALID" && token && token === session.get()) {
    session.clear();
    dispatchEvent(new Event(SESSION_OVER));
  }
  throw new ApiError(code, data?.field);
}

/** Only web addresses may reach src and href: never javascript: or data: from the server. */
export const safeUrl = (url) => (/^https?:\/\//i.test(url || "") ? url : undefined);
