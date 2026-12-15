import Link from "next/link";
import { SignupForm } from "@/components/auth-forms";
import { AuthShell } from "@/components/auth-shell";
import { textLinkClass } from "@/components/ui";
import { redirectSignedInUser } from "@/lib/auth";

export const metadata = { title: "Create Your Account" };

export default async function SignupPage() {
  await redirectSignedInUser();
  return (
    <AuthShell
      title="Create Your Account"
      footer={
        <Link href="/login/customer" className={textLinkClass}>
          Already a member? Log in
        </Link>
      }
    >
      <SignupForm />
    </AuthShell>
  );
}
