import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api, type Cafe, type User } from "../api";
import { useAuth } from "../auth";
import { DeskForm } from "../components/desk-form";
import { PageHeader, secondaryButtonClass, SurfaceCard, textLinkClass } from "../components/ui";
import { formatPaise } from "../lib/format";

export function CafeDeskPage() {
  const [cafe, setCafe] = useState<Cafe | null>(null);
  const [metrics, setMetrics] = useState({ todayCups: 0, monthToDateCups: 0, amountOwedPaise: 0 });

  const load = useCallback(async () => {
    const res = await api.cafeMetrics();
    setCafe(res.cafe);
    setMetrics(res.metrics);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  if (!cafe) return null;

  return (
    <main className="page-shade mx-auto min-h-dvh w-full max-w-[960px] px-[22px] py-8">
      <div className="mb-6 overflow-hidden rounded-[22px] border border-border/50">
        <div className="relative aspect-[21/7] min-h-[140px]">
          <img src={cafe.coverImage} alt="" className="absolute inset-0 size-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0e0605] via-[#0e0605]/70 to-transparent" />
          <div className="absolute inset-0 flex items-end justify-between gap-4 p-6">
            <div>
              <PageHeader eyebrow="Cafe desk" title="Welcome Back" subtitle="Confirm a customer pass in a few seconds." />
              <p className="mt-2 text-h3 text-cream-deep">{cafe.name}</p>
            </div>
            <Link to="/cafe/profile" className={`${textLinkClass} shrink-0`}>
              Cafe profile
            </Link>
          </div>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2 md:items-start">
        <SurfaceCard>
          <h2 className="text-h3 text-cream-deep">Redeem a Customer Code</h2>
          <div className="mt-4">
            <DeskForm onResult={() => void load()} />
          </div>
        </SurfaceCard>
        <section className="space-y-3" aria-label="Redemption totals">
          <Metric label="Today's Cups" value={String(metrics.todayCups)} />
          <Metric label="Month-to-Date Cups" value={String(metrics.monthToDateCups)} />
          <Metric label="Amount Owed" value={formatPaise(metrics.amountOwedPaise)} />
          <p className="text-caption text-text-secondary">
            Amount owed is calculated using the payout value snapshotted for each redeemed cup.
          </p>
        </section>
      </div>
    </main>
  );
}

export function CafeProfilePage() {
  const { setUser, refresh } = useAuth();
  const navigate = useNavigate();
  const [cafe, setCafe] = useState<Cafe | null>(null);
  const [user, setLocalUser] = useState<User | null>(null);

  useEffect(() => {
    void api.cafeMetrics().then((res) => {
      setCafe(res.cafe);
      setLocalUser(res.user);
    });
  }, []);

  async function logout() {
    await api.logout();
    setUser(null);
    await refresh();
    navigate("/");
  }

  if (!cafe || !user) return null;

  return (
    <main className="page-shade mx-auto flex min-h-dvh w-full max-w-[520px] flex-col px-[22px] py-10">
      <div className="relative mb-6 aspect-[16/9] overflow-hidden rounded-[22px] border border-border/50">
        <img src={cafe.coverImage} alt="" className="absolute inset-0 size-full object-cover" />
        <div className="img-shade" />
      </div>
      <PageHeader title="Cafe profile" subtitle={cafe.city} />
      <SurfaceCard className="mt-8 space-y-4">
        <p className="text-h3 text-cream-deep">{cafe.name}</p>
        <p className="text-body text-text-secondary">Payout per cup: {formatPaise(cafe.payoutPaise)}</p>
        <p className="text-body text-text-secondary">Desk email: {user.email}</p>
      </SurfaceCard>
      <button type="button" onClick={() => void logout()} className={`${secondaryButtonClass} mt-8`}>
        Log out
      </button>
    </main>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <SurfaceCard className="flex items-center justify-between gap-4">
      <span className="text-body-small font-semibold text-text-secondary">{label}</span>
      <span className="text-h2 tabular-nums text-cream-deep">{value}</span>
    </SurfaceCard>
  );
}
