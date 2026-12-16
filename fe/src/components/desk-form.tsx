import { useState, type FormEvent } from "react";
import { api, type DeskResult } from "../api";
import { Field, Notice, SubmitButton } from "./ui";

export function DeskForm({ onResult }: { onResult?: () => void }) {
  const [state, setState] = useState<DeskResult | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setPending(true);
    const fd = new FormData(e.currentTarget);
    try {
      const result = await api.redeem(String(fd.get("code") ?? ""));
      setState(result);
      if (result.key === "success") onResult?.();
    } catch {
      setState({
        key: "not_found",
        tone: "danger",
        title: "Code Not Valid",
        body: "Check the code and try again.",
      });
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <Field
        name="code"
        label="Enter Code"
        inputMode="numeric"
        autoComplete="one-time-code"
        required
        className="h-[52px] rounded-[16px] border border-border bg-surface-muted px-4 text-center text-[28px] font-semibold tracking-[5px] text-text-primary tabular-nums outline-none focus:border-accent"
      />
      <SubmitButton pending={pending} pendingLabel="Checking code">
        Confirm Code
      </SubmitButton>
      {state ? (
        <div aria-live="assertive">
          <Notice tone={state.tone} title={state.title} body={state.body} />
        </div>
      ) : null}
    </form>
  );
}
