import type { ReactNode } from "react";
import { Link, NavLink } from "react-router-dom";

const nav = [
  { to: "/", label: "Home", end: true },
  { to: "/about", label: "About" },
  { to: "/contact", label: "Contact" },
  { to: "/start", label: "Pass" },
];

export function MarketingChrome({ children }: { children: ReactNode }) {
  return (
    <div className="marketing min-h-dvh">
      <header className="marketing-topbar">
        <nav className="marketing-nav" aria-label="Marketing">
          <ul>
            {nav.map((item) => (
              <li key={item.to}>
                <NavLink to={item.to} end={item.end} className={({ isActive }) => (isActive ? "is-active" : undefined)}>
                  {item.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <Link to="/" className="marketing-brand" aria-label="Cafe Pass home">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path
              d="M6 9h9v6a3.5 3.5 0 0 1-3.5 3.5h-2A3.5 3.5 0 0 1 6 15V9Z"
              stroke="#5E3326"
              strokeWidth="1.6"
            />
            <path d="M15 10.5h1.8a2.2 2.2 0 0 1 0 4.4H15" stroke="#5E3326" strokeWidth="1.6" />
            <path
              d="M8 5.5c.5 1 .5 1.6 0 2.5M11 5.5c.5 1 .5 1.6 0 2.5"
              stroke="#5E3326"
              strokeWidth="1.4"
              strokeLinecap="round"
            />
          </svg>
          <div>
            <strong>Cafe Pass</strong>
            <span>Brewing Co.</span>
          </div>
        </Link>
      </header>

      <div className="page-shade marketing-body">{children}</div>

      <footer className="marketing-footer">
        <div className="marketing-footer-inner">
          <div>
            <p className="font-display text-2xl font-semibold tracking-[-0.02em] text-cream-deep">Cafe Pass</p>
            <p className="mt-2 max-w-sm text-body-small text-text-secondary">
              A monthly coffee pass for daily drinkers across partner cafes.
            </p>
          </div>
          <div className="marketing-footer-links">
            <Link to="/about">About</Link>
            <Link to="/contact">Contact</Link>
            <Link to="/privacy">Privacy</Link>
            <Link to="/terms">Terms</Link>
            <Link to="/start">Start a pass</Link>
          </div>
        </div>
        <p className="marketing-footer-copy">© 2026 Cafe Pass · Brewing Co.</p>
      </footer>
    </div>
  );
}
