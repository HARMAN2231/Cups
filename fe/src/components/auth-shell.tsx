import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { PAGE_THEMES } from "../premium/themes";
import { SteamWisp } from "../premium/SteamWisp";

export function AuthShell({
  title,
  children,
  footer,
}: {
  title: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <main className="page-shade grid min-h-dvh lg:grid-cols-2">
      <aside className="relative hidden overflow-hidden lg:block">
        <img
          src={PAGE_THEMES.auth}
          alt=""
          className="absolute inset-0 size-full object-cover"
        />
        <SteamWisp className="z-[1] opacity-80" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0e0605] via-[#0e0605]/55 to-[#0e0605]/25" />
        <div className="absolute inset-x-0 bottom-0 z-[2] p-10">
          <p className="font-display text-4xl font-semibold tracking-[-0.02em] text-cream-deep">
            Cafe Pass
          </p>
          <p className="mt-3 max-w-sm text-body text-text-secondary">
            Brewed with care — one pass across partner cafes near you.
          </p>
        </div>
      </aside>

      <div className="mx-auto flex w-full max-w-[520px] flex-col px-[22px] py-10">
        <div className="flex items-center justify-between gap-3">
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-md border border-accent-soft px-3 py-2 text-text-primary"
          >
            <span className="font-display text-lg font-semibold tracking-[0.04em]">Cafe Pass</span>
          </Link>
          <span className="text-caption uppercase tracking-[0.16em] text-text-secondary">Brewing Co.</span>
        </div>
        <h1 className="mt-8 text-h1 text-cream-deep">{title}</h1>
        <div className="mt-8 rounded-[22px] border border-border/80 bg-surface/90 p-[18px] shadow-card backdrop-blur-sm">
          {children}
        </div>
        {footer ? <div className="mt-8 text-text-secondary">{footer}</div> : null}
      </div>
    </main>
  );
}
