import { logout } from "@/lib/actions";
import { SubmitButton } from "@/components/submit-button";
import { PageHeader, StatusBadge } from "@/components/ui";
import { requireCustomer } from "@/lib/auth";
import { formatMobile } from "@/lib/phone";
import { getPassSummary } from "@/lib/queries";

export const metadata = { title: "Your Account" };

export default async function ProfilePage() {
  const user = await requireCustomer();
  const pass = getPassSummary(user.id);

  return (
    <div className="mx-auto max-w-[520px] space-y-6">
      <PageHeader title="Your Account" />
      <div className="overflow-hidden rounded-[22px] bg-surface shadow-card">
        <section className="border-b border-border p-[18px]">
          <h2 className="text-h3 text-text-primary">Personal Details</h2>
          <dl className="mt-4 space-y-3">
            <Detail label="Full Name" value={user.name} />
            <Detail label="Email Address" value={user.email} />
            <Detail label="Mobile Number" value={user.phone ? formatMobile(user.phone) : "Not added"} />
          </dl>
        </section>
        <section className="border-b border-border p-[18px]">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-h3 text-text-primary">Pass Status</h2>
            <StatusBadge>{pass.active ? "Active" : "Not active"}</StatusBadge>
          </div>
          <p className="mt-3 text-body text-text-primary">
            {pass.active
              ? `${pass.daysLeft} days left. ${pass.cupsUsed} cups used.`
              : "Your pass is not active yet. Subscribe to start redeeming."}
          </p>
        </section>
        <section className="border-b border-border p-[18px]">
          <h2 className="text-h3 text-text-primary">Help and Support</h2>
          <p className="mt-3 text-body text-text-primary">
            Cafe Pass is one coffee a day for 30 days at partner cafes. Show your code at the counter.
            It expires in five minutes, and a new code replaces the previous one. Missed days stay
            missed. This demo does not collect a real payment.
          </p>
        </section>
        <form action={logout} className="p-[18px]">
          <SubmitButton variant="secondary" pendingLabel="Logging out">
            Log Out
          </SubmitButton>
        </form>
      </div>
    </div>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-label text-text-primary">{label}</dt>
      <dd className="mt-1 text-body text-text-primary">{value}</dd>
    </div>
  );
}
