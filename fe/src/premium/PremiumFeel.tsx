import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useLocation } from "react-router-dom";
import { sparks } from "microsparks";
import { BrewLoader } from "./BrewLoader";
import { PageEnter } from "./PageEnter";
import { SPARK_COLORS } from "./colors";
import { SteamWisp } from "./SteamWisp";
import "./premium.css";

type PremiumApi = {
  burstAt: (x: number, y: number, kind?: "soft" | "rich") => void;
};

const PremiumContext = createContext<PremiumApi | null>(null);

export function usePremium() {
  const ctx = useContext(PremiumContext);
  if (!ctx) throw new Error("usePremium requires PremiumFeel");
  return ctx;
}

/** Small, quiet bursts — only for primary actions. */
function fireSparks(x: number, y: number, kind: "soft" | "rich") {
  if (kind === "rich") {
    sparks.trigger({
      target: { x, y },
      count: 10,
      shape: "circle",
      minSize: 2,
      maxSize: 5,
      minSpeed: 1.2,
      maxSpeed: 3.4,
      gravity: 0.05,
      duration: 0.55,
      colors: [...SPARK_COLORS.rich],
    });
    return;
  }

  sparks.trigger({
    target: { x, y },
    count: 6,
    shape: "circle",
    minSize: 1.5,
    maxSize: 4,
    minSpeed: 0.9,
    maxSpeed: 2.6,
    gravity: 0.035,
    duration: 0.5,
    colors: [...SPARK_COLORS.cream],
  });
}

function isPrimaryAction(el: HTMLElement) {
  return el.matches(
    [
      "a.landing-btn-primary",
      "a.landing-cta",
      "button[type='submit']",
      ".btn-primary",
      "[data-spark='rich']",
      "[data-spark='soft']",
    ].join(", "),
  );
}

/** Sitewide premium layer: restrained CTA sparks, page enter, steam, brew loader. */
export function PremiumFeel({ children }: { children: ReactNode }) {
  const location = useLocation();
  const reduced = useReducedMotion();
  const [routeKey, setRouteKey] = useState(0);

  const burstAt = useCallback(
    (x: number, y: number, kind: "soft" | "rich" = "soft") => {
      if (reduced) return;
      fireSparks(x, y, kind);
    },
    [reduced],
  );

  useEffect(() => {
    if (reduced) return;
    // Stay quiet inside the login flow — panel handles its own transition.
    if (location.pathname.startsWith("/login")) return;
    setRouteKey((k) => k + 1);
  }, [location.pathname, reduced]);

  useEffect(() => {
    if (reduced) return;

    function onClick(e: MouseEvent) {
      const target = e.target as HTMLElement | null;
      if (!target) return;
      const interactive = target.closest(
        "a.landing-btn-primary, a.landing-cta, button[type='submit'], .btn-primary, [data-spark]",
      ) as HTMLElement | null;
      if (!interactive) return;
      if (interactive.closest("[data-no-spark]")) return;
      if (!isPrimaryAction(interactive) && !interactive.hasAttribute("data-spark")) return;

      const kind =
        interactive.getAttribute("data-spark") === "soft"
          ? "soft"
          : interactive.matches("a.landing-btn-primary, a.landing-cta, button[type='submit'], .btn-primary, [data-spark='rich']")
            ? "rich"
            : "soft";
      fireSparks(e.clientX, e.clientY, kind);
    }

    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [reduced]);

  const api = useMemo(() => ({ burstAt }), [burstAt]);

  return (
    <PremiumContext.Provider value={api}>
      <BrewLoader />
      <PageEnter>{children}</PageEnter>
      {!reduced && (
        <>
          <SteamWisp variant="corner-br" />
          <AnimatePresence>
            <motion.div
              key={routeKey}
              className="premium-route-veil"
              initial={{ opacity: 0 }}
              animate={{ opacity: [0, 1, 0] }}
              transition={{ duration: 0.4, times: [0, 0.3, 1], ease: "easeOut" }}
              aria-hidden="true"
            />
          </AnimatePresence>
        </>
      )}
    </PremiumContext.Provider>
  );
}
