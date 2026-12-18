import { createContext, useContext } from "react";

/**
 * Guest mode: the customer app rendered under /app for people who are not
 * logged in. Pages read this to skip account-only calls and to swap
 * account actions for a "Get my pass" login prompt.
 */
export type AppMode = { guest: boolean };

export const AppModeContext = createContext<AppMode>({ guest: false });

/** Map a customer-app path ("/cafes", "/cafes/x", "/pass") to the guest tree when browsing as a guest. */
export function guestPath(path: string) {
  if (path === "/cafes" || path.startsWith("/cafes?")) return `/app${path.slice("/cafes".length)}`;
  return `/app${path}`;
}

/** Guest path back to the real customer path ("/app" → "/cafes"). */
export function realPath(pathname: string) {
  const rest = pathname.replace(/^\/app/, "");
  return rest === "" || rest === "/" ? "/cafes" : rest;
}

export function useAppMode() {
  const mode = useContext(AppModeContext);
  return {
    guest: mode.guest,
    to: (path: string) => (mode.guest ? guestPath(path) : path),
  };
}

/** Customer log in, returning to `next` afterwards. */
export function loginTo(next = "/pass") {
  return `/login/customer?next=${encodeURIComponent(next)}`;
}

/** Only allow same-site paths as a post-login destination. */
export function safeNext(value: string | null) {
  return value && value.startsWith("/") && !value.startsWith("//") ? value : null;
}
