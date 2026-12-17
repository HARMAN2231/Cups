import { useEffect, useState } from "react";
import { api } from "../api";
import { PageHeader, StatusBadge, SurfaceCard } from "../components/ui";
import { formatCups, formatIstDate } from "../lib/format";

type Item = { id: string; istDate: string; createdAt: number; cupTenths: number; cafeName: string };

export function ActivityPage() {
  const [items, setItems] = useState<Item[]>([]);

  useEffect(() => {
    void api.activity().then((res) => setItems(res.activity));
  }, []);

  return (
    <div className="mx-auto max-w-[520px] space-y-6 lg:mx-0 lg:max-w-2xl">
      <PageHeader title="Activity" subtitle="Your recent cafe visits." />
      {items.length === 0 ? (
        <SurfaceCard>
          <p className="text-body text-text-secondary">No redemptions yet. Subscribe and redeem at a partner cafe.</p>
        </SurfaceCard>
      ) : (
        <ul className="space-y-3">
          {items.map((item) => (
            <li key={item.id}>
              <SurfaceCard className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-h3 text-cream-deep">{item.cafeName}</p>
                  <p className="mt-1 text-body-small text-text-secondary">{formatIstDate(item.istDate)}</p>
                  <p className="mt-1 text-body-small text-text-secondary">{formatCups(item.cupTenths / 10)} cups</p>
                </div>
                <StatusBadge>Redeemed</StatusBadge>
              </SurfaceCard>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
