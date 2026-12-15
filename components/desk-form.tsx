"use client";

import { useActionState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { confirmRedemption } from "@/lib/actions";
import type { DeskResult } from "@/lib/desk-result";
import { SubmitButton } from "./submit-button";
import { Field, Notice } from "./ui";

export function DeskForm() {
  const router = useRouter();
  const [state, action] = useActionState(confirmRedemption, null as DeskResult | null);
  useEffect(() => {
    if (state) router.refresh();
  }, [state, router]);
  return (
    <form action={action} className="space-y-4">
      <Field
        label="Enter Code"
        name="code"
        type="text"
        inputMode="numeric"
        autoCapitalize="characters"
        autoCorrect="off"
        autoComplete="one-time-code"
        spellCheck={false}
        required
        className="h-[52px] rounded-[16px] border border-border bg-surface px-4 text-center text-[28px] font-semibold tracking-[5px] text-text-primary tabular-nums outline-none transition-colors duration-200 ease-out focus:border-accent"
      />
      <SubmitButton pendingLabel="Checking code">Confirm Code</SubmitButton>
      {state ? (
        <div aria-live="assertive">
          <Notice tone={state.tone} title={state.title} body={state.body} />
        </div>
      ) : null}
    </form>
  );
}
