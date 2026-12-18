import { useCallback, useEffect, useState, type ReactNode } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api, type Cafe, type User } from "../api";
import { useAuth } from "../auth";
import { DoodleCup, Icon, Wordmark } from "../components/art";
import { DeskForm } from "../components/desk-form";
import { RoundButton, StatTile } from "../components/ui";
import { formatPaise } from "../lib/format";

function DeskFrame({ cafe, children, action }: { cafe: Cafe; children: ReactNode; action: ReactNode }) {
  return (
    <main className="mx-auto min-h-dvh w-full max-w-[1080px] px-5 pb-12 pt-5 lg:px-10 lg:pt-8">
      <header className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Wordmark className="hidden sm:inline" />
          <span className="hidden h-8 w-px bg-line sm:block" aria-hidden="true" />
          <div>
            <p className="text-label uppercase tracking-[0.1em] text-caramel">Cafe desk</p>
            <p className="font-display text-[22px] font-extrabold leading-tight text-espresso">{cafe.name}</p>
          </div>
        </div>
        {action}
      </header>
      <div className="mt-6 lg:mt-10">{children}</div>
    </main>
  );
}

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
    <DeskFrame cafe={cafe} action={<RoundButton to="/cafe/profile" icon="user" label="Cafe profile" />}>
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:items-start lg:gap-8">
        <section className="relative overflow-hidden rounded-[32px] bg-espresso p-5 text-foam sm:p-7">
          <DoodleCup className="pointer-events-none absolute -right-3 -top-2 w-24 opacity-30" />
          <h1 className="relative text-[30px] !text-foam lg:text-[38px]">Redeem a code</h1>
          <p className="relative mt-1.5 text-[14px] text-foam-muted">Type the six digits on the customer's ticket.</p>
          <div className="relative mt-5">
            <DeskForm onResult={() => void load()} />
          </div>
        </section>

        <section aria-label="Redemption totals" className="space-y-4">
          <h2 className="text-h2">Today at the counter</h2>
          <div className="grid grid-cols-3 gap-3">
            <StatTile value={String(metrics.todayCups)} label="Today's cups" />
            <StatTile value={String(metrics.monthToDateCups)} label="This month" />
            <StatTile value={formatPaise(metrics.amountOwedPaise)} label="Owed to you" dark />
          </div>
          <div className="flex gap-3 rounded-[22px] border-2 border-dashed border-line bg-latte px-4 py-3.5 text-body-small text-mocha">
            <Icon name="info" size={20} />
            <span>
              Amount owed uses the payout per cup saved at each redemption: {formatPaise(cafe.payoutPaise)} for {cafe.name}.
            </span>
          </div>
          <div className="relative hidden aspect-[16/9] overflow-hidden rounded-[28px] lg:block">
            <img src={cafe.coverImage} alt={`Inside ${cafe.name}`} className="photo" />
          </div>
        </section>
      </div>
    </DeskFrame>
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
    <DeskFrame cafe={cafe} action={<RoundButton to="/cafe" icon="back" label="Back to desk" />}>
      <div className="grid gap-6 lg:grid-cols-2 lg:items-start">
        <div className="overflow-hidden rounded-[32px]">
          <div className="aspect-[4/3]">
            <img src={cafe.coverImage} alt={`Inside ${cafe.name}`} className="photo" />
          </div>
        </div>
        <div className="space-y-4">
          <h1 className="text-h1 lg:text-[40px]">Cafe profile</h1>
          <dl className="rounded-[26px] border-[1.5px] border-line bg-latte px-5 py-1">
            {[
              ["Cafe", cafe.name],
              ["City", cafe.city],
              ["Cups per visit", String(cafe.cupTenths / 10)],
              ["Payout per cup", formatPaise(cafe.payoutPaise)],
              ["Desk email", user.email],
            ].map(([k, v], i, all) => (
              <div
                key={k}
                className={`flex items-center justify-between gap-4 py-3.5 ${i < all.length - 1 ? "border-b-[1.5px] border-line" : ""}`}
              >
                <dt className="text-[14px] text-mocha">{k}</dt>
                <dd className="truncate text-right text-[15px] font-bold text-ink">{v}</dd>
              </div>
            ))}
          </dl>
          <Link to="/cafe" className="block text-center text-[14px] font-bold text-espresso underline-offset-4 hover:underline lg:hidden">
            Back to the desk
          </Link>
          <button
            type="button"
            onClick={() => void logout()}
            className="flex h-[56px] w-full items-center justify-center gap-2 rounded-full border-2 border-espresso text-[16px] font-bold text-espresso transition-colors hover:bg-latte"
          >
            <Icon name="logout" size={20} /> Log out
          </button>
        </div>
      </div>
    </DeskFrame>
  );
}
