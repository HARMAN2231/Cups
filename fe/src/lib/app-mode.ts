import { createContext, useContext } from "react";

/**
 * Guest mode: the customer app served under /app to visitors who are not
 * logged in (the "App" tab). Pages read this to skip account-only API calls
 * and to swap account actions for a "Get my pass" login prompt.
 */
export type AppMode = { guest: boolean };

export const AppModeContext = createContext<AppMode>({ guest: false });

/** Customer path ("/home", "/cafes/x", "/plans?y") → guest path under /app. */
export function guestPath(path: string) {
  if (path === "/home" || path.startsWith("/home?") || path.startsWith("/home#")) {
    return `/app${path.slice("/home".length)}`;
  }
  return `/app${path}`;
}

/** Guest path back to the customer path ("/app" → "/home"). */
export function realPath(pathname: string) {
  const rest = pathname.replace(/^\/app/, "");
  return rest === "" || rest === "/" ? "/home" : rest;
}

export function useAppMode() {
  const mode = useContext(AppModeContext);
  return {
    guest: mode.guest,
    to: (path: string) => (mode.guest ? guestPath(path) : path),
  };
}

/** Only allow same-site paths as a post-login destination. */
export function safeNext(value: string | null | undefined) {
  return value && value.startsWith("/") && !value.startsWith("//") ? value : null;
}

/* Where to go after logging in. Kept in sessionStorage (not only the URL) so
   it survives the Gmail round trip through Google, which returns to /home. */
const NEXT_KEY = "cafepass-next";
const NEXT_TTL_MS = 30 * 60_000;

export function rememberNext(path: string) {
  const next = safeNext(path);
  if (!next) return;
  try {
    sessionStorage.setItem(NEXT_KEY, JSON.stringify({ path: next, at: Date.now() }));
  } catch {
    /* storage can be blocked; the ?next= link still works for email login */
  }
}

/** Read and clear the remembered destination (null if none or expired). */
export function takeNext() {
  try {
    const raw = sessionStorage.getItem(NEXT_KEY);
    sessionStorage.removeItem(NEXT_KEY);
    if (!raw) return null;
    const { path, at } = JSON.parse(raw) as { path?: string; at?: number };
    if (!at || Date.now() - at > NEXT_TTL_MS) return null;
    return safeNext(path);
  } catch {
    return null;
  }
}

/** "Get my pass" for guests: customer log in, then on to `next`. */
export function loginTo(next = "/plans") {
  return `/login/customer?next=${encodeURIComponent(next)}`;
}
