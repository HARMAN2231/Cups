import type { InputHTMLAttributes, ReactNode } from "react";
import { Link } from "react-router-dom";
import { Icon, type IconName } from "./art";

/* ── Buttons ─────────────────────────────────────────────────── */

const pillBase =
  "group inline-flex min-h-[58px] w-full items-center justify-center gap-3 rounded-full px-6 font-display text-[18px] font-extrabold tracking-[-0.01em] transition-[background-color,transform,box-shadow] duration-200 ease-out active:scale-[0.985] disabled:cursor-not-allowed disabled:opacity-60";

export const primaryButtonClass = `btn-primary ${pillBase} bg-espresso text-foam shadow-[0_10px_24px_rgba(75,30,26,0.22)] hover:bg-espresso-deep`;

export const secondaryButtonClass = `${pillBase} border-2 border-espresso bg-transparent text-espresso hover:bg-latte`;

export const textLinkClass =
  "inline-flex min-h-11 items-center justify-center text-[15px] font-bold text-espresso underline-offset-4 hover:underline";

/** Pill with a round arrow bubble on the right — the signature button. */
function BubbleContent({ children, icon = "arrow", dark = true }: { children: ReactNode; icon?: IconName; dark?: boolean }) {
  return (
    <>
      <span className="flex-1 text-left">{children}</span>
      <span
        className={`-mr-3 flex size-[44px] items-center justify-center rounded-full transition-transform duration-200 group-hover:translate-x-0.5 ${
          dark ? "bg-foam text-espresso" : "bg-espresso text-foam"
        }`}
      >
        <Icon name={icon} size={20} strokeWidth={2.4} />
      </span>
    </>
  );
}

export function PillLink({
  to,
  children,
  variant = "primary",
  icon = "arrow",
  className = "",
}: {
  to: string;
  children: ReactNode;
  variant?: "primary" | "secondary";
  icon?: IconName;
  className?: string;
}) {
  const dark = variant === "primary";
  return (
    <Link to={to} className={`${dark ? primaryButtonClass : secondaryButtonClass} ${className}`}>
      <BubbleContent icon={icon} dark={dark}>
        {children}
      </BubbleContent>
    </Link>
  );
}

export function SubmitButton({
  children,
  pending,
  pendingLabel,
  variant = "primary",
  icon = "arrow",
}: {
  children: ReactNode;
  pending?: boolean;
  pendingLabel?: string;
  variant?: "primary" | "secondary";
  icon?: IconName;
}) {
  const dark = variant === "primary";
  return (
    <button type="submit" disabled={pending} className={dark ? primaryButtonClass : secondaryButtonClass}>
      <BubbleContent icon={icon} dark={dark}>
        {pending ? pendingLabel ?? "Please wait…" : children}
      </BubbleContent>
    </button>
  );
}

export function RoundButton({
  to,
  onClick,
  icon,
  label,
  dark = false,
  className = "",
}: {
  to?: string;
  onClick?: () => void;
  icon: IconName;
  label: string;
  dark?: boolean;
  className?: string;
}) {
  const cls = `flex size-12 shrink-0 items-center justify-center rounded-full transition-colors duration-200 ${
    dark ? "bg-espresso text-foam hover:bg-espresso-deep" : "border-[1.5px] border-line bg-latte text-ink hover:bg-foam"
  } ${className}`;
  if (to) {
    return (
      <Link to={to} aria-label={label} className={cls}>
        <Icon name={icon} />
      </Link>
    );
  }
  return (
    <button type="button" aria-label={label} onClick={onClick} className={cls}>
      <Icon name={icon} />
    </button>
  );
}

/* ── Text ────────────────────────────────────────────────────── */

export function Eyebrow({ children, light = false }: { children: ReactNode; light?: boolean }) {
  return (
    <p className={`text-label uppercase tracking-[0.1em] ${light ? "text-caramel-light" : "text-caramel"}`}>
      {children}
    </p>
  );
}

export function PageHeader({
  eyebrow,
  title,
  subtitle,
  action,
}: {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  action?: ReactNode;
}) {
  return (
    <header className="flex items-start justify-between gap-4">
      <div className="space-y-2">
        {eyebrow ? <Eyebrow>{eyebrow}</Eyebrow> : null}
        <h1 className="text-h1 text-balance lg:text-[40px] lg:leading-[44px]">{title}</h1>
        {subtitle ? <p className="text-body text-mocha">{subtitle}</p> : null}
      </div>
      {action}
    </header>
  );
}

export function SectionTitle({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-3">
      <h2 className="text-h2">{children}</h2>
      {action}
    </div>
  );
}

/* ── Inputs ──────────────────────────────────────────────────── */

export const inputClass =
  "h-[56px] w-full rounded-[18px] border-[1.5px] border-line bg-foam px-[18px] text-[16px] text-ink outline-none transition-colors duration-200 ease-out focus:border-espresso";

export function Field({
  label,
  name,
  error,
  hint,
  className,
  ...props
}: {
  label: string;
  name: string;
  error?: string;
  hint?: string;
} & InputHTMLAttributes<HTMLInputElement>) {
  const errorId = `${name}-error`;
  const hintId = `${name}-hint`;
  const describedBy = [hint ? hintId : null, error ? errorId : null].filter(Boolean).join(" ");
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={name} className="text-[13px] font-bold text-ink">
        {label}
      </label>
      <input
        id={name}
        name={name}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy || undefined}
        className={`${className ?? inputClass} ${error ? "!border-danger" : ""}`}
        {...props}
      />
      {hint ? (
        <p id={hintId} className="text-body-small text-mocha">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={errorId} role="alert" className="rounded-[12px] bg-danger-soft px-3 py-2 text-body-small text-danger">
          {error}
        </p>
      ) : null}
    </div>
  );
}

/* ── Feedback ────────────────────────────────────────────────── */

export function Notice({
  title,
  body,
  tone = "warning",
}: {
  title: string;
  body: string;
  tone?: "success" | "warning" | "danger";
}) {
  const styles =
    tone === "success"
      ? { box: "bg-sage-soft text-sage", dot: "bg-sage text-sage-soft", icon: "check" as const }
      : tone === "danger"
        ? { box: "bg-danger-soft text-danger", dot: "bg-danger text-danger-soft", icon: "info" as const }
        : { box: "bg-warning-soft text-warning", dot: "bg-warning text-warning-soft", icon: "info" as const };
  return (
    <div role="status" className={`flex items-start gap-3 rounded-[22px] px-4 py-3.5 ${styles.box}`}>
      <span className={`mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-full ${styles.dot}`}>
        <Icon name={styles.icon} size={18} strokeWidth={2.6} />
      </span>
      <div>
        <p className="text-[15px] font-bold">{title}</p>
        <p className="mt-0.5 text-body-small">{body}</p>
      </div>
    </div>
  );
}

export function StatusBadge({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex h-[30px] items-center gap-1 rounded-full bg-sage-soft px-3 text-[12px] font-bold text-sage">
      <Icon name="check" size={14} strokeWidth={2.8} />
      {children}
    </span>
  );
}

/* ── Surfaces ────────────────────────────────────────────────── */

export function SurfaceCard({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`rounded-[26px] border-[1.5px] border-line bg-latte p-[18px] ${className}`}>{children}</div>;
}

export function DarkCard({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className={`relative overflow-hidden rounded-[30px] bg-espresso p-[22px] text-foam ${className}`}>{children}</div>
  );
}

export function StatTile({ value, label, dark = false }: { value: string; label: string; dark?: boolean }) {
  return (
    <div
      className={`rounded-[22px] px-4 py-3.5 ${
        dark ? "bg-espresso text-foam" : "border-[1.5px] border-line bg-latte"
      }`}
    >
      <p className={`font-display text-[26px] font-extrabold leading-tight tabular-nums ${dark ? "" : "text-espresso"}`}>
        {value}
      </p>
      <p className={`text-[12px] ${dark ? "text-foam-muted" : "text-mocha"}`}>{label}</p>
    </div>
  );
}

export function IconBubble({ name, className = "" }: { name: IconName; className?: string }) {
  return (
    <span
      className={`flex size-10 shrink-0 items-center justify-center rounded-full border-[1.5px] border-line bg-foam text-espresso ${className}`}
    >
      <Icon name={name} size={19} />
    </span>
  );
}

/** Rounded chip. When `to` is given it renders as a link (filters). */
export function Chip({
  children,
  active = false,
  to,
  icon,
}: {
  children: ReactNode;
  active?: boolean;
  to?: string;
  icon?: IconName;
}) {
  const cls = `inline-flex h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border-[1.5px] px-4 text-[14px] font-semibold transition-colors duration-200 ${
    active ? "border-espresso bg-espresso text-foam" : "border-line bg-latte text-ink hover:border-espresso"
  }`;
  const inner = (
    <>
      {icon ? <Icon name={icon} size={16} /> : null}
      {children}
    </>
  );
  if (to) {
    return (
      <Link to={to} className={cls} aria-current={active ? "true" : undefined}>
        {inner}
      </Link>
    );
  }
  return <span className={cls}>{inner}</span>;
}
