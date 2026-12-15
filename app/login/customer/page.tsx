import { CustomerLoginForm } from "@/components/auth-forms";
import { AuthShell } from "@/components/auth-shell";
import { redirectSignedInUser } from "@/lib/auth";

export const metadata = { title: "Good to See You Again" };

export default async function CustomerLoginPage() {
  await redirectSignedInUser();
  return (
    <AuthShell title="Good to See You Again">
      <CustomerLoginForm />
    </AuthShell>
  );
}
