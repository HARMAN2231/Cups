import type { ReactNode } from "react";

/* ── Stroke icons (24-unit grid) ─────────────────────────────── */

const ICONS: Record<string, ReactNode> = {
  home: <path d="M4 11l8-7 8 7v8.5a1.5 1.5 0 0 1-1.5 1.5H15v-6H9v6H5.5A1.5 1.5 0 0 1 4 19.5z" />,
  ticket: (
    <>
      <path d="M4 7h16v3a2 2 0 0 0 0 4v3H4v-3a2 2 0 0 0 0-4z" />
      <path d="M14 7.5v9" strokeDasharray="2 2.2" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="8" />
      <path d="M12 8v4l2.8 1.8" />
    </>
  ),
  user: (
    <>
      <circle cx="12" cy="8.5" r="3.8" />
      <path d="M4.5 20c1.4-3.6 4.4-5.5 7.5-5.5s6.1 1.9 7.5 5.5" />
    </>
  ),
  bell: (
    <>
      <path d="M6.5 16v-4.5a5.5 5.5 0 0 1 11 0V16l1.8 2H4.7z" />
      <path d="M10 20.5a2 2 0 0 0 4 0" />
    </>
  ),
  search: (
    <>
      <circle cx="11" cy="11" r="6.5" />
      <path d="M20 20l-4.3-4.3" />
    </>
  ),
  arrow: (
    <>
      <path d="M5 12h14" />
      <path d="M13 6l6 6-6 6" />
    </>
  ),
  back: (
    <>
      <path d="M19 12H5" />
      <path d="M11 6l-6 6 6 6" />
    </>
  ),
  pin: (
    <>
      <path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z" />
      <circle cx="12" cy="10" r="2.3" />
    </>
  ),
  cup: (
    <>
      <path d="M5 8.5h11.5v5.5a5 5 0 0 1-5 5h-1.5a5 5 0 0 1-5-5z" />
      <path d="M16.5 10.5h1.3a2.4 2.4 0 0 1 0 4.8h-1.3" />
      <path d="M9 3.5c-.8 1 .8 1.8 0 2.8M12.5 3.5c-.8 1 .8 1.8 0 2.8" />
    </>
  ),
  check: <path d="M5 12.5l4.2 4.2L19 7" />,
  right: <path d="M10 6l6 6-6 6" />,
  sun: (
    <>
      <circle cx="12" cy="12" r="3.6" />
      <path d="M12 3.5v2M12 18.5v2M3.5 12h2M18.5 12h2M6 6l1.4 1.4M16.6 16.6L18 18M6 18l1.4-1.4M16.6 7.4L18 6" />
    </>
  ),
  info: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 11v5M12 8v.01" />
    </>
  ),
  spark: <path d="M12 4l1.6 4.8L18.5 10.5l-4.9 1.7L12 17l-1.6-4.8-4.9-1.7 4.9-1.7z" />,
  lock: (
    <>
      <rect x="5.5" y="10.5" width="13" height="9" rx="2.5" />
      <path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5" />
    </>
  ),
  logout: (
    <>
      <path d="M14 5h3.5A1.5 1.5 0 0 1 19 6.5v11a1.5 1.5 0 0 1-1.5 1.5H14" />
      <path d="M10 8l-4 4 4 4M6 12h9" />
    </>
  ),
  doc: (
    <>
      <path d="M7 3.5h7l4 4v13H7z" />
      <path d="M14 3.5v4h4M10 12h5M10 15.5h5" />
    </>
  ),
  mail: (
    <>
      <rect x="3.5" y="6" width="17" height="12" rx="2.5" />
      <path d="M4.5 7.5l7.5 5.5 7.5-5.5" />
    </>
  ),
  menu: <path d="M4 7h16M4 12h16M4 17h10" />,
  close: <path d="M6 6l12 12M18 6L6 18" />,
  store: (
    <>
      <path d="M4 9l1.5-4.5h13L20 9" />
      <path d="M4 9h16v1.5a2.7 2.7 0 0 1-5.3 0 2.7 2.7 0 0 1-5.4 0 2.7 2.7 0 0 1-5.3 0z" />
      <path d="M5.5 12.5V20h13v-7.5M10 20v-4h4v4" />
    </>
  ),
};

export type IconName = keyof typeof ICONS;

export function Icon({
  name,
  size = 22,
  strokeWidth = 2,
  className = "",
}: {
  name: IconName;
  size?: number;
  strokeWidth?: number;
  className?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={`shrink-0 ${className}`}
    >
      {ICONS[name]}
    </svg>
  );
}

/* ── Doodles (original line art) ─────────────────────────────── */

/** Winking cup with steam, beans and sparkles. */
export function Mascot({ className = "", body = "#efe4c8" }: { className?: string; body?: string }) {
  return (
    <svg
      viewBox="0 0 240 220"
      fill="none"
      stroke="#4b1e1a"
      strokeWidth="3.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <g className="doodle-steam">
        <path d="M100 44c-9-10 9-15 0-26M120 48c-9-10 9-15 0-26M140 44c-9-10 9-15 0-26" />
      </g>
      <path d="M62 72h116l-10 84a24 24 0 0 1-24 21H96a24 24 0 0 1-24-21z" fill={body} />
      <path d="M176 88c24 0 28 36 0 42" />
      <ellipse cx="120" cy="72" rx="58" ry="10" fill="#4b1e1a" />
      <circle cx="103" cy="112" r="4.5" fill="#4b1e1a" />
      <path d="M131 112q7-7 14 0" />
      <path d="M104 132q16 15 32 0" />
      <circle cx="90" cy="128" r="6" fill="#c26a2e" stroke="none" opacity="0.45" />
      <circle cx="150" cy="128" r="6" fill="#c26a2e" stroke="none" opacity="0.45" />
      <path d="M40 194h160" />
      <path d="M54 186c6-10 18-12 24-4M166 182c6-8 18-6 22 4" />
      <ellipse cx="34" cy="150" rx="11" ry="7" transform="rotate(-30 34 150)" fill={body} />
      <path d="M27 154q7-4 14-8" />
      <ellipse cx="210" cy="60" rx="10" ry="6.5" transform="rotate(25 210 60)" fill={body} />
      <path d="M203 57q7 3 14 6" />
      <path d="M36 70l3.5 9 9 3.5-9 3.5-3.5 9-3.5-9-9-3.5 9-3.5z" fill="#c26a2e" stroke="none" />
      <path d="M208 120l2.5 6.5 6.5 2.5-6.5 2.5-2.5 6.5-2.5-6.5-6.5-2.5 6.5-2.5z" fill="#c26a2e" stroke="none" />
    </svg>
  );
}

/** Small line cup for dark cards. */
export function DoodleCup({ className = "", stroke = "#fbf6e8" }: { className?: string; stroke?: string }) {
  return (
    <svg
      viewBox="0 0 120 120"
      fill="none"
      stroke={stroke}
      strokeWidth="2.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <g className="doodle-steam">
        <path d="M48 22c-5-6 5-9 0-15M62 24c-5-6 5-9 0-15M76 22c-5-6 5-9 0-15" />
      </g>
      <path d="M30 36h62l-6 46a14 14 0 0 1-14 12H50a14 14 0 0 1-14-12z" />
      <path d="M91 44c14 0 16 22 0 25" />
      <path d="M38 54c8 6 38 6 46 0" strokeDasharray="3 5" />
      <path d="M20 104h82" />
      <path d="M14 40l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="#e8a96b" stroke="none" />
    </svg>
  );
}

/** Brand wordmark: "cafe pass." */
export function Wordmark({ className = "", light = false }: { className?: string; light?: boolean }) {
  return (
    <span className={`font-display text-[22px] font-extrabold tracking-[-0.02em] ${light ? "text-foam" : "text-espresso"} ${className}`}>
      cafe pass<span className={light ? "text-caramel-light" : "text-caramel"}>.</span>
    </span>
  );
}
