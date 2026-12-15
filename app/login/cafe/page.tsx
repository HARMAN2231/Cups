import { CafeLoginForm } from "@/components/auth-forms";
import { AuthShell } from "@/components/auth-shell";
import { redirectSignedInUser } from "@/lib/auth";

export const metadata = { title: "Cafe Desk Login" };

export default async function CafeLoginPage() {
  await redirectSignedInUser();
  return (
    <AuthShell title="Cafe Desk Login">
      <CafeLoginForm />
    </AuthShell>
  );
}
