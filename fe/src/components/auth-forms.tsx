import { useState, type FormEvent } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import {
  googleAuthStartURL,
  postForgotPassword,
  postFormLogin,
  postResetPassword,
  postSetupCafe,
  postSetupProfile,
  postSignup,
  type FormState,
} from "../api";
import { useAuth } from "../auth";
import { Field, Notice, SubmitButton, secondaryButtonClass, textLinkClass } from "./ui";

function FormError({ message }: { message?: string }) {
  if (!message) return null;
  return <Notice tone="danger" title="Check your details" body={message} />;
}

function GoogleButton({ label, role = "customer" }: { label: string; role?: "customer" | "cafe" }) {
  return (
    <a href={googleAuthStartURL(role)} className={secondaryButtonClass}>
      {label}
    </a>
  );
}

function Divider({ label = "or" }: { label?: string }) {
  return (
    <div className="flex items-center gap-3 py-1">
      <div className="h-px flex-1 bg-border" />
      <span className="text-body-small text-text-muted">{label}</span>
      <div className="h-px flex-1 bg-border" />
    </div>
  );
}

export function SignupForm() {
  const navigate = useNavigate();
  const { refresh } = useAuth();
  const [state, setState] = useState<FormState>(null);
  const [pending, setPending] = useState(false);
  const [showEmail, setShowEmail] = useState(false);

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
      navigate(result.redirect);
      return;
    }
    setState(result);
  }

  return (
    <div className="space-y-4">
      <GoogleButton label="Continue with Gmail" />
      <Divider />
      {showEmail ? (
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
      ) : (
        <button type="button" className={textLinkClass} onClick={() => setShowEmail(true)}>
          Use email instead
        </button>
      )}
    </div>
  );
}

export function SetupProfileForm() {
  const navigate = useNavigate();
  const { refresh } = useAuth();
  const [state, setState] = useState<FormState>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setPending(true);
    const fd = new FormData(e.currentTarget);
    const result = await postSetupProfile({
      name: String(fd.get("name") ?? ""),
      phone: String(fd.get("phone") ?? ""),
      password: String(fd.get("password") ?? ""),
    });
    setPending(false);
    if (result && "redirect" in result && result.redirect) {
      await refresh();
      navigate(result.redirect);
      return;
    }
    setState(result as FormState);
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <FormError message={state?.formError} />
      <p className="text-body-small text-text-secondary">
        Your Gmail is connected. Add a few details so we can personalize your pass.
      </p>
      <Field label="Full Name" name="name" type="text" autoComplete="name" required error={state?.fieldErrors?.name} />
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
        hint="At least 8 characters. Use this next time you sign in."
        error={state?.fieldErrors?.password}
      />
      <SubmitButton pending={pending} pendingLabel="Saving profile">
        Save and continue
      </SubmitButton>
    </form>
  );
}

function LoginFields({
  role,
  emailLabel,
  note,
  showGoogle,
}: {
  role: "customer" | "cafe";
  emailLabel: string;
  note?: string;
  showGoogle?: boolean;
}) {
  const navigate = useNavigate();
  const { refresh } = useAuth();
  const [params] = useSearchParams();
  const [state, setState] = useState<FormState>(null);
  const [pending, setPending] = useState(false);
  const gmailError = params.get("error") === "gmail";

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setPending(true);
    const fd = new FormData(e.currentTarget);
    const result = await postFormLogin(role, String(fd.get("email") ?? ""), String(fd.get("password") ?? ""));
    setPending(false);
    if (result && "redirect" in result) {
      await refresh();
      navigate(result.redirect);
      return;
    }
    setState(result);
  }

  return (
    <div className="space-y-4">
      {showGoogle ? <GoogleButton label="Continue with Gmail" role={role} /> : null}
      {showGoogle ? <Divider /> : null}
      <form onSubmit={onSubmit} className="space-y-4">
        {gmailError ? <FormError message="Gmail sign-in did not complete. Try again." /> : null}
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
        {role === "customer" ? (
          <p className="text-center">
            <Link to="/forgot-password" className={textLinkClass}>
              Forgot password?
            </Link>
          </p>
        ) : null}
        {note ? <p className="text-body-small text-text-primary">{note}</p> : null}
      </form>
    </div>
  );
}

export function CustomerLoginForm() {
  return <LoginFields role="customer" emailLabel="Email Address" showGoogle />;
}

export function CafeLoginForm() {
  return (
    <LoginFields
      role="cafe"
      emailLabel="Cafe Email"
      showGoogle
      note="New desks: continue with Gmail, then add your cafe details."
    />
  );
}

const CAFE_CITIES = [
  "Jalandhar",
  "Bengaluru",
  "Mumbai",
  "Delhi",
  "Hyderabad",
  "Chennai",
  "Kolkata",
  "Pune",
  "Ahmedabad",
  "Jaipur",
  "Chandigarh",
  "Lucknow",
  "Kochi",
  "Indore",
  "Gurugram",
  "Surat",
  "Goa",
  "Nagpur",
];

const COVER_OPTIONS = [
  { value: "/images/south-yard.jpg", label: "Courtyard" },
  { value: "/images/milk-and-rye.jpg", label: "Counter" },
  { value: "/images/third-pour.jpg", label: "Espresso bar" },
  { value: "/images/station-counter.jpg", label: "Street window" },
  { value: "/images/salt-window.jpg", label: "Long window" },
  { value: "/images/morning-kiln.jpg", label: "Morning light" },
];

export function SetupCafeForm() {
  const navigate = useNavigate();
  const { refresh } = useAuth();
  const [state, setState] = useState<FormState>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setPending(true);
    const fd = new FormData(e.currentTarget);
    const cup = Number(fd.get("cupTenths") ?? 10);
    const result = await postSetupCafe({
      name: String(fd.get("name") ?? ""),
      shortAddress: String(fd.get("shortAddress") ?? ""),
      city: String(fd.get("city") ?? ""),
      address: String(fd.get("address") ?? ""),
      description: String(fd.get("description") ?? ""),
      openingHours: String(fd.get("openingHours") ?? ""),
      coverImage: String(fd.get("coverImage") ?? ""),
      cupTenths: cup,
      password: String(fd.get("password") ?? ""),
      deskName: String(fd.get("deskName") ?? ""),
    });
    setPending(false);
    if (result && "redirect" in result && result.redirect) {
      await refresh();
      navigate(result.redirect);
      return;
    }
    setState(result as FormState);
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <FormError message={state?.formError} />
      <p className="text-body-small text-text-secondary">
        Your Gmail is connected. Add cafe details to open the desk — redeeming codes stays the same.
      </p>
      <Field label="Cafe name" name="name" type="text" required error={state?.fieldErrors?.name} />
      <Field
        label="Short address"
        name="shortAddress"
        type="text"
        required
        hint="Area or street people will recognize."
        error={state?.fieldErrors?.shortAddress}
      />
      <div className="flex flex-col gap-2">
        <label htmlFor="city" className="text-label uppercase tracking-[0.08em] text-text-secondary">
          City
        </label>
        <input
          id="city"
          name="city"
          list="cafe-cities"
          required
          className="h-[52px] w-full rounded-[14px] border border-border bg-surface-muted px-4 text-body text-text-primary outline-none focus:border-accent"
        />
        <datalist id="cafe-cities">
          {CAFE_CITIES.map((city) => (
            <option key={city} value={city} />
          ))}
        </datalist>
        {state?.fieldErrors?.city ? <p className="text-body-small text-danger">{state.fieldErrors.city}</p> : null}
      </div>
      <Field label="Full address" name="address" type="text" required error={state?.fieldErrors?.address} />
      <div className="flex flex-col gap-2">
        <label htmlFor="description" className="text-label uppercase tracking-[0.08em] text-text-secondary">
          Description
        </label>
        <textarea
          id="description"
          name="description"
          required
          rows={3}
          minLength={8}
          className="w-full rounded-[14px] border border-border bg-surface-muted px-4 py-3 text-body text-text-primary outline-none focus:border-accent"
        />
        {state?.fieldErrors?.description ? (
          <p className="text-body-small text-danger">{state.fieldErrors.description}</p>
        ) : null}
      </div>
      <Field
        label="Opening hours"
        name="openingHours"
        type="text"
        placeholder="8:00 AM - 9:00 PM"
        error={state?.fieldErrors?.openingHours}
      />
      <div className="flex flex-col gap-2">
        <label htmlFor="cupTenths" className="text-label uppercase tracking-[0.08em] text-text-secondary">
          Cups per visit
        </label>
        <select
          id="cupTenths"
          name="cupTenths"
          defaultValue="10"
          className="h-[52px] w-full rounded-[14px] border border-border bg-surface-muted px-4 text-body text-text-primary outline-none focus:border-accent"
        >
          <option value="10">1 cup</option>
          <option value="15">1.5 cups</option>
          <option value="20">2 cups</option>
        </select>
        {state?.fieldErrors?.cupTenths ? (
          <p className="text-body-small text-danger">{state.fieldErrors.cupTenths}</p>
        ) : null}
      </div>
      <div className="flex flex-col gap-2">
        <label htmlFor="coverImage" className="text-label uppercase tracking-[0.08em] text-text-secondary">
          Cover image
        </label>
        <select
          id="coverImage"
          name="coverImage"
          defaultValue={COVER_OPTIONS[0].value}
          className="h-[52px] w-full rounded-[14px] border border-border bg-surface-muted px-4 text-body text-text-primary outline-none focus:border-accent"
        >
          {COVER_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>
      <Field
        label="Desk contact name"
        name="deskName"
        type="text"
        autoComplete="name"
        hint="Shown on the cafe desk profile."
        error={state?.fieldErrors?.deskName}
      />
      <Field
        label="Password"
        name="password"
        type="password"
        autoComplete="new-password"
        minLength={8}
        required
        hint="At least 8 characters. Use this next time you sign in."
        error={state?.fieldErrors?.password}
      />
      <SubmitButton pending={pending} pendingLabel="Saving cafe">
        Save cafe and open desk
      </SubmitButton>
    </form>
  );
}

export function ForgotPasswordForm() {
  const [state, setState] = useState<FormState>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setPending(true);
    setMessage(null);
    const fd = new FormData(e.currentTarget);
    const result = await postForgotPassword(String(fd.get("email") ?? ""));
    setPending(false);
    if (result && "message" in result && result.message) {
      setState(null);
      setMessage(result.message);
      return;
    }
    setState(result as FormState);
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <FormError message={state?.formError} />
      {message ? <Notice tone="success" title="Check your email" body={message} /> : null}
      <Field label="Email Address" name="email" type="email" autoComplete="email" required error={state?.fieldErrors?.email} />
      <SubmitButton pending={pending} pendingLabel="Sending link">
        Send reset link
      </SubmitButton>
    </form>
  );
}

export function ResetPasswordForm({ token }: { token: string }) {
  const navigate = useNavigate();
  const { refresh } = useAuth();
  const [state, setState] = useState<FormState>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setPending(true);
    const fd = new FormData(e.currentTarget);
    const result = await postResetPassword(token, String(fd.get("password") ?? ""));
    setPending(false);
    if (result && "redirect" in result && result.redirect) {
      await refresh();
      navigate(result.redirect);
      return;
    }
    setState(result as FormState);
  }

  if (!token) {
    return <FormError message="This reset link is invalid or has expired." />;
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <FormError message={state?.formError} />
      <Field
        label="New password"
        name="password"
        type="password"
        autoComplete="new-password"
        minLength={8}
        required
        hint="At least 8 characters."
        error={state?.fieldErrors?.password}
      />
      <SubmitButton pending={pending} pendingLabel="Saving password">
        Save password
      </SubmitButton>
    </form>
  );
}
