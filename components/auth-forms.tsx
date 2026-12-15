"use client";

import { useActionState } from "react";
import type { FormState } from "@/lib/actions";
import { loginCafe, loginCustomer, signupCustomer } from "@/lib/actions";
import { SubmitButton } from "./submit-button";
import { Field, Notice } from "./ui";

function FormError({ message }: { message?: string }) {
  if (!message) return null;
  return <Notice tone="danger" title="Check your details" body={message} />;
}

export function SignupForm() {
  const [state, action] = useActionState(signupCustomer, null as FormState);
  return (
    <form action={action} className="space-y-4">
      <FormError message={state?.formError} />
      <Field label="Full Name" name="name" type="text" autoComplete="name" required error={state?.fieldErrors?.name} />
      <Field label="Email Address" name="email" type="email" autoComplete="email" required error={state?.fieldErrors?.email} />
      <Field
        label="Mobile Number"
        name="phone"
        type="tel"
        inputMode="tel"
        autoComplete="tel"
        required
        hint="10-digit Indian mobile number."
        error={state?.fieldErrors?.phone}
      />
      <Field
        label="Password"
        name="password"
        type="password"
        autoComplete="new-password"
        minLength={8}
        required
        hint="At least 8 characters."
        error={state?.fieldErrors?.password}
      />
      <SubmitButton pendingLabel="Creating account">Create Account</SubmitButton>
    </form>
  );
}

function LoginFields({
  action,
  emailLabel,
  note,
}: {
  action: (previous: FormState, formData: FormData) => Promise<FormState>;
  emailLabel: string;
  note?: string;
}) {
  const [state, formAction] = useActionState(action, null as FormState);
  return (
    <form action={formAction} className="space-y-4">
      <FormError message={state?.formError} />
      <Field label={emailLabel} name="email" type="email" autoComplete="email" required error={state?.fieldErrors?.email} />
      <Field
        label="Password"
        name="password"
        type="password"
        autoComplete="current-password"
        required
        error={state?.fieldErrors?.password}
      />
      <SubmitButton pendingLabel="Logging in">Log In</SubmitButton>
      {note ? <p className="text-body-small text-text-primary">{note}</p> : null}
    </form>
  );
}

export function CustomerLoginForm() {
  return <LoginFields action={loginCustomer} emailLabel="Email Address" />;
}

export function CafeLoginForm() {
  return (
    <LoginFields
      action={loginCafe}
      emailLabel="Cafe Email"
      note="Only seeded cafe accounts can sign in."
    />
  );
}
