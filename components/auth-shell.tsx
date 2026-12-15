import Link from "next/link";
import type { ReactNode } from "react";

export function AuthShell({
  title,
  children,
  footer,
}: {
  title: string;
  children: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-[520px] flex-col px-[22px] py-10">
      <Link href="/" className="text-label uppercase tracking-[0.16em] text-text-primary">
        Cafe Pass
      </Link>
      <div className="mt-10">
        <h1 className="text-h1 text-balance text-text-primary">{title}</h1>
        <div className="mt-8">{children}</div>
        {footer ? <div className="mt-6 text-center">{footer}</div> : null}
      </div>
    </main>
  );
}
