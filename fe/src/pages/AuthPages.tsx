import { Link, useSearchParams } from "react-router-dom";
import {
  ForgotPasswordForm,
  ResetPasswordForm,
  SetupCafeForm,
  SetupProfileForm,
  SignupForm,
} from "../components/auth-forms";
import { AuthShell } from "../components/auth-shell";
import { googleAuthStartURL } from "../api";

export function SignupPage() {
  return (
    <AuthShell
      title="Create Account"
      footer={
        <p className="text-body-small text-text-primary">
          Already have an account?{" "}
          <Link to="/login/customer" className="font-semibold underline-offset-4 hover:underline">
            Log in
          </Link>
        </p>
      }
    >
      <SignupForm />
    </AuthShell>
  );
}

export function SetupProfilePage() {
  return (
    <AuthShell
      title="Set up your profile"
      footer={
        <p className="text-body-small text-text-primary">
          Need to start over?{" "}
          <Link to="/signup" className="font-semibold underline-offset-4 hover:underline">
            Continue with Gmail
          </Link>
        </p>
      }
    >
      <SetupProfileForm />
    </AuthShell>
  );
}

export function SetupCafePage() {
  return (
    <AuthShell
      title="Set up your cafe"
      footer={
        <p className="text-body-small text-text-primary">
          Need to start over?{" "}
          <a href={googleAuthStartURL("cafe")} className="font-semibold underline-offset-4 hover:underline">
            Continue with Gmail
          </a>
        </p>
      }
    >
      <SetupCafeForm />
    </AuthShell>
  );
}

export function ForgotPasswordPage() {
  return (
    <AuthShell
      title="Forgot password"
      footer={
        <Link to="/login/customer" className="font-semibold underline-offset-4 hover:underline">
          Back to log in
        </Link>
      }
    >
      <ForgotPasswordForm />
    </AuthShell>
  );
}

export function ResetPasswordPage() {
  const [params] = useSearchParams();
  const token = params.get("token") ?? "";
  return (
    <AuthShell
      title="Choose a new password"
      footer={
        <Link to="/login/customer" className="font-semibold underline-offset-4 hover:underline">
          Back to log in
        </Link>
      }
    >
      <ResetPasswordForm token={token} />
    </AuthShell>
  );
}
