import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Link } from "react-router-dom";
import { useReducedMotion } from "motion/react";
import { useAuth } from "../auth";
import { loginTo, useAppMode } from "../lib/app-mode";

/* ── Line-art illustrations (original, cream on dark roast) ─────── */

const stroke = {
  fill: "none",
  stroke: "#cbb299",
  strokeWidth: 3,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

/** Two cups clinking. */
function CheersArt({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 170" className={className} aria-hidden="true">
      <g {...stroke}>
        <g transform="rotate(-14 70 100)">
          <path d="M34 62h68l-7 62a16 16 0 0 1-16 14H57a16 16 0 0 1-16-14z" />
          <path d="M101 74c18 0 20 30 0 32" />
          <path d="M44 84c10 6 44 6 54 0" strokeDasharray="4 6" />
        </g>
        <g transform="rotate(14 132 100)">
          <path d="M98 62h68l-7 62a16 16 0 0 1-16 14h-22a16 16 0 0 1-16-14z" />
          <path d="M99 74c-18 0-20 30 0 32" />
          <path d="M108 84c10 6 44 6 54 0" strokeDasharray="4 6" />
        </g>
        <path d="M100 18v16M78 24l8 12M122 24l-8 12" />
        <path d="M86 52c4-6 10-6 14 0 4-6 10-6 14 0" />
      </g>
      <path d="M30 30l3 8 8 3-8 3-3 8-3-8-8-3 8-3z" fill="#9d5935" />
      <path d="M176 128l2.5 6 6 2.5-6 2.5-2.5 6-2.5-6-6-2.5 6-2.5z" fill="#9d5935" />
      <circle cx="160" cy="34" r="4" fill="#9d5935" />
    </svg>
  );
}

/** Cup with a +10 tag and a stopwatch. */
function RushArt({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 170" className={className} aria-hidden="true">
      <g {...stroke}>
        <path d="M40 62h74l-8 68a18 18 0 0 1-18 16H66a18 18 0 0 1-18-16z" />
        <path d="M113 76c20 0 22 32 0 34" />
        <path d="M62 44c-5-6 5-9 0-16M78 46c-5-6 5-9 0-16M94 44c-5-6 5-9 0-16" />
        <circle cx="152" cy="58" r="26" />
        <path d="M152 40v18l12 8M146 26h12M152 26v6" />
        <path d="M24 150h120" />
      </g>
      <rect x="54" y="92" width="48" height="28" rx="14" fill="#9d5935" />
      <text x="78" y="112" textAnchor="middle" fontFamily="DM Sans, sans-serif" fontWeight="700" fontSize="16" fill="#eae3d2">
        +10
      </text>
      <path d="M176 110l3 8 8 3-8 3-3 8-3-8-8-3 8-3z" fill="#9d5935" />
    </svg>
  );
}

/** Dotted trail between map pins ending at a cup. */
function HopperArt({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 170" className={className} aria-hidden="true">
      <g {...stroke}>
        <path d="M30 140c30-10 30-50 62-56s42 34 74 10" strokeDasharray="2 9" />
        <path d="M30 120s-14-12-14-24a14 14 0 0 1 28 0c0 12-14 24-14 24z" />
        <path d="M92 66s-14-12-14-24a14 14 0 0 1 28 0c0 12-14 24-14 24z" />
        <path d="M138 70h40l-4 34a10 10 0 0 1-10 9h-12a10 10 0 0 1-10-9z" />
        <path d="M177 78c10 0 11 16 0 17" />
        <path d="M150 58c-3-4 3-6 0-10M162 58c-3-4 3-6 0-10" />
      </g>
      <circle cx="30" cy="96" r="5" fill="#9d5935" />
      <circle cx="92" cy="42" r="5" fill="#9d5935" />
      <path d="M176 140l3 8 8 3-8 3-3 8-3-8-8-3 8-3z" fill="#9d5935" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
      <path d="M6 6l12 12M18 6L6 18" />
    </svg>
  );
}

/* ── Invite share sheet ─────────────────────────────────────── */

function inviteCode(name?: string) {
  const base = (name ?? "FRIEND").replace(/[^a-z]/gi, "").slice(0, 6).toUpperCase() || "FRIEND";
  return `${base}30`;
}

function InviteSheet({ onClose }: { onClose: () => void }) {
  const { user } = useAuth();
  const [copied, setCopied] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);
  const code = inviteCode(user?.name);
  // Dummy link for now — swap for the real referral URL later.
  const link = `https://cafepass.example/invite/${code}`;
  const message = `Join me on Cafe Pass: 30 cups a month at six partner cafes. Use my link for 30% off your first pass: ${link}`;
  const canShare = typeof navigator !== "undefined" && typeof navigator.share === "function";

  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(link);
    } catch {
      /* clipboard can be blocked; the link stays visible to copy by hand */
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  }

  return createPortal(
    <div className="fixed inset-0 z-[80] flex items-end justify-center sm:items-center" role="presentation">
      <button type="button" aria-label="Close" className="absolute inset-0 bg-black/60 backdrop-blur-[2px]" onClick={onClose} tabIndex={-1} />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="invite-title"
        className="relative w-full max-w-[460px] rounded-t-[24px] border border-border/70 bg-surface px-5 pb-[calc(24px+env(safe-area-inset-bottom))] pt-5 shadow-card sm:rounded-[24px] sm:p-7"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-label uppercase tracking-[0.16em] text-accent">Invite &amp; save 30%</p>
            <h2 id="invite-title" className="mt-1 font-display text-h2 text-cream-deep">Share your invite link</h2>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex size-11 shrink-0 items-center justify-center rounded-[12px] border border-border bg-surface-muted text-cream-deep hover:border-accent"
          >
            <CloseIcon />
          </button>
        </div>
        <p className="mt-2 text-body-small text-text-secondary">Friends get 30% off their first pass, and you get 30% off your next one when they join.</p>

        <div className="mt-5 flex items-center gap-2 rounded-[14px] border border-dashed border-accent bg-surface-muted p-2 pl-4">
          <span className="min-w-0 flex-1 truncate font-mono text-[13px] text-text-primary" title={link}>
            {link}
          </span>
          <button
            type="button"
            onClick={() => void copy()}
            className="h-11 shrink-0 rounded-[12px] bg-accent px-4 text-[14px] font-semibold text-white hover:bg-accent-pressed"
            aria-live="polite"
          >
            {copied ? "Copied!" : "Copy"}
          </button>
        </div>
        <p className="mt-2 text-[12px] text-text-secondary">
          Your code: <b className="text-cream-deep">{code}</b> · demo link for now
        </p>

        <div className={`mt-5 grid gap-2.5 ${canShare ? "grid-cols-3" : "grid-cols-2"}`}>
          <a
            href={`https://wa.me/?text=${encodeURIComponent(message)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex h-12 items-center justify-center gap-2 rounded-[12px] border border-border bg-surface-muted text-[14px] font-semibold text-cream-deep hover:border-accent"
          >
            WhatsApp
          </a>
          <a
            href={`mailto:?subject=${encodeURIComponent("30% off Cafe Pass")}&body=${encodeURIComponent(message)}`}
            className="flex h-12 items-center justify-center gap-2 rounded-[12px] border border-border bg-surface-muted text-[14px] font-semibold text-cream-deep hover:border-accent"
          >
            Email
          </a>
          {canShare ? (
            <button
              type="button"
              onClick={() => void navigator.share({ title: "Cafe Pass invite", text: message, url: link }).catch(() => {})}
              className="flex h-12 items-center justify-center gap-2 rounded-[12px] bg-accent text-[14px] font-semibold text-white hover:bg-accent-pressed"
            >
              More…
            </button>
          ) : null}
        </div>
      </div>
    </div>,
    document.body,
  );
}

/* ── Offers carousel ────────────────────────────────────────── */

type Offer = {
  id: string;
  eyebrow: string;
  title: ReactNode;
  cta: string;
  art: (p: { className?: string }) => ReactNode;
  badge?: string;
  action: { kind: "invite" } | { kind: "link"; to: string };
};

export function SpecialOffers() {
  const { guest, to } = useAppMode();
  const reduced = useReducedMotion();
  const [inviteOpen, setInviteOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const trackRef = useRef<HTMLDivElement>(null);

  const offers: Offer[] = [
    {
      id: "invite",
      eyebrow: "Invite & save 30%",
      title: "Bring your friends, get 30% off your next pass.",
      cta: "Invite now",
      art: CheersArt,
      action: { kind: "invite" },
    },
    {
      id: "first100",
      eyebrow: "Hurry up · first 100 only",
      title: "Join early and get 10 extra cups every month.",
      cta: guest ? "Claim my spot" : "Claim with my pass",
      art: RushArt,
      badge: "Limited",
      action: { kind: "link", to: guest ? loginTo("/plans") : "/plans" },
    },
    {
      id: "hopper",
      eyebrow: "Cafe hopper",
      title: "Visit all six partner cafes in a month, earn 2 bonus cups.",
      cta: "See the cafes",
      art: HopperArt,
      action: { kind: "link", to: to("/cafes") },
    },
  ];

  const scrollTo = useCallback((i: number) => {
    const track = trackRef.current;
    const card = track?.children[i] as HTMLElement | undefined;
    if (track && card) track.scrollTo({ left: card.offsetLeft - track.offsetLeft, behavior: "smooth" });
  }, []);

  // Track which card is in view.
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting && e.intersectionRatio > 0.6) setActive(Number((e.target as HTMLElement).dataset.index));
        }
      },
      { root: track, threshold: [0.6] },
    );
    Array.from(track.children).forEach((c) => io.observe(c));
    return () => io.disconnect();
  }, []);

  // Gentle auto-advance (off for reduced motion, paused on hover/focus or while sharing).
  useEffect(() => {
    if (reduced || paused || inviteOpen) return;
    const id = window.setInterval(() => scrollTo((active + 1) % offers.length), 6000);
    return () => window.clearInterval(id);
  }, [active, paused, inviteOpen, reduced, scrollTo, offers.length]);

  return (
    <section aria-labelledby="offers-title" className="space-y-3">
      <h2 id="offers-title" className="text-h3 text-cream-deep">
        Special offers
      </h2>
      <div
        ref={trackRef}
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onFocusCapture={() => setPaused(true)}
        onBlurCapture={() => setPaused(false)}
        onTouchStart={() => setPaused(true)}
        className="no-scrollbar -mx-[22px] flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-px-[22px] px-[22px] lg:mx-0 lg:scroll-px-0 lg:px-0"
      >
        {offers.map((o, i) => {
          const Art = o.art;
          const btnCls =
            "relative inline-flex h-11 w-fit items-center gap-2 rounded-[12px] bg-accent px-4 text-[14px] font-semibold text-white shadow-[0_10px_24px_rgba(157,89,53,0.28)] transition-[background-color,transform] hover:bg-accent-pressed active:scale-[0.985]";
          const btnInner = (
            <>
              {o.cta}
              <span aria-hidden="true">→</span>
            </>
          );
          return (
            <article
              key={o.id}
              data-index={i}
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${offers.length}: ${o.eyebrow}`}
              className="relative flex min-h-[196px] w-[88%] shrink-0 snap-start flex-col overflow-hidden rounded-[22px] border border-border/60 bg-surface-muted bg-[radial-gradient(120%_90%_at_100%_100%,rgba(157,89,53,0.28),transparent_60%)] p-[18px] shadow-card sm:w-[70%] sm:p-6 lg:w-[calc((100%-12px)/2)] xl:w-[calc((100%-24px)/3)]"
            >
              <Art className="pointer-events-none absolute -bottom-3 -right-3 w-[150px] sm:w-[170px] xl:-right-5 xl:w-[128px]" />
              {o.badge ? (
                <span className="absolute right-4 top-4 rounded-[8px] bg-accent px-2 py-0.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-white">
                  {o.badge}
                </span>
              ) : null}
              <p className="relative pr-16 text-label uppercase tracking-[0.14em] text-accent">{o.eyebrow}</p>
              <p className="relative mt-2 max-w-[220px] font-display text-[21px] font-semibold leading-[1.18] text-cream-deep sm:max-w-[250px] sm:text-[23px]">
                {o.title}
              </p>
              <div className="relative mt-auto pt-5">
                {o.action.kind === "invite" ? (
                  <button type="button" className={btnCls} onClick={() => setInviteOpen(true)} data-spark="soft">
                    {btnInner}
                  </button>
                ) : (
                  <Link to={o.action.to} className={btnCls}>
                    {btnInner}
                  </Link>
                )}
              </div>
            </article>
          );
        })}
      </div>
      <div className="flex justify-center gap-1.5 xl:hidden" role="group" aria-label="Choose offer">
        {offers.map((o, i) => (
          <button
            key={o.id}
            type="button"
            onClick={() => scrollTo(i)}
            aria-label={`Show offer ${i + 1}`}
            aria-current={active === i ? "true" : undefined}
            className="flex h-6 items-center"
          >
            <span className={`block h-1.5 rounded-full transition-all duration-300 ${active === i ? "w-7 bg-accent" : "w-2.5 bg-border"}`} />
          </button>
        ))}
      </div>
      {inviteOpen ? <InviteSheet onClose={() => setInviteOpen(false)} /> : null}
    </section>
  );
}
