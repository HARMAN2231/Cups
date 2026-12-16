import { useEffect, useState } from "react";
import { formatCode } from "../lib/format";

export function LiveCode({
  code,
  cafeName,
  remainingMs,
  onExpired,
}: {
  code: string;
  cafeName: string;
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

  return (
    <div
      className={`rounded-[28px] px-6 py-8 text-center shadow-floating ${
        usable ? "bg-accent text-white" : "bg-warning-soft text-text-primary"
      }`}
    >
      <p className="text-label uppercase tracking-[0.16em]">{cafeName}</p>
      <p className="mt-4 text-[40px] font-semibold tracking-[5px] tabular-nums">{formatCode(code)}</p>
      <p className="mt-4 text-body">
        {usable ? (
          <>
            Expires in {minutes}:{seconds}
          </>
        ) : (
          "Code expired"
        )}
      </p>
    </div>
  );
}
