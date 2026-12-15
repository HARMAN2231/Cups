import Link from "next/link";
import { redirect } from "next/navigation";
import { DeskForm } from "@/components/desk-form";
import { PageHeader, textLinkClass } from "@/components/ui";
import { requireCafe } from "@/lib/auth";
import { formatPaise } from "@/lib/format";
import { getCafe, getCafeMetrics } from "@/lib/queries";

export const metadata = { title: "Cafe Desk" };

export default async function CafeDeskPage() {
  const user = await requireCafe();
  const cafe = getCafe(user.cafeId!);
  if (!cafe) redirect("/login/cafe");
  const metrics = getCafeMetrics(cafe.id);

  return (
    <main className="mx-auto w-full max-w-[960px] px-[22px] py-8">
      <div className="flex items-start justify-between gap-4">
        <PageHeader
          eyebrow="Cafe desk"
          title="Welcome Back"
          subtitle="Confirm a customer pass in a few seconds."
        />
        <Link href="/cafe/profile" className={`${textLinkClass} shrink-0`}>
          Cafe profile
        </Link>
      </div>
      <p className="mt-4 text-h3 text-text-primary">{cafe.name}</p>
      <div className="mt-8 grid gap-6 md:grid-cols-2 md:items-start">
        <section className="rounded-[22px] bg-surface p-[18px] shadow-card">
          <h2 className="text-h3 text-text-primary">Redeem a Customer Code</h2>
          <div className="mt-4">
            <DeskForm />
          </div>
        </section>
        <section className="space-y-3" aria-label="Redemption totals">
          <Metric label="Today's Cups" value={String(metrics.todayCups)} />
          <Metric label="Month-to-Date Cups" value={String(metrics.monthToDateCups)} />
          <Metric label="Amount Owed" value={formatPaise(metrics.amountOwedPaise)} />
          <p className="text-caption text-text-primary">
            Amount owed is calculated using the payout value snapshotted for each redeemed cup.
          </p>
        </section>
      </div>
    </main>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-[22px] bg-surface px-[18px] py-4 shadow-card">
      <span className="text-body-small font-semibold text-text-primary">{label}</span>
      <span className="text-h2 tabular-nums text-text-primary">{value}</span>
    </div>
  );
}
