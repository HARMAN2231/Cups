import Link from "next/link";
import { AuthShell } from "@/components/auth-shell";
import { primaryButtonClass, secondaryButtonClass } from "@/components/ui";
import { redirectSignedInUser } from "@/lib/auth";

export const metadata = { title: "Welcome" };

export default async function StartPage() {
  await redirectSignedInUser();
  return (
    <AuthShell title="Welcome">
      <div className="space-y-3">
        <Link href="/signup" className={primaryButtonClass}>
          Continue as Customer
        </Link>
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
