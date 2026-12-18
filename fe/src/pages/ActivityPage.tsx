import { useEffect, useMemo, useState } from "react";
import { api, type Cafe } from "../api";
import { Mascot } from "../components/art";
import { PageHeader, PillLink, StatTile, StatusBadge } from "../components/ui";
import { formatCups, formatIstDate } from "../lib/format";
import { loginTo, useAppMode } from "../lib/app-mode";

type Item = { id: string; istDate: string; createdAt: number; cupTenths: number; cafeName: string };

const IST_OFFSET = 5.5 * 3_600_000;

export function ActivityPage() {
  const { guest } = useAppMode();
  const [items, setItems] = useState<Item[]>([]);
  const [cafes, setCafes] = useState<Cafe[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (guest) return;
    void Promise.all([api.activity(), api.listCafes()]).then(([a, c]) => {
      setItems(a.activity);
      setCafes(c.cafes);
      setLoaded(true);
    });
  }, [guest]);

  const photo = useMemo(() => new Map(cafes.map((c) => [c.name, c.coverImage])), [cafes]);
  const thisMonth = new Date(Date.now() + IST_OFFSET).toISOString().slice(0, 7);
  const monthItems = items.filter((i) => i.istDate.startsWith(thisMonth));
  const monthCups = monthItems.reduce((sum, i) => sum + i.cupTenths / 10, 0);

  if (guest) {
    return (
      <div className="space-y-6">
        <PageHeader title="Activity" subtitle="Every cup you redeem, newest first." />
        <div className="flex max-w-[560px] flex-col items-center gap-3 rounded-[30px] border-2 border-dashed border-line px-6 py-10 text-center">
          <Mascot className="w-44" />
          <p className="text-h3 text-espresso">Your visits live here</p>
          <p className="max-w-[300px] text-body-small text-mocha">
            Once you have a pass, every cup you redeem shows up with the cafe, date and cups used.
          </p>
          <div className="mt-2 w-full max-w-[300px]">
            <PillLink to={loginTo("/pass")}>Get my pass</PillLink>
          </div>
        </div>
      </div>
    );
  }

  if (!loaded) return null;

  return (
    <div className="space-y-6">
      <PageHeader title="Activity" subtitle="Every cup you redeem, newest first." />
      <div className="grid max-w-[560px] grid-cols-2 gap-3">
        <StatTile dark value={String(monthItems.length)} label={monthItems.length === 1 ? "visit this month" : "visits this month"} />
        <StatTile value={formatCups(monthCups)} label="cups this month" />
      </div>

      {items.length === 0 ? (
        <div className="flex max-w-[560px] flex-col items-center gap-3 rounded-[30px] border-2 border-dashed border-line px-6 py-10 text-center">
          <Mascot className="w-44" />
          <p className="text-h3 text-espresso">No cups yet</p>
          <p className="max-w-[280px] text-body-small text-mocha">Redeem at a partner cafe and your visits will land here.</p>
          <div className="mt-2 w-full max-w-[300px]">
            <PillLink to="/cafes">Find a cafe</PillLink>
          </div>
        </div>
      ) : (
        <ul className="grid gap-3 lg:grid-cols-2">
          {items.map((item) => (
            <li
              key={item.id}
              className="flex items-center gap-3 rounded-[26px] border-[1.5px] border-line bg-latte p-2.5 pr-4"
            >
              {photo.get(item.cafeName) ? (
                <img src={photo.get(item.cafeName)} alt="" className="size-[60px] shrink-0 rounded-[18px] object-cover" />
              ) : (
                <span className="size-[60px] shrink-0 rounded-[18px] bg-foam" />
              )}
              <div className="min-w-0 flex-1">
                <p className="truncate font-display text-[17px] font-extrabold text-ink">{item.cafeName}</p>
                <p className="text-[13px] text-mocha">
                  {formatIstDate(item.istDate)} · {formatCups(item.cupTenths / 10)} cups
                </p>
              </div>
              <StatusBadge>Redeemed</StatusBadge>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
