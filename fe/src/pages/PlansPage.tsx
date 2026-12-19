import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { api, type PassSummary } from "../api";
import { Notice, PageHeader, primaryButtonClass, SubmitButton, SurfaceCard } from "../components/ui";
import { formatCups, formatPaise, formatRupees } from "../lib/format";
import { readNotice } from "../lib/notices";
import {
  DAILY_HABIT_RUPEES,
  MAX_CUPS_PER_PASS,
  PASS_PRICE_PAISE,
  PAY_AT_CAFE_TOTAL,
  YEARLY_CUPS,
  YEARLY_PASS_PAISE,
  redeemBlock,
} from "../lib/pass";
import { PAGE_THEMES } from "../premium/themes";
import { loginTo, useAppMode } from "../lib/app-mode";

type PlanKey = "pay" | "monthly" | "yearly";

export function PlansPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { guest, to } = useAppMode();
  const [pass, setPass] = useState<PassSummary | null>(null);
  const [plan, setPlan] = useState<PlanKey>("monthly");
  const [pending, setPending] = useState(false);
  const notice = readNotice(params.get("notice"));

  async function load() {
    const res = await api.getPass();
    setPass(res.pass);
  }

  useEffect(() => {
    if (!guest) void load();
  }, [guest]);

  if (!guest && !pass) return null;

  const block = pass
    ? redeemBlock({ active: pass.active, cupsUsed: pass.cupsUsed, redeemedToday: pass.redeemedToday })
    : "inactive";

  async function onSubscribe(e: FormEvent) {
    e.preventDefault();
    if (plan === "pay") {
      navigate(to("/cafes"));
      return;
    }
    if (guest) {
      // Log in (or sign up) first, then come back here to subscribe.
      navigate(loginTo("/plans"));
      return;
    }
    setPending(true);
    try {
      const res = await api.checkout();
      navigate(res.redirect);
      await load();
    } finally {
      setPending(false);
    }
  }

  if (pass?.active) {
    return (
      <div className="mx-auto max-w-[720px] space-y-6">
        <PageHeader title="Your plan" subtitle="One cup a day on your active pass." />
        {notice ? <Notice tone="warning" title={notice.title} body={notice.body} /> : null}
        <div className="grid gap-4 sm:grid-cols-2">
          <SurfaceCard className="space-y-3">
            <p className="text-h3 text-cream-deep">
              {formatCups(pass.cupsUsed)} / {MAX_CUPS_PER_PASS} cups used
            </p>
            <p className="text-body text-text-secondary">{pass.daysLeft} days left</p>
          </SurfaceCard>
          <SurfaceCard className="flex flex-col justify-center gap-3">
            {block ? (
              <Notice
                tone="warning"
                title={block === "daily_cap" ? "Already redeemed today" : "Cup limit reached"}
                body={
                  block === "daily_cap"
                    ? "Come back tomorrow for the next cup."
                    : "This pass has used all included cups."
                }
              />
            ) : (
              <Link to="/pass/pick" className={primaryButtonClass}>
                Redeem today&apos;s cup →
              </Link>
            )}
          </SurfaceCard>
        </div>
      </div>
    );
  }

  const cta = guest && plan !== "pay"
    ? "Get my pass"
    : plan === "monthly"
      ? `Subscribe for ${formatPaise(PASS_PRICE_PAISE)}`
      : plan === "yearly"
        ? `Subscribe for ${formatPaise(YEARLY_PASS_PAISE)}`
        : "Browse cafés";

  return (
    <div className="space-y-6 lg:space-y-8">
      {params.get("subscribed") === "1" ? (
        <Notice tone="success" title="Demo checkout complete" body="No real payment was collected. Your pass is active." />
      ) : null}

      <div className="grid gap-8 lg:grid-cols-2 lg:items-start">
        <div className="space-y-6">
          <div className="hero-banner lg:aspect-[16/11]">
            <img src={PAGE_THEMES.pass} alt="" />
            <div className="hero-banner-copy">
              <PageHeader title="How your coffee subscription works" />
            </div>
          </div>
          <ol className="space-y-3">
            {["Pick your plan.", "Visit a partner café.", "Enjoy one cup a day."].map((step, i) => (
              <li key={step} className="flex gap-3 rounded-[16px] border border-border/50 bg-surface-muted px-4 py-3">
                <span className="flex size-7 shrink-0 items-center justify-center rounded-[10px] bg-accent text-[13px] font-semibold text-white">
                  {i + 1}
                </span>
                <span className="text-body text-cream-deep">{step}</span>
              </li>
            ))}
          </ol>
        </div>

        <form onSubmit={onSubscribe} className="space-y-3 lg:sticky lg:top-24">
          <PlanOption
            selected={plan === "pay"}
            onSelect={() => setPlan("pay")}
            title="Pay at café"
            detail={`30 cups · ${formatRupees(DAILY_HABIT_RUPEES)}`}
            price={`${formatRupees(PAY_AT_CAFE_TOTAL)} total`}
          />
          <PlanOption
            selected={plan === "monthly"}
            onSelect={() => setPlan("monthly")}
            title="Monthly · 30 cups"
            badge="Best value"
            detail={`Saves ${formatRupees(PAY_AT_CAFE_TOTAL - PASS_PRICE_PAISE / 100)}`}
            price={formatPaise(PASS_PRICE_PAISE)}
          />
          <PlanOption
            selected={plan === "yearly"}
            onSelect={() => setPlan("yearly")}
            title={`Yearly · ${YEARLY_CUPS} cups`}
            detail="Demo activates the monthly pass today"
            price={formatPaise(YEARLY_PASS_PAISE)}
          />
          <SubmitButton pending={pending} pendingLabel="Activating">
            {cta}
          </SubmitButton>
          <p className="text-center text-body-small text-text-secondary">
            {guest
              ? "Log in or create an account to subscribe. Demo checkout, no payment."
              : "Demo checkout only. No real payment is collected."}
          </p>
        </form>
      </div>
    </div>
  );
}

function PlanOption({
  selected,
  onSelect,
  title,
  detail,
  price,
  badge,
}: {
  selected: boolean;
  onSelect: () => void;
  title: string;
  detail: string;
  price: string;
  badge?: string;
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      className={`flex w-full items-start gap-3 rounded-[18px] border px-4 py-4 text-left transition-colors ${
        selected ? "border-accent bg-accent/10" : "border-border/60 bg-surface-muted"
      }`}
    >
      <span
        className={`mt-1 size-4 shrink-0 rounded-full border-2 ${
          selected ? "border-accent bg-accent" : "border-border"
        }`}
      />
      <span className="min-w-0 flex-1">
        <span className="flex flex-wrap items-center gap-2">
          <span className="text-body font-semibold text-cream-deep">{title}</span>
          {badge ? <span className="rounded-[8px] bg-accent px-2 py-0.5 text-[11px] font-semibold text-white">{badge}</span> : null}
        </span>
        <span className="mt-1 block text-body-small text-text-secondary">{detail}</span>
      </span>
      <span className="text-body font-semibold tabular-nums text-cream-deep">{price}</span>
    </button>
  );
}
