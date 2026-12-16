import type { ReactNode } from "react";
import { Link, useLocation } from "react-router-dom";

const items = [
  { href: "/cafes", label: "Explore", icon: CoffeeIcon },
  { href: "/pass", label: "My Pass", icon: TicketIcon },
  { href: "/activity", label: "Activity", icon: ReceiptIcon },
  { href: "/profile", label: "Profile", icon: UserIcon },
];

export function CustomerFrame({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  const focusedCode = pathname.startsWith("/code");
  const wide = pathname.startsWith("/cafes");
  const width = wide ? "max-w-[520px] md:max-w-[840px]" : "max-w-[520px]";

  return (
    <div className="page-shade min-h-dvh">
      <div className="border-b border-border/60 bg-cream text-background">
        <div className={`mx-auto flex h-12 items-center justify-between px-[22px] ${width}`}>
          <Link to="/cafes" className="font-display text-lg font-semibold tracking-[0.04em]">
            Cafe Pass
          </Link>
          <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5e3326]">
            Brewing Co.
          </span>
        </div>
      </div>

      <div
        className={`mx-auto w-full px-[22px] pt-8 ${width} ${
          focusedCode ? "pb-10" : "pb-[calc(72px+28px+env(safe-area-inset-bottom))]"
        }`}
      >
        {children}
      </div>
      {focusedCode ? null : <BottomNav wide={wide} />}
    </div>
  );
}

function BottomNav({ wide }: { wide: boolean }) {
  const { pathname } = useLocation();
  return (
    <nav
      aria-label="Primary"
      className="fixed inset-x-0 bottom-0 z-20 border-t border-border bg-[#1a0f0c]/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md"
    >
      <div className={`mx-auto flex h-[72px] ${wide ? "max-w-[520px] md:max-w-[840px]" : "max-w-[520px]"}`}>
        {items.map((item) => {
          const active =
            item.href === "/cafes"
              ? pathname.startsWith("/cafes")
              : item.href === "/pass"
                ? pathname.startsWith("/pass")
                : pathname === item.href;
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              to={item.href}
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

function ReceiptIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
      <path d="M7 3.5h10v17l-2-1.2-2 1.2-2-1.2-2 1.2-2-1.2V3.5Z" strokeLinejoin="round" />
      <path d="M9.5 8h5M9.5 12h5" strokeLinecap="round" />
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
