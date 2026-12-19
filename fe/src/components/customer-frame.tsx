import { useEffect, type ReactNode } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { loginTo, realPath, takeNext, useAppMode } from "../lib/app-mode";

const items = [
  { href: "/home", label: "Home", icon: HomeIcon, match: (p: string) => p === "/home" || p.startsWith("/home") },
  { href: "/plans", label: "Plans", icon: TicketIcon, match: (p: string) => p.startsWith("/plans") || p.startsWith("/pass") },
  { href: "/cafes", label: "Cafés", icon: CoffeeIcon, match: (p: string) => p.startsWith("/cafes") || p.startsWith("/map") },
  { href: "/profile", label: "Profile", icon: UserIcon, match: (p: string) => p.startsWith("/profile") || p.startsWith("/activity") },
];

export function CustomerFrame({ children }: { children: ReactNode }) {
  const { pathname: rawPath } = useLocation();
  const navigate = useNavigate();
  const { guest, to } = useAppMode();
  const pathname = guest ? realPath(rawPath) : rawPath;
  const focusedCode = pathname.startsWith("/code");

  // After logging in from the App tab (email or Gmail), continue to where they were headed.
  useEffect(() => {
    if (guest) return;
    const next = takeNext();
    if (next && next !== rawPath) navigate(next, { replace: true });
  }, [guest]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="page-shade min-h-dvh">
      {/* Mobile top bar */}
      <div className="border-b border-border/60 bg-cream text-background lg:hidden">
        <div className="mx-auto flex h-12 max-w-[520px] items-center justify-between px-[22px]">
          <Link to={to("/home")} className="font-display text-lg font-semibold tracking-[0.04em]">
            Cups
          </Link>
          {guest ? (
            <Link
              to={loginTo(pathname)}
              className="inline-flex min-h-9 items-center rounded-full bg-[#5e3326] px-3.5 text-[12px] font-semibold text-[#eae3d2]"
            >
              Log in
            </Link>
          ) : (
            <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5e3326]">Brewing Co.</span>
          )}
        </div>
      </div>

      {/* Desktop top nav */}
      <header className="sticky top-0 z-30 hidden border-b border-border/50 bg-[#120a08]/90 backdrop-blur-md lg:block">
        <div className="mx-auto flex h-16 max-w-[1120px] items-center justify-between gap-8 px-8">
          <Link to={to("/home")} className="font-display text-xl font-semibold tracking-[0.04em] text-cream-deep">
            Cups
          </Link>
          <nav aria-label="Primary" className="flex items-center gap-1">
            {items.map((item) => {
              const active = item.match(pathname);
              return (
                <Link
                  key={item.href}
                  to={to(item.href)}
                  aria-current={active ? "page" : undefined}
                  className={`rounded-[12px] px-4 py-2 text-[14px] font-semibold transition-colors ${
                    active ? "bg-accent text-white" : "text-text-secondary hover:bg-surface-muted hover:text-cream-deep"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
          <div className="flex items-center gap-2">
            <Link
              to={to("/map")}
              className="rounded-[12px] border border-border px-4 py-2 text-[13px] font-semibold text-cream-deep hover:border-accent"
            >
              Open map
            </Link>
            {guest ? (
              <Link
                to={loginTo(pathname)}
                className="rounded-[12px] bg-accent px-4 py-2 text-[13px] font-semibold text-white hover:bg-accent-pressed"
              >
                Log in
              </Link>
            ) : null}
          </div>
        </div>
      </header>

      <div
        className={`mx-auto w-full px-[22px] pt-8 lg:max-w-[1120px] lg:px-8 lg:pt-10 ${
          focusedCode ? "pb-10" : "pb-[calc(72px+28px+env(safe-area-inset-bottom))] lg:pb-16"
        }`}
      >
        {children}
      </div>
      {guest ? (
        <p className="sr-only" role="status">
          You are browsing as a guest.
        </p>
      ) : null}
      {focusedCode ? null : <BottomNav pathname={pathname} to={to} />}
    </div>
  );
}

function BottomNav({ pathname, to }: { pathname: string; to: (path: string) => string }) {
  return (
    <nav
      aria-label="Primary"
      className="fixed inset-x-0 bottom-0 z-20 border-t border-border bg-[#1a0f0c]/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md lg:hidden"
    >
      <div className="mx-auto flex h-[72px] max-w-[520px]">
        {items.slice(0, 3).map((item) => {
          const active = item.match(pathname);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              to={to(item.href)}
              aria-current={active ? "page" : undefined}
              className="flex min-h-11 flex-1 flex-col items-center justify-center gap-1 text-text-secondary"
            >
              <span
                className={`flex size-8 items-center justify-center rounded-full ${
                  active ? "bg-accent text-white" : "text-cream-deep"
                }`}
              >
                <Icon />
              </span>
              <span className={`text-[11px] leading-none ${active ? "font-semibold text-cream-deep" : "font-medium"}`}>
                {item.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

function HomeIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
      <path d="M4 11.5 12 5l8 6.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M7 10.5V19h10v-8.5" strokeLinejoin="round" />
    </svg>
  );
}

function CoffeeIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
      <path d="M5 8h11v6a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4V8Z" strokeLinejoin="round" />
      <path d="M16 9h1.5a2.5 2.5 0 0 1 0 5H16" strokeLinecap="round" />
      <path d="M8 4.5c.4.8.4 1.2 0 2M11 4.5c.4.8.4 1.2 0 2" strokeLinecap="round" />
    </svg>
  );
}

function TicketIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
      <path
        d="M4 8a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v2a2 2 0 1 0 0 4v2a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-2a2 2 0 1 0 0-4V8Z"
        strokeLinejoin="round"
      />
      <path d="M12 7v10" strokeDasharray="2 3" />
    </svg>
  );
}

function UserIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
      <circle cx="12" cy="8" r="3" />
      <path d="M6 19.5c1.2-2.4 3.2-3.5 6-3.5s4.8 1.1 6 3.5" strokeLinecap="round" />
    </svg>
  );
}
