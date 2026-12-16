import { motion, useReducedMotion } from "motion/react";
import type { ReactNode } from "react";
import { useLocation } from "react-router-dom";

/** Soft fade/lift when a route mounts. Login sub-routes share one enter key. */
export function PageEnter({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  const reduced = useReducedMotion();
  const enterKey = pathname.startsWith("/login") ? "/login" : pathname;

  if (reduced) return <>{children}</>;

  return (
    <motion.div
      key={enterKey}
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}
