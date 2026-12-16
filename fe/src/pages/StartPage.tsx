import { Link } from "react-router-dom";
import { AuthShell } from "../components/auth-shell";
import { primaryButtonClass, secondaryButtonClass, textLinkClass } from "../components/ui";

export function StartPage() {
  return (
    <AuthShell
      title="Welcome"
      footer={
        <Link to="/" className={textLinkClass}>
          Back
        </Link>
      }
    >
      <div className="space-y-3">
        <Link to="/signup" className={primaryButtonClass}>
          Create customer account
        </Link>
        <Link to="/login/customer" className={secondaryButtonClass}>
          Customer log in
        </Link>
        <Link to="/login/cafe" className={secondaryButtonClass}>
          Cafe desk log in
        </Link>
      </div>
    </AuthShell>
  );
}
