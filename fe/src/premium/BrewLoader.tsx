import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { sparks } from "microsparks";
import { SPARK_COLORS } from "./colors";
import { SteamWisp } from "./SteamWisp";

const SESSION_KEY = "cafepass-brew-loader";

type Phase = "boot" | "show" | "exit" | "done";

/**
 * First-visit brew curtain: brand mark + steam, then splits open.
 * Once per browser session. Skip with prefers-reduced-motion.
 * Replay: sessionStorage.removeItem("cafepass-brew-loader") then refresh.
 */
export function BrewLoader() {
  const reduced = useReducedMotion();
  const [phase, setPhase] = useState<Phase>("boot");

  useEffect(() => {
    if (reduced) {
      setPhase("done");
      return;
    }
    if (sessionStorage.getItem(SESSION_KEY) === "1") {
      setPhase("done");
      return;
    }
    setPhase("show");
  }, [reduced]);

  useEffect(() => {
    if (phase !== "show") return;
    const t = window.setTimeout(() => setPhase("exit"), 2100);
    return () => window.clearTimeout(t);
  }, [phase]);

  useEffect(() => {
    if (phase !== "exit") return;
    sessionStorage.setItem(SESSION_KEY, "1");
    const x = window.innerWidth / 2;
    const y = window.innerHeight * 0.42;
    sparks.trigger({
      target: { x, y },
      count: 20,
      shape: "circle",
      minSize: 2,
      maxSize: 7,
      minSpeed: 1.4,
      maxSpeed: 4.5,
      gravity: 0.03,
      duration: 0.95,
      colors: [...SPARK_COLORS.cream],
    });
  }, [phase]);

  const open = phase === "show" || phase === "exit";

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          className="brew-loader"
          role="status"
          aria-live="polite"
          aria-label="Brewing Cafe Pass"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
        >
          <motion.div
            className="brew-loader-panel brew-loader-panel--top"
            animate={phase === "exit" ? { y: "-105%" } : { y: 0 }}
            transition={{ duration: 0.75, ease: [0.76, 0, 0.24, 1] }}
          />
          <motion.div
            className="brew-loader-panel brew-loader-panel--bottom"
            animate={phase === "exit" ? { y: "105%" } : { y: 0 }}
            transition={{ duration: 0.75, ease: [0.76, 0, 0.24, 1] }}
            onAnimationComplete={() => {
              if (phase === "exit") setPhase("done");
            }}
          />

          <motion.div
            className="brew-loader-center"
            animate={
              phase === "exit"
                ? { opacity: 0, scale: 0.94, filter: "blur(8px)" }
                : { opacity: 1, scale: 1, filter: "blur(0px)" }
            }
            transition={{ duration: 0.35 }}
          >
            <SteamWisp className="brew-loader-steam" />

            <motion.div
              className="brew-loader-mark"
              initial="hidden"
              animate="show"
              variants={{
                hidden: {},
                show: { transition: { staggerChildren: 0.055, delayChildren: 0.12 } },
              }}
            >
              {"Cafe Pass".split("").map((ch, i) => (
                <motion.span
                  key={`${ch}-${i}`}
                  className={ch === " " ? "brew-loader-space" : undefined}
                  variants={{
                    hidden: { opacity: 0, y: 18 },
                    show: {
                      opacity: 1,
                      y: 0,
                      transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] },
                    },
                  }}
                >
                  {ch === " " ? "\u00a0" : ch}
                </motion.span>
              ))}
            </motion.div>

            <motion.p
              className="brew-loader-tag"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5, duration: 0.4 }}
            >
              Brewing Co.
            </motion.p>

            <div className="brew-loader-bar" aria-hidden="true">
              <motion.span
                initial={{ scaleX: 0 }}
                animate={{ scaleX: phase === "exit" ? 1 : 1 }}
                transition={{ duration: 1.75, ease: [0.4, 0, 0.2, 1], delay: 0.18 }}
              />
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
