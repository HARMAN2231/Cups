import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Link, Outlet, useLocation } from "react-router-dom";
import { CafeLoginForm, CustomerLoginForm } from "../components/auth-forms";
import { AuthShell } from "../components/auth-shell";
import { PillLink } from "../components/ui";

const ease = [0.22, 1, 0.36, 1] as const;

function RoleTabs({ active, search }: { active: "customer" | "cafe"; search: string }) {
  const tab = (role: "customer" | "cafe", label: string) => (
    <Link
      to={`/login/${role}${role === "customer" ? search : ""}`}
      replace
      aria-current={active === role ? "page" : undefined}
      className={`flex h-[46px] items-center justify-center rounded-full text-[15px] font-bold transition-colors duration-200 ${
        active === role ? "bg-espresso text-foam" : "text-ink hover:bg-foam"
      }`}
    >
      {label}
    </Link>
  );
  return (
    <nav aria-label="Account type" className="mb-6 grid grid-cols-2 rounded-full border-[1.5px] border-line bg-latte p-[5px]">
      {tab("customer", "Customer")}
      {tab("cafe", "Cafe desk")}
    </nav>
  );
}

/** Shared auth chrome — only the panel crossfades between chooser / customer / cafe. */
export function LoginLayout() {
  const { pathname, search } = useLocation();
  const reduced = useReducedMotion();
  const fromApp = new URLSearchParams(search).has("next");
  const chooser = !pathname.endsWith("/customer") && !pathname.endsWith("/cafe");

  return (
    <AuthShell
      title={chooser ? "Log in" : "Welcome back"}
      subtitle={
        chooser ? "Who's logging in today?" : fromApp ? "Log in or create an account to get your pass." : "Your cup for today is waiting."
      }
      back={fromApp ? "/app" : "/"}
      footer={
        <>
          New here?{" "}
          <Link to={`/signup${search}`} className="font-bold text-espresso underline-offset-4 hover:underline">
            Create an account
          </Link>
        </>
      }
    >
      {chooser ? null : <RoleTabs active={pathname.endsWith("/cafe") ? "cafe" : "customer"} search={search} />}
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={pathname}
          initial={reduced ? false : { opacity: 0, x: 14 }}
          animate={{ opacity: 1, x: 0 }}
          exit={reduced ? undefined : { opacity: 0, x: -10 }}
          transition={{ duration: 0.28, ease }}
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
      <PillLink to="/login/customer" icon="user">
        I'm a customer
      </PillLink>
      <PillLink to="/login/cafe" variant="secondary" icon="store">
        I run a cafe desk
      </PillLink>
    </div>
  );
}

export function CustomerLoginPanel() {
  return <CustomerLoginForm />;
}

export function CafeLoginPanel() {
  return <CafeLoginForm />;
}
