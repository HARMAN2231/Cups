import { Link } from "react-router-dom";
import { SignupForm } from "../components/auth-forms";
import { AuthShell } from "../components/auth-shell";

export function SignupPage() {
  return (
    <AuthShell
      title="Create account"
      subtitle="Two minutes now, thirty cups later."
      back="/start"
      footer={
        <>
          Already have an account?{" "}
          <Link to="/login/customer" className="font-bold text-espresso underline-offset-4 hover:underline">
            Log in
          </Link>
        </>
      }
    >
      <SignupForm />
    </AuthShell>
  );
}
