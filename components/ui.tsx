import type { InputHTMLAttributes, ReactNode } from "react";

export const primaryButtonClass =
  "inline-flex h-[54px] w-full items-center justify-center rounded-full bg-accent px-6 text-[15px] font-semibold text-white transition-colors duration-200 ease-out hover:bg-accent-pressed active:bg-accent-pressed";

export const secondaryButtonClass =
  "inline-flex h-12 w-full items-center justify-center rounded-full bg-surface-muted px-6 text-[15px] font-semibold text-text-primary transition-colors duration-200 ease-out hover:bg-accent-soft";

export const textLinkClass =
  "inline-flex min-h-11 items-center justify-center text-[15px] font-semibold text-text-primary underline-offset-4 hover:underline";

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
        <p className="text-label uppercase tracking-[0.16em] text-text-primary">{eyebrow}</p>
      ) : null}
      <h1 className="text-h1 text-balance text-text-primary">{title}</h1>
      {subtitle ? <p className="text-body text-text-primary">{subtitle}</p> : null}
    </header>
  );
}

export function Field({
  label,
  name,
  error,
  hint,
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
      <label htmlFor={name} className="text-label text-text-primary">
        {label}
      </label>
      <input
        id={name}
        name={name}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy || undefined}
        className="h-[52px] rounded-[16px] border border-border bg-surface px-4 text-body text-text-primary outline-none transition-colors duration-200 ease-out placeholder:text-text-primary focus:border-accent"
        {...props}
      />
      {hint ? (
        <p id={hintId} className="text-body-small text-text-primary">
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
    <div role="status" className={`${background} rounded-[16px] px-4 py-3`}>
      <p className="text-label uppercase tracking-[0.12em] text-text-primary">{toneLabel}</p>
      <p className="mt-1 text-h3 text-text-primary">{title}</p>
      <p className="mt-1 text-body-small text-text-primary">{body}</p>
    </div>
  );
}

export function StatusBadge({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex items-center rounded-full bg-success-soft px-[10px] py-[6px] text-[11px] font-semibold leading-none text-text-primary">
      {children}
    </span>
  );
}

export function SurfaceCard({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className={`rounded-[22px] bg-surface p-[18px] shadow-card ${className}`}>{children}</div>
  );
}
