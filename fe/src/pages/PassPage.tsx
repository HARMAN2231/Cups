import { useEffect, useState, type FormEvent } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { api, type PassSummary } from "../api";
import { DoodleCup, Icon, Mascot } from "../components/art";
import { IconBubble, Notice, PageHeader, PillLink, StatTile, SubmitButton } from "../components/ui";
import { formatCups, formatPaise, formatRupees } from "../lib/format";
import { readNotice } from "../lib/notices";
import { loginTo, useAppMode } from "../lib/app-mode";
import { DAILY_HABIT_RUPEES, MAX_CUPS_PER_PASS, PASS_PRICE_PAISE, redeemBlock } from "../lib/pass";

const DAY = 86_400_000;
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function shortDate(ms: number) {
  const d = new Date(ms + 5.5 * 3_600_000);
  return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}`;
}

export function PassPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { guest } = useAppMode();
  const [pass, setPass] = useState<PassSummary | null>(null);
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

  const monthly = DAILY_HABIT_RUPEES * 30;
  const saved = monthly - PASS_PRICE_PAISE / 100;

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Pass"
        action={
          pass?.active ? (
            <span className="inline-flex h-10 items-center gap-1.5 rounded-full bg-espresso px-4 text-[14px] font-bold text-foam">
              <Icon name="check" size={16} strokeWidth={2.8} /> Active
            </span>
          ) : null
        }
      />

      {params.get("subscribed") === "1" ? (
        <Notice tone="success" title="Demo checkout complete" body="No real payment was collected. Your pass is active." />
      ) : null}
      {notice ? <Notice tone="warning" title={notice.title} body={notice.body} /> : null}

      {pass?.active ? (
        <div className="grid gap-5 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:items-start">
          <PunchCard pass={pass} />
          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-3">
              <StatTile value={String(pass.daysLeft)} label="days left" />
              <StatTile value={formatCups(pass.cupsUsed)} label="cups used" />
              <StatTile value={String(pass.cupsRemainingToday)} label="left today" />
            </div>
            {block === "daily_cap" || block === "pass_cap" ? (
              <div className="flex items-center gap-3 rounded-[24px] border-[1.5px] border-line bg-latte px-4 py-3.5">
                <IconBubble name="cup" />
                <div>
                  <p className="text-[15px] font-bold text-ink">
                    {block === "daily_cap" ? "Today's cup is done" : "All 30 cups used"}
                  </p>
                  <p className="mt-0.5 text-body-small text-mocha">
                    {block === "daily_cap"
                      ? "Your next code unlocks tomorrow on the India calendar."
                      : "This pass has been redeemed 30 times."}
                  </p>
                </div>
              </div>
            ) : (
              <PillLink to="/pass/pick">Get today's code</PillLink>
            )}
            <PillLink to="/cafes" variant="secondary" icon="store">
              Browse partner cafes
            </PillLink>
          </div>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-center lg:gap-12">
          <div className="relative hidden overflow-hidden rounded-[34px] bg-latte p-10 lg:block">
            <Mascot className="mx-auto w-full max-w-[360px]" />
            <p className="mt-4 text-center font-display text-[28px] font-extrabold text-espresso">Your coffee habit, simplified.</p>
          </div>
          <div className="space-y-5">
            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1.5 rounded-[26px] border-[1.5px] border-line bg-latte p-[18px]">
                <span className="text-[13px] font-semibold text-mocha">Paying per cup</span>
                <span className="font-display text-[28px] font-extrabold text-ink line-through decoration-2 sm:text-[32px]">
                  {formatRupees(monthly)}
                </span>
                <span className="text-[12px] text-mocha">{formatRupees(DAILY_HABIT_RUPEES)} × 30 days</span>
              </div>
              <div className="relative flex flex-col gap-1.5 overflow-hidden rounded-[26px] bg-espresso p-[18px] text-foam">
                <span className="text-[13px] font-semibold text-caramel-light">Cafe Pass</span>
                <span className="font-display text-[28px] font-extrabold sm:text-[32px]">{formatPaise(PASS_PRICE_PAISE)}</span>
                <span className="text-[12px] text-foam-muted">for 30 days</span>
              </div>
            </div>
            <div className="flex items-center gap-2.5 rounded-[22px] border-2 border-dashed border-caramel bg-foam px-4 py-3">
              <Icon name="spark" size={22} className="text-caramel" />
              <span className="text-[15px] text-ink">
                You keep <b className="font-display text-[18px] text-espresso">{formatRupees(saved)}</b> a month
              </span>
            </div>
            <ul className="space-y-3">
              {[
                ["cup", "30 cups across six partner cafes"],
                ["clock", "One visit a day, at any partner"],
                ["lock", "Six-digit codes that last five minutes"],
              ].map(([icon, text]) => (
                <li key={text} className="flex items-center gap-3 text-[15px] text-ink">
                  <IconBubble name={icon as "cup"} />
                  {text}
                </li>
              ))}
            </ul>
            {guest ? (
              <div className="space-y-2.5 pt-1">
                <PillLink to={loginTo("/pass")}>Get my pass</PillLink>
                <p className="text-center text-[12px] text-mocha">Log in or create an account to subscribe. Demo checkout, no payment.</p>
              </div>
            ) : (
              <form onSubmit={onCheckout} className="space-y-2.5 pt-1">
                <SubmitButton pending={pending} pendingLabel="Activating pass">
                  {`Subscribe for ${formatPaise(PASS_PRICE_PAISE)}`}
                </SubmitButton>
                <p className="text-center text-[12px] text-mocha">Demo checkout. No real payment is collected.</p>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

/** 30 dots that fill as cups are used (half dots for 1.5-cup cafes). */
function PunchCard({ pass }: { pass: PassSummary }) {
  const used = pass.cupsUsed;
  const left = MAX_CUPS_PER_PASS - used;
  const start = pass.subscription?.startsAt;
  const end = pass.subscription?.endsAt ?? (start ? start + 30 * DAY : undefined);
  return (
    <div className="relative overflow-hidden rounded-[32px] bg-espresso p-6 text-foam sm:p-7">
      <span className="pointer-events-none absolute -right-6 -top-6 size-32 rounded-full border-2 border-dashed border-caramel-light/50" />
      <DoodleCup className="pointer-events-none absolute -bottom-4 -right-2 hidden w-32 opacity-40 sm:block" />
      <p className="text-label uppercase tracking-[0.1em] text-caramel-light">
        Cup card{start && end ? ` · ${shortDate(start)} – ${shortDate(end)}` : ""}
      </p>
      <p className="mt-2 flex items-baseline gap-2">
        <span className="font-display text-[46px] font-extrabold leading-none sm:text-[56px]">{formatCups(left)}</span>
        <span className="text-[15px] text-foam-muted">of 30 cups left</span>
      </p>
      <ol
        aria-label={`${formatCups(used)} of 30 cups used`}
        className="relative mt-6 grid max-w-[380px] grid-cols-10 gap-x-1.5 gap-y-2.5"
      >
        {Array.from({ length: MAX_CUPS_PER_PASS }, (_, i) => {
          const fill = Math.max(0, Math.min(1, used - i));
          return (
            <li
              key={i}
              aria-hidden="true"
              className="relative flex aspect-square items-center justify-center overflow-hidden rounded-full border-2"
              style={{ borderColor: fill > 0 ? "#e8a96b" : "rgba(251,246,232,0.3)" }}
            >
              {fill > 0 ? (
                <span className="absolute inset-y-0 left-0 bg-caramel-light" style={{ width: `${fill * 100}%` }} />
              ) : null}
              {fill === 1 ? <Icon name="check" size={13} strokeWidth={3} className="relative text-espresso" /> : null}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
