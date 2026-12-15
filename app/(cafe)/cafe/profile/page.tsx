import Link from "next/link";
import { redirect } from "next/navigation";
import { logout } from "@/lib/actions";
import { SubmitButton } from "@/components/submit-button";
import { PageHeader, textLinkClass } from "@/components/ui";
import { requireCafe } from "@/lib/auth";
import { formatPaise } from "@/lib/format";
import { getCafe } from "@/lib/queries";

export const metadata = { title: "Cafe Profile" };

export default async function CafeProfilePage() {
  const user = await requireCafe();
  const cafe = getCafe(user.cafeId!);
  if (!cafe) redirect("/login/cafe");

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-[520px] flex-col px-[22px] py-8">
      <Link href="/cafe" className={textLinkClass}>
        Back to desk
      </Link>
      <div className="mt-6">
        <PageHeader title={cafe.name} subtitle={cafe.city} />
      </div>
      <div className="mt-8 overflow-hidden rounded-[22px] bg-surface shadow-card">
        <section className="border-b border-border p-[18px]">
          <h2 className="text-label text-text-primary">Current payout</h2>
          <p className="mt-2 text-h2 tabular-nums text-text-primary">{formatPaise(cafe.payoutPaise)} per cup</p>
          <p className="mt-2 text-body-small text-text-primary">
            Cups already served keep the payout saved at redemption.
          </p>
        </section>
        <section className="border-b border-border p-[18px]">
          <h2 className="text-label text-text-primary">Desk account</h2>
          <p className="mt-2 text-body text-text-primary">{user.email}</p>
        </section>
        <form action={logout} className="p-[18px]">
          <SubmitButton variant="secondary" pendingLabel="Logging out">
            Log Out
          </SubmitButton>
        </form>
      </div>
    </main>
  );
}
