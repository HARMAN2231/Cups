import { useEffect, useState, type ReactNode } from "react";
import { Link, useLocation } from "react-router-dom";
import { api, type PassSummary } from "../api";
import { useAuth } from "../auth";
import { formatCups, initials } from "../lib/format";
import { MAX_CUPS_PER_PASS } from "../lib/pass";
import { loginTo, realPath, useAppMode } from "../lib/app-mode";
import { DoodleCup, Icon, Wordmark, type IconName } from "./art";

const items: { href: string; label: string; icon: IconName }[] = [
  { href: "/cafes", label: "Home", icon: "home" },
  { href: "/pass", label: "My Pass", icon: "ticket" },
  { href: "/activity", label: "Activity", icon: "clock" },
  { href: "/profile", label: "Profile", icon: "user" },
];

function isActive(href: string, pathname: string) {
  if (href === "/cafes") return pathname.startsWith("/cafes");
  if (href === "/pass") return pathname.startsWith("/pass") || pathname.startsWith("/code");
  return pathname === href;
}

/**
 * Customer app shell.
 * Phone & tablet: slim top bar + floating pill tab bar.
 * Desktop (lg+): left sidebar with the same items and a live pass card.
 */
export function CustomerFrame({ children }: { children: ReactNode }) {
  const { pathname: rawPath } = useLocation();
  const { user } = useAuth();
  const { guest, to } = useAppMode();
  const [pass, setPass] = useState<PassSummary | null>(null);
  const pathname = guest ? realPath(rawPath) : rawPath;
  const focused = pathname.startsWith("/code");

  useEffect(() => {
    if (guest) return;
    void api
      .getPass()
      .then((res) => setPass(res.pass))
      .catch(() => setPass(null));
  }, [pathname, guest]);

  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[280px_minmax(0,1fr)]">
      {/* Desktop sidebar */}
      <aside className="sticky top-0 hidden h-dvh flex-col gap-8 border-r-[1.5px] border-line bg-latte/70 px-6 py-8 lg:flex">
        <Link to={to("/cafes")} aria-label="Cafe Pass home">
          <Wordmark className="!text-[26px]" />
        </Link>
        <nav aria-label="Primary" className="flex flex-col gap-1.5">
          {items.map((item) => {
            const active = isActive(item.href, pathname);
            return (
              <Link
                key={item.href}
                to={to(item.href)}
                aria-current={active ? "page" : undefined}
                className={`flex h-[52px] items-center gap-3 rounded-full px-4 text-[15px] font-bold transition-colors duration-200 ${
                  active ? "bg-espresso text-foam" : "text-ink hover:bg-paper"
                }`}
              >
                <Icon name={item.icon} />
                {item.label}
              </Link>
            );
          })}
        </nav>
        <div className="mt-auto space-y-4">
          {guest ? <GuestCard /> : null}
          {pass ? <SidebarPass pass={pass} /> : null}
          {guest ? (
            <Link to={loginTo(rawPath === "/app" ? "/cafes" : realPath(rawPath))} className="flex h-12 items-center justify-center rounded-full border-2 border-espresso text-[15px] font-bold text-espresso hover:bg-paper">
              Log in
            </Link>
          ) : (
          <Link to="/profile" className="flex items-center gap-3 rounded-full p-1.5 pr-4 hover:bg-paper">
            <span className="flex size-11 items-center justify-center rounded-full border-2 border-espresso bg-foam font-display text-[15px] font-extrabold text-espresso">
              {initials(user?.name)}
            </span>
            <span className="min-w-0">
              <span className="block truncate text-[14px] font-bold text-ink">{user?.name}</span>
              <span className="block truncate text-[12px] text-mocha">{user?.email}</span>
            </span>
          </Link>
          )}
        </div>
      </aside>

      <div className="min-w-0">
        {/* Phone / tablet top bar */}
        <header className="mx-auto flex h-16 max-w-[640px] items-center justify-between px-5 lg:hidden">
          <Link to={to("/cafes")} aria-label="Cafe Pass home">
            <Wordmark />
          </Link>
          {guest ? (
            <Link
              to={loginTo(realPath(rawPath))}
              className="flex h-11 items-center rounded-full border-2 border-espresso px-4 text-[14px] font-bold text-espresso"
            >
              Log in
            </Link>
          ) : (
            <Link
              to="/profile"
              aria-label="Profile"
              className="flex size-11 items-center justify-center rounded-full border-2 border-espresso bg-foam font-display text-[14px] font-extrabold text-espresso"
            >
              {initials(user?.name)}
            </Link>
          )}
        </header>

        <main
          className={`mx-auto w-full max-w-[640px] px-5 pt-2 lg:max-w-[1120px] lg:px-10 lg:pt-10 ${
            focused ? "pb-12" : "pb-[calc(120px+env(safe-area-inset-bottom))] lg:pb-14"
          }`}
        >
          {children}
        </main>
      </div>

      {focused ? null : <TabBar pathname={pathname} to={to} />}
    </div>
  );
}

function SidebarPass({ pass }: { pass: PassSummary }) {
  if (!pass.active) {
    return (
      <Link to="/pass" className="relative block overflow-hidden rounded-[24px] bg-espresso p-5 text-foam">
        <DoodleCup className="absolute -bottom-3 -right-3 w-24 opacity-90" />
        <p className="text-label uppercase tracking-[0.1em] text-caramel-light">No pass yet</p>
        <p className="mt-1 max-w-[150px] font-display text-[20px] font-extrabold leading-tight">30 cups for ₹2,999</p>
        <p className="mt-3 text-[13px] font-bold underline underline-offset-4">Get a pass</p>
      </Link>
    );
  }
  const left = MAX_CUPS_PER_PASS - pass.cupsUsed;
  return (
    <Link to="/pass" className="relative block overflow-hidden rounded-[24px] bg-espresso p-5 text-foam">
      <DoodleCup className="absolute -bottom-3 -right-3 w-24 opacity-90" />
      <p className="text-label uppercase tracking-[0.1em] text-caramel-light">Your pass</p>
      <p className="mt-1 font-display text-[26px] font-extrabold leading-none">{formatCups(left)} cups</p>
      <p className="mt-1 text-[13px] text-foam-muted">{pass.daysLeft} days left</p>
      <div className="mt-4 h-2 w-[70%] overflow-hidden rounded-full bg-foam/15">
        <span
          className="block h-full rounded-full bg-caramel-light"
          style={{ width: `${Math.max(4, (left / MAX_CUPS_PER_PASS) * 100)}%` }}
        />
      </div>
    </Link>
  );
}

function GuestCard() {
  return (
    <Link to={loginTo("/pass")} className="relative block overflow-hidden rounded-[24px] bg-espresso p-5 text-foam">
      <DoodleCup className="absolute -bottom-3 -right-3 w-24 opacity-90" />
      <p className="text-label uppercase tracking-[0.1em] text-caramel-light">Browsing as a guest</p>
      <p className="mt-1 max-w-[150px] font-display text-[20px] font-extrabold leading-tight">30 cups for ₹2,999</p>
      <p className="mt-3 text-[13px] font-bold underline underline-offset-4">Get my pass</p>
    </Link>
  );
}

function TabBar({ pathname, to }: { pathname: string; to: (path: string) => string }) {
  return (
    <nav
      aria-label="Primary"
      className="fixed inset-x-0 bottom-0 z-30 px-4 pb-[calc(16px+env(safe-area-inset-bottom))] lg:hidden"
    >
      <div className="mx-auto flex h-[72px] max-w-[440px] items-center justify-around rounded-full border-[1.5px] border-line bg-latte/95 px-2 shadow-floating backdrop-blur-md">
        {items.map((item) => {
          const active = isActive(item.href, pathname);
          return (
            <Link
              key={item.href}
              to={to(item.href)}
              aria-label={item.label}
              aria-current={active ? "page" : undefined}
              className={`flex h-[54px] items-center justify-center gap-2 rounded-full transition-all duration-300 ${
                active ? "bg-espresso px-4 text-foam" : "w-[54px] text-ink hover:bg-foam"
              }`}
            >
              <Icon name={item.icon} size={23} />
              {active ? <span className="text-[13px] font-bold">{item.label}</span> : null}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
