import { useEffect, useState } from "react";
import { formatCode } from "../lib/format";

const CODE_LIFETIME_MS = 5 * 60_000;
const R = 34;
const CIRC = 2 * Math.PI * R;

/** Tear-off ticket with the six-digit code and a countdown ring. */
export function LiveCode({
  code,
  cafeName,
  cafeArea,
  cups,
  remainingMs,
  onExpired,
}: {
  code: string;
  cafeName: string;
  cafeArea?: string;
  cups?: string;
  remainingMs: number;
  onExpired?: () => void;
}) {
  const [left, setLeft] = useState(remainingMs);

  useEffect(() => {
    setLeft(remainingMs);
  }, [remainingMs]);

  useEffect(() => {
    if (left <= 0) {
      onExpired?.();
      return;
    }
    const id = window.setInterval(() => {
      setLeft((ms) => Math.max(0, ms - 1000));
    }, 1000);
    return () => window.clearInterval(id);
  }, [left > 0]); // eslint-disable-line react-hooks/exhaustive-deps

  const usable = left > 0;
  const minutes = Math.floor(left / 60000);
  const seconds = Math.floor((left % 60000) / 1000)
    .toString()
    .padStart(2, "0");
  const fraction = Math.max(0, Math.min(1, left / CODE_LIFETIME_MS));

  return (
    <div className="relative mx-auto w-full max-w-[440px] overflow-hidden rounded-[32px] border-2 border-espresso bg-foam">
      <div className={`px-6 pb-7 pt-6 text-center ${usable ? "bg-espresso text-foam" : "bg-latte text-mocha"}`}>
        <p className={`text-label uppercase tracking-[0.12em] ${usable ? "text-caramel-light" : ""}`}>
          {cafeName}
          {cafeArea ? ` · ${cafeArea}` : ""}
        </p>
        <p
          className={`mt-3 font-display text-[52px] font-extrabold leading-none tracking-[0.06em] tabular-nums sm:text-[60px] ${
            usable ? "" : "line-through decoration-4"
          }`}
          aria-label={`Code ${code.split("").join(" ")}`}
        >
          {formatCode(code)}
        </p>
        {cups ? (
          <p className={`mt-2.5 text-[13px] ${usable ? "text-foam-muted" : ""}`}>Uses {cups} cups from your pass</p>
        ) : null}
      </div>

      {/* perforation */}
      <div className="relative h-0 border-t-2 border-dashed border-line" aria-hidden="true">
        <span className="absolute -left-[17px] -top-[16px] size-[30px] rounded-full border-2 border-espresso bg-paper" />
        <span className="absolute -right-[17px] -top-[16px] size-[30px] rounded-full border-2 border-espresso bg-paper" />
      </div>

      <div className="flex items-center gap-4 px-6 py-5">
        <div className="relative size-[78px] shrink-0">
          <svg viewBox="0 0 78 78" className="size-full -rotate-90" aria-hidden="true">
            <circle cx="39" cy="39" r={R} fill="none" stroke="#efe4c8" strokeWidth="7" />
            <circle
              cx="39"
              cy="39"
              r={R}
              fill="none"
              stroke="#c26a2e"
              strokeWidth="7"
              strokeLinecap="round"
              strokeDasharray={`${CIRC * fraction} ${CIRC}`}
              style={{ transition: "stroke-dasharray 1s linear" }}
            />
          </svg>
          <span
            className="absolute inset-0 flex items-center justify-center font-display text-[18px] font-extrabold text-espresso tabular-nums"
            role="timer"
            aria-live="off"
          >
            {usable ? `${minutes}:${seconds}` : "0:00"}
          </span>
        </div>
        <p className="text-[14px] leading-snug text-mocha">
          {usable ? (
            <>
              <b className="text-ink">Expires in five minutes.</b> Works only at {cafeName}. A new code cancels this one.
            </>
          ) : (
            <b className="text-ink">This code has expired.</b>
          )}
        </p>
      </div>
    </div>
  );
}
