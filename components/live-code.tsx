"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { formatCode } from "@/lib/format";

export function LiveCode({
  code,
  cafeName,
  remainingMs,
}: {
  code: string;
  cafeName: string;
  remainingMs: number;
}) {
  const router = useRouter();
  const [remaining, setRemaining] = useState(Math.max(0, remainingMs));

  useEffect(() => {
    const started = Date.now();
    const timer = window.setInterval(() => {
      setRemaining(Math.max(0, remainingMs - (Date.now() - started)));
    }, 250);
    return () => window.clearInterval(timer);
  }, [remainingMs]);

  useEffect(() => {
    if (remaining === 0) return;
    const refresh = window.setInterval(() => router.refresh(), 4000);
    return () => window.clearInterval(refresh);
  }, [remaining, router]);

  const expired = remaining <= 0;
  const totalSeconds = Math.ceil(remaining / 1000);
  const label = `${Math.floor(totalSeconds / 60)}:${String(totalSeconds % 60).padStart(2, "0")}`;
  const announcement = expired
    ? "This code has expired. Generate a new code to redeem."
    : `Code expires in ${label}.`;

  return (
    <div className="space-y-5">
      <p className="text-center text-h2 text-text-primary">{cafeName}</p>
      {expired ? (
        <div role="status" className="rounded-[28px] bg-warning-soft px-6 py-8 text-center">
          <p className="text-label uppercase tracking-[0.14em] text-text-primary">Expired</p>
          <p className="mt-3 text-h3 text-text-primary">This code has expired</p>
          <p className="mt-2 text-body-small text-text-primary">
            Generate a new code and show it at the counter.
          </p>
        </div>
      ) : (
        <div
          className="rounded-[28px] bg-accent px-6 py-8 text-center text-white shadow-floating"
          aria-label={`Your code is ${code.split("").join(" ")}`}
        >
          <p className="text-label uppercase tracking-[0.16em] text-white">Show this code</p>
          <p className="mt-4 pl-[5px] text-[40px] font-semibold leading-none tracking-[5px] tabular-nums">
            {formatCode(code)}
          </p>
        </div>
      )}
      <p className="text-center text-body-small text-text-primary" aria-hidden={expired ? undefined : true}>
        {expired ? "Code Expires In 0:00" : `Code Expires In ${label}`}
      </p>
      <p className="sr-only" aria-live="polite">
        {announcement}
      </p>
      {expired ? null : (
        <p className="text-center text-body-small text-text-primary">
          The cafe will confirm your code before serving.
        </p>
      )}
    </div>
  );
}
