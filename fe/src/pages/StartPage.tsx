import { AuthShell } from "../components/auth-shell";
import { PillLink } from "../components/ui";

export function StartPage() {
  return (
    <AuthShell title="Let's get you brewing" subtitle="Start a pass, or log back in.">
      <div className="space-y-3">
        <PillLink to="/signup">Create customer account</PillLink>
        <PillLink to="/login/customer" variant="secondary" icon="user">
          Customer log in
        </PillLink>
        <PillLink to="/login/cafe" variant="secondary" icon="store">
          Cafe desk log in
        </PillLink>
      </div>
    </AuthShell>
  );
}
