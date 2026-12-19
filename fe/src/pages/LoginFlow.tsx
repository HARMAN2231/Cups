import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Link, Outlet, useLocation } from "react-router-dom";
import { CafeLoginForm, CustomerLoginForm } from "../components/auth-forms";
import { AuthShell } from "../components/auth-shell";
import { secondaryButtonClass, textLinkClass } from "../components/ui";

const ease = [0.22, 1, 0.36, 1] as const;

function panelMeta(pathname: string, search: string) {
  if (pathname.endsWith("/customer")) {
    return {
      title: "Customer log in",
      footer: (
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <Link to="/login" className={textLinkClass}>
            Back
          </Link>
          <Link to={`/signup${search}`} className={textLinkClass}>
            Create an account
          </Link>
        </div>
      ),
    };
  }
  if (pathname.endsWith("/cafe")) {
    return {
      title: "Cafe desk log in",
      footer: (
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <Link to="/login" className={textLinkClass}>
            Back
          </Link>
          <a href="/api/auth/google/start?role=cafe" className={textLinkClass}>
            New cafe with Gmail
          </a>
        </div>
      ),
    };
  }
  return {
    title: "Log in",
    footer: (
      <Link to="/" className={textLinkClass}>
        Back
      </Link>
    ),
  };
}

/** Shared auth chrome — only the panel crossfades between chooser / customer / cafe. */
export function LoginLayout() {
  const { pathname, search } = useLocation();
  const reduced = useReducedMotion();
  const { title, footer } = panelMeta(pathname, search);

  return (
    <AuthShell
      title={
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={title}
            className="block"
            initial={reduced ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduced ? undefined : { opacity: 0, y: -6 }}
            transition={{ duration: 0.28, ease }}
          >
            {title}
          </motion.span>
        </AnimatePresence>
      }
      footer={footer}
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={pathname}
          initial={reduced ? false : { opacity: 0, x: 14 }}
          animate={{ opacity: 1, x: 0 }}
          exit={reduced ? undefined : { opacity: 0, x: -10 }}
          transition={{ duration: 0.32, ease }}
        >
          <Outlet />
        </motion.div>
      </AnimatePresence>
    </AuthShell>
  );
}

export function LoginChooserPanel() {
  return (
    <div className="space-y-3">
      <Link to="/login/customer" className={secondaryButtonClass}>
        Customer
      </Link>
      <Link to="/login/cafe" className={secondaryButtonClass}>
        Cafe desk
      </Link>
    </div>
  );
}

export function CustomerLoginPanel() {
  return <CustomerLoginForm />;
}

export function CafeLoginPanel() {
  return <CafeLoginForm />;
}
