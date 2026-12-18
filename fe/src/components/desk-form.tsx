import { useRef, useState, type FormEvent } from "react";
import { api, type DeskResult } from "../api";
import { Notice } from "./ui";

/**
 * Six digit boxes drawn over one real input, so typing, pasting, autofill
 * and screen readers all work like a normal field.
 */
export function DeskForm({ onResult }: { onResult?: () => void }) {
  const [state, setState] = useState<DeskResult | null>(null);
  const [pending, setPending] = useState(false);
  const [value, setValue] = useState("");
  const [focused, setFocused] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setPending(true);
    try {
      const result = await api.redeem(value);
      setState(result);
      if (result.key === "success") {
        onResult?.();
        setValue("");
      }
    } catch {
      setState({ key: "not_found", tone: "danger", title: "Code not valid", body: "Check the code and try again." });
    } finally {
      setPending(false);
    }
  }

  const digits = Array.from({ length: 6 }, (_, i) => value[i] ?? "");
  const caret = Math.min(value.length, 5);

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <label htmlFor="code" className="text-[13px] font-bold text-foam-muted">
        Customer code
      </label>
      <div className="relative" onClick={() => inputRef.current?.focus()}>
        <input
          ref={inputRef}
          id="code"
          name="code"
          inputMode="numeric"
          autoComplete="one-time-code"
          pattern="[0-9]{6}"
          maxLength={6}
          required
          value={value}
          onChange={(e) => setValue(e.target.value.replace(/\D/g, "").slice(0, 6))}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          className="absolute inset-0 z-10 h-full w-full cursor-text opacity-0"
        />
        <div className="grid grid-cols-6 gap-2 sm:gap-2.5" aria-hidden="true">
          {digits.map((d, i) => (
            <span
              key={i}
              className={`flex h-[64px] items-center justify-center rounded-[18px] border-2 bg-foam font-display text-[30px] font-extrabold text-espresso tabular-nums transition-colors ${
                focused && i === caret ? "border-caramel-light ring-4 ring-caramel-light/30" : "border-foam"
              }`}
            >
              {d}
            </span>
          ))}
        </div>
      </div>
      <button
        type="submit"
        disabled={pending || value.length !== 6}
        className="btn-primary flex h-[58px] w-full items-center justify-center rounded-full bg-caramel-light font-display text-[18px] font-extrabold text-espresso transition-[transform,opacity] active:scale-[0.985] disabled:opacity-60"
      >
        {pending ? "Checking code…" : "Confirm code"}
      </button>
      {state ? (
        <div aria-live="assertive">
          <Notice tone={state.tone} title={state.title} body={state.body} />
        </div>
      ) : null}
    </form>
  );
}
