import { Link } from "react-router-dom";
import { SignupForm } from "../components/auth-forms";
import { AuthShell } from "../components/auth-shell";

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
