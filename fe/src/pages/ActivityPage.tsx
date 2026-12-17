import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api, type ActivityItem } from "../api";
import { PageHeader, StatusBadge, SurfaceCard } from "../components/ui";
import { formatCups, formatIstDate } from "../lib/format";

export function ActivityPage() {
  const [items, setItems] = useState<ActivityItem[]>([]);

  useEffect(() => {
    void api.activity().then((res) => setItems(res.activity));
  }, []);

  return (
    <div className="mx-auto max-w-[520px] space-y-6 lg:mx-0 lg:max-w-2xl">
      <PageHeader title="Activity" subtitle="Every cup redeemed on your pass, by date." />
      {items.length === 0 ? (
        <SurfaceCard>
          <p className="text-body text-text-secondary">No redemptions yet. Subscribe and redeem at a partner cafe.</p>
        </SurfaceCard>
      ) : (
        <ul className="space-y-3">
          {items.map((item) => (
            <li key={item.id}>
              <Link to={`/cafes/${item.cafeId}`} className="block">
                <SurfaceCard className="!p-0 overflow-hidden">
                  <div className="flex gap-0">
                    <img
                      src={item.coverImage || "/images/coffees/cappuccino.jpg"}
                      alt=""
                      className="h-[96px] w-[96px] shrink-0 object-cover"
                    />
                    <div className="flex min-w-0 flex-1 items-start justify-between gap-3 p-4">
                      <div>
                        <p className="text-h3 text-cream-deep">{item.cafeName}</p>
                        <p className="mt-1 text-body-small text-text-secondary">{formatIstDate(item.istDate)}</p>
                        <p className="mt-1 text-body-small text-text-secondary">
                          {formatCups(item.cupTenths / 10)} cups
                        </p>
                      </div>
                      <StatusBadge>Redeemed</StatusBadge>
                    </div>
                  </div>
                </SurfaceCard>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
