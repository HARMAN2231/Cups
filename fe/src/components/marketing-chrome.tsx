import { useEffect, useState, type ReactNode } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { Icon, Wordmark } from "./art";

const nav = [
  { to: "/", label: "Home", end: true },
  { to: "/app", label: "App" },
  { to: "/about", label: "How it works" },
  { to: "/contact", label: "Contact" },
];

/** Public pages: sticky header (menu sheet on phones), content, espresso footer. */
export function MarketingChrome({ children, bare = false }: { children: ReactNode; bare?: boolean }) {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => setOpen(false), [pathname]);

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="sticky top-0 z-40 border-b-[1.5px] border-line/70 bg-paper/90 backdrop-blur-md">
        <div className="mx-auto flex h-[72px] max-w-[1200px] items-center justify-between gap-4 px-5 lg:px-10">
          <Link to="/" aria-label="Cafe Pass home">
            <Wordmark />
          </Link>
          <nav aria-label="Main" className="hidden items-center gap-1 md:flex">
            {nav.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `rounded-full px-4 py-2.5 text-[15px] font-semibold transition-colors ${
                    isActive ? "bg-latte text-espresso" : "text-ink hover:text-espresso"
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
          <div className="hidden items-center gap-2 md:flex">
            <Link to="/login" className="rounded-full px-4 py-2.5 text-[15px] font-bold text-espresso hover:bg-latte">
              Log in
            </Link>
            <Link
              to="/start"
              className="inline-flex h-11 items-center gap-2 rounded-full bg-espresso pl-5 pr-1.5 text-[15px] font-bold text-foam hover:bg-espresso-deep"
            >
              Get a pass
              <span className="flex size-8 items-center justify-center rounded-full bg-foam text-espresso">
                <Icon name="arrow" size={16} strokeWidth={2.4} />
              </span>
            </Link>
          </div>
          <button
            type="button"
            className="flex size-12 items-center justify-center rounded-full border-[1.5px] border-line bg-latte text-ink md:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((v) => !v)}
          >
            <Icon name={open ? "close" : "menu"} />
          </button>
        </div>
        {open ? (
          <nav id="mobile-menu" aria-label="Main" className="border-t-[1.5px] border-line bg-paper px-5 pb-6 pt-3 md:hidden">
            <ul className="space-y-1">
              {nav.map((item) => (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    end={item.end}
                    className={({ isActive }) =>
                      `flex h-14 items-center justify-between rounded-[18px] px-4 font-display text-[20px] font-extrabold ${
                        isActive ? "bg-latte text-espresso" : "text-ink"
                      }`
                    }
                  >
                    {item.label}
                    <Icon name="right" size={18} />
                  </NavLink>
                </li>
              ))}
            </ul>
            <div className="mt-4 grid grid-cols-2 gap-2.5">
              <Link to="/login" className="flex h-12 items-center justify-center rounded-full border-2 border-espresso text-[15px] font-bold text-espresso">
                Log in
              </Link>
              <Link to="/start" className="flex h-12 items-center justify-center rounded-full bg-espresso text-[15px] font-bold text-foam">
                Get a pass
              </Link>
            </div>
          </nav>
        ) : null}
      </header>

      <div className={`flex-1 ${bare ? "" : "mx-auto w-full max-w-[1200px] px-5 py-8 lg:px-10 lg:py-14"}`}>{children}</div>

      <footer className="mt-10 bg-espresso text-foam">
        <div className="mx-auto grid max-w-[1200px] gap-8 px-5 py-12 md:grid-cols-[1.3fr_1fr] lg:px-10">
          <div>
            <Wordmark light className="!text-[28px]" />
            <p className="mt-3 max-w-sm text-[14px] text-foam-muted">A monthly coffee pass for daily drinkers across partner cafes in Bengaluru and Mumbai.</p>
          </div>
          <nav aria-label="Footer" className="grid grid-cols-2 gap-x-6 gap-y-3 text-[14px] font-semibold sm:grid-cols-3">
            <Link to="/about" className="hover:text-caramel-light">How it works</Link>
            <Link to="/contact" className="hover:text-caramel-light">Contact</Link>
            <Link to="/start" className="hover:text-caramel-light">Start a pass</Link>
            <Link to="/privacy" className="hover:text-caramel-light">Privacy</Link>
            <Link to="/terms" className="hover:text-caramel-light">Terms</Link>
            <Link to="/login/cafe" className="hover:text-caramel-light">Cafe desk</Link>
          </nav>
        </div>
        <p className="mx-auto max-w-[1200px] border-t border-foam/10 px-5 py-5 text-[12px] text-foam-muted lg:px-10">© 2026 Cafe Pass · Brewing Co.</p>
      </footer>
    </div>
  );
}
