import { PageHeader, StatusBadge, SurfaceCard } from "@/components/ui";
import { requireCustomer } from "@/lib/auth";
import { formatIstDate } from "@/lib/format";
import { formatCups } from "@/lib/pass-rules";
import { listActivity } from "@/lib/queries";

export const metadata = { title: "Your Coffee Moments" };

export default async function ActivityPage() {
  const user = await requireCustomer();
  const activity = listActivity(user.id);

  return (
    <div className="mx-auto max-w-[520px] space-y-6">
      <PageHeader title="Your Coffee Moments" />
      {activity.length === 0 ? (
        <SurfaceCard>
          <h2 className="text-h3 text-text-primary">Your First Cup Is Waiting</h2>
          <p className="mt-2 text-body text-text-primary">
            Find a cafe and redeem your pass to see activity here.
          </p>
        </SurfaceCard>
      ) : (
        <ol className="space-y-3">
          {activity.map((item) => (
            <li key={item.id}>
              <SurfaceCard className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-h3 text-text-primary">{item.cafeName}</p>
                  <p className="mt-1 text-body-small text-text-primary">
                    {formatIstDate(item.istDate)} · {formatCups(item.cupTenths / 10)} cups
                  </p>
                </div>
                <StatusBadge>Redeemed</StatusBadge>
              </SurfaceCard>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
