import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { api, type PassSummary } from "../api";
import { Notice, PageHeader, primaryButtonClass, SubmitButton, SurfaceCard } from "../components/ui";
import { formatCups, formatPaise, formatRupees } from "../lib/format";
import { readNotice } from "../lib/notices";
import { DAILY_HABIT_RUPEES, PASS_PRICE_PAISE, redeemBlock } from "../lib/pass";
import { PAGE_THEMES } from "../premium/themes";
import { ScrollReveal } from "../premium/ScrollReveal";

export function PassPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const [pass, setPass] = useState<PassSummary | null>(null);
  const [pending, setPending] = useState(false);
  const notice = readNotice(params.get("notice"));

  async function load() {
    const res = await api.getPass();
    setPass(res.pass);
  }

  useEffect(() => {
    void load();
  }, []);

  if (!pass) return null;

  const block = redeemBlock({
    active: pass.active,
    cupsUsed: pass.cupsUsed,
    redeemedToday: pass.redeemedToday,
  });

  async function onCheckout(e: FormEvent) {
    e.preventDefault();
    setPending(true);
    try {
      const res = await api.checkout();
      navigate(res.redirect);
      await load();
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="mx-auto max-w-[520px] space-y-8 lg:mx-0 lg:max-w-2xl">
      <ScrollReveal>
        <div className="hero-banner">
          <img src={PAGE_THEMES.pass} alt="" />
          <div className="hero-banner-copy">
            <PageHeader eyebrow="Your daily coffee ritual" title="Brewed With Care" subtitle="A better way to do your daily coffee." />
          </div>
        </div>
      </ScrollReveal>

      {params.get("subscribed") === "1" ? (
        <Notice tone="success" title="Demo checkout complete" body="No real payment was collected. Your pass is active." />
      ) : null}
      {notice ? <Notice tone="warning" title={notice.title} body={notice.body} /> : null}

      {pass.active ? (
        <div className="space-y-4">
          <ul className="space-y-3">
            <Stat label="Days Left" value={String(pass.daysLeft)} />
            <Stat label="Cups Used" value={formatCups(pass.cupsUsed)} />
            <Stat label="Cups Remaining Today" value={String(pass.cupsRemainingToday)} />
          </ul>
          {block === "daily_cap" || block === "pass_cap" ? (
            <Notice
              tone="warning"
              title={block === "daily_cap" ? "Already redeemed today" : "All 30 cups used"}
              body={
                block === "daily_cap"
                  ? "This pass includes one coffee each day. You can redeem again tomorrow."
                  : "This pass has already been redeemed 30 times."
              }
            />
          ) : (
            <Link to="/pass/pick" className={primaryButtonClass}>
              Redeem at a Cafe
            </Link>
          )}
        </div>
      ) : (
        <div className="space-y-6">
          <section className="space-y-3">
            <h2 className="text-h3 text-cream-deep">Your Coffee Habit, Simplified</h2>
            <div className="grid grid-cols-2 gap-3">
              <article className="rounded-[22px] border border-border/60 bg-surface-muted p-[18px]">
                <p className="text-label text-text-secondary">Daily Cafe Spend</p>
                <p className="mt-3 text-h2 tabular-nums text-cream-deep">{formatRupees(DAILY_HABIT_RUPEES)}</p>
                <p className="mt-1 text-body-small text-text-secondary">per day</p>
              </article>
              <article className="rounded-[22px] bg-accent p-[18px] text-white shadow-card">
                <p className="text-label text-white/80">Cafe Pass</p>
                <p className="mt-3 text-h2 tabular-nums">{formatPaise(PASS_PRICE_PAISE)}</p>
                <p className="mt-1 text-body-small text-white/80">subscription period</p>
              </article>
            </div>
          </section>
          <p className="text-body text-text-secondary">Your pass is not active yet. Subscribe to start redeeming.</p>
          <form onSubmit={onCheckout} className="space-y-3">
            <SubmitButton pending={pending} pendingLabel="Activating pass">
              {`Subscribe for ${formatPaise(PASS_PRICE_PAISE)}`}
            </SubmitButton>
            <p className="text-center text-body-small text-text-secondary">Demo checkout only. No real payment is collected.</p>
          </form>
        </div>
      )}
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <SurfaceCard className="flex items-center justify-between gap-4">
      <span className="text-body-small font-semibold text-text-secondary">{label}</span>
      <span className="text-h2 tabular-nums text-cream-deep">{value}</span>
    </SurfaceCard>
  );
}
