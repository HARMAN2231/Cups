import type { InputHTMLAttributes, ReactNode } from "react";

export const primaryButtonClass =
  "btn-primary inline-flex h-[52px] w-full items-center justify-center rounded-[12px] bg-accent px-6 text-[15px] font-semibold tracking-[-0.01em] text-white shadow-[0_12px_32px_rgba(157,89,53,0.28)] transition-[background-color,transform] duration-200 ease-out hover:bg-accent-pressed active:scale-[0.985] active:bg-accent-pressed disabled:opacity-60";

export const secondaryButtonClass =
  "inline-flex h-12 w-full items-center justify-center rounded-[12px] bg-cream px-6 text-[15px] font-semibold tracking-[-0.01em] text-background transition-[background-color,transform] duration-200 ease-out hover:bg-white active:scale-[0.985]";

export const textLinkClass =
  "inline-flex min-h-11 items-center justify-center text-[15px] font-semibold text-cream-deep underline-offset-4 hover:underline";

export function PageHeader({
  eyebrow,
  title,
  subtitle,
}: {
  eyebrow?: string;
  title: string;
  subtitle?: string;
}) {
  return (
    <header className="space-y-2">
      {eyebrow ? (
        <p className="text-label uppercase tracking-[0.16em] text-accent">{eyebrow}</p>
      ) : null}
      <h1 className="text-h1 text-balance text-cream-deep">{title}</h1>
      {subtitle ? <p className="text-body text-text-secondary">{subtitle}</p> : null}
    </header>
  );
}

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
      <label htmlFor={name} className="text-label uppercase tracking-[0.08em] text-text-secondary">
        {label}
      </label>
      <input
        id={name}
        name={name}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy || undefined}
        className={
          className ??
          "h-[52px] rounded-[14px] border border-border bg-surface-muted px-4 text-body text-text-primary outline-none transition-colors duration-200 ease-out placeholder:text-text-muted focus:border-accent"
        }
        {...props}
      />
      {hint ? (
        <p id={hintId} className="text-body-small text-text-secondary">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={errorId} role="alert" className="rounded-[10px] bg-danger-soft px-3 py-2 text-body-small text-text-primary">
          {error}
        </p>
      ) : null}
    </div>
  );
}

export function Notice({
  title,
  body,
  tone = "warning",
}: {
  title: string;
  body: string;
  tone?: "success" | "warning" | "danger";
}) {
  const toneLabel = tone === "success" ? "Success" : tone === "danger" ? "Needs attention" : "Please note";
  const background =
    tone === "success" ? "bg-success-soft" : tone === "danger" ? "bg-danger-soft" : "bg-warning-soft";
  return (
    <div role="status" className={`${background} rounded-[16px] border border-border/40 px-4 py-3`}>
      <p className="text-label uppercase tracking-[0.12em] text-text-secondary">{toneLabel}</p>
      <p className="mt-1 text-h3 text-cream-deep">{title}</p>
      <p className="mt-1 text-body-small text-text-secondary">{body}</p>
    </div>
  );
}

export function StatusBadge({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex items-center rounded-full bg-success-soft px-[10px] py-[6px] text-[11px] font-semibold leading-none text-cream-deep">
      {children}
    </span>
  );
}

export function SurfaceCard({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className={`rounded-[22px] border border-border/70 bg-surface/95 p-[18px] shadow-card backdrop-blur-sm ${className}`}>
      {children}
    </div>
  );
}

export function SubmitButton({
  children,
  pending,
  pendingLabel,
  variant = "primary",
}: {
  children: ReactNode;
  pending?: boolean;
  pendingLabel?: string;
  variant?: "primary" | "secondary";
}) {
  return (
    <button
      type="submit"
      disabled={pending}
      className={variant === "primary" ? primaryButtonClass : secondaryButtonClass}
    >
      {pending ? pendingLabel ?? "Please wait…" : children}
    </button>
  );
}
