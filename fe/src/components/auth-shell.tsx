import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { DoodleCup, Mascot, Wordmark } from "./art";

/** Sign-in / sign-up chrome. Phone: one column. Desktop: espresso art panel + form. */
export function AuthShell({
  title,
  subtitle,
  children,
  footer,
  back = "/",
}: {
  title: ReactNode;
  subtitle?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  back?: string;
}) {
  return (
    <main className="grid min-h-dvh lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <aside className="relative hidden overflow-hidden bg-espresso p-12 text-foam lg:flex lg:flex-col">
        <Wordmark light className="!text-[28px]" />
        <div className="flex flex-1 items-center justify-center">
          <div className="relative">
            <span className="absolute inset-[6%] rounded-full bg-foam/[0.06]" aria-hidden="true" />
            <Mascot className="relative w-[min(420px,32vw)]" body="#fbf6e8" />
          </div>
        </div>
        <p className="max-w-md font-display text-[40px] font-extrabold leading-[1.02] tracking-[-0.02em]">
          Sip daily.
          <br />
          Pay monthly.
        </p>
        <p className="mt-3 max-w-sm text-body text-foam-muted">One pass, 30 cups, six partner cafes across Bengaluru and Mumbai.</p>
        <DoodleCup className="absolute -right-6 top-10 w-28 opacity-30" />
      </aside>

      <div className="mx-auto flex w-full max-w-[480px] flex-col px-6 pb-10 pt-6 lg:justify-center lg:py-12">
        <div className="flex items-center justify-between lg:hidden">
          <Link to={back} aria-label="Back" className="flex size-12 items-center justify-center rounded-full border-[1.5px] border-line bg-latte">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M19 12H5" />
              <path d="M11 6l-6 6 6 6" />
            </svg>
          </Link>
          <DoodleCup stroke="#4b1e1a" className="-mr-2 w-[88px]" />
        </div>
        <Link to={back} className="mb-10 hidden w-fit text-[14px] font-bold text-espresso hover:underline lg:inline-flex">
          ← Back
        </Link>
        <h1 className="mt-2 text-[38px] leading-[1.02] lg:text-[44px]">{title}</h1>
        {subtitle ? <p className="mt-2.5 text-[15px] text-mocha">{subtitle}</p> : null}
        <div className="mt-7">{children}</div>
        {footer ? <div className="mt-6 text-center text-[14px] text-mocha">{footer}</div> : null}
      </div>
    </main>
  );
}
