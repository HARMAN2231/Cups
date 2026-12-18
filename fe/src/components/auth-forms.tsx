import { useState, type FormEvent } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { safeNext } from "../lib/app-mode";
import { postFormLogin, postSignup, type FormState } from "../api";
import { useAuth } from "../auth";
import { Field, Notice, SubmitButton } from "./ui";

function FormError({ message }: { message?: string }) {
  if (!message) return null;
  return <Notice tone="danger" title="Check your details" body={message} />;
}

export function SignupForm() {
  const navigate = useNavigate();
  const next = safeNext(useSearchParams()[0].get("next"));
  const { refresh } = useAuth();
  const [state, setState] = useState<FormState>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setPending(true);
    const fd = new FormData(e.currentTarget);
    const result = await postSignup({
      name: String(fd.get("name") ?? ""),
      email: String(fd.get("email") ?? ""),
      phone: String(fd.get("phone") ?? ""),
      password: String(fd.get("password") ?? ""),
    });
    setPending(false);
    if (result && "redirect" in result) {
      await refresh();
      navigate(next ?? result.redirect);
      return;
    }
    setState(result);
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <FormError message={state?.formError} />
      <Field label="Full Name" name="name" type="text" autoComplete="name" required error={state?.fieldErrors?.name} />
      <Field
        label="Email Address"
        name="email"
        type="email"
        autoComplete="email"
        required
        error={state?.fieldErrors?.email}
      />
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
      <SubmitButton pending={pending} pendingLabel="Creating account">
        Create Account
      </SubmitButton>
    </form>
  );
}

function LoginFields({
  role,
  emailLabel,
  note,
}: {
  role: "customer" | "cafe";
  emailLabel: string;
  note?: string;
}) {
  const navigate = useNavigate();
  const next = safeNext(useSearchParams()[0].get("next"));
  const { refresh } = useAuth();
  const [state, setState] = useState<FormState>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setPending(true);
    const fd = new FormData(e.currentTarget);
    const result = await postFormLogin(role, String(fd.get("email") ?? ""), String(fd.get("password") ?? ""));
    setPending(false);
    if (result && "redirect" in result) {
      await refresh();
      navigate(role === "customer" && next ? next : result.redirect);
      return;
    }
    setState(result);
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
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
      <SubmitButton pending={pending} pendingLabel="Logging in">
        Log In
      </SubmitButton>
      {note ? <p className="text-body-small text-text-primary">{note}</p> : null}
    </form>
  );
}

export function CustomerLoginForm() {
  return <LoginFields role="customer" emailLabel="Email Address" />;
}

export function CafeLoginForm() {
  return <LoginFields role="cafe" emailLabel="Cafe Email" note="Only seeded cafe accounts can sign in." />;
}
