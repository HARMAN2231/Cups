import Link from "next/link";
import { AuthShell } from "@/components/auth-shell";
import { secondaryButtonClass, textLinkClass } from "@/components/ui";
import { redirectSignedInUser } from "@/lib/auth";

export const metadata = { title: "Log in" };

export default async function LoginChoicesPage() {
  await redirectSignedInUser();
  return (
    <AuthShell
      title="Log in"
      footer={
        <Link href="/" className={textLinkClass}>
          Back to Cafe Pass
        </Link>
      }
    >
      <div className="space-y-3">
        <Link href="/login/customer" className={secondaryButtonClass}>
          Customer Login
        </Link>
        <Link href="/login/cafe" className={secondaryButtonClass}>
          Cafe Login
        </Link>
      </div>
    </AuthShell>
  );
}
