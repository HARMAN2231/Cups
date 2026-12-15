import Link from "next/link";
import { demoCheckout } from "@/lib/actions";
import { SubmitButton } from "@/components/submit-button";
import { Notice, PageHeader, primaryButtonClass } from "@/components/ui";
import { requireCustomer } from "@/lib/auth";
import { formatPaise, formatRupees } from "@/lib/format";
import { readNotice } from "@/lib/notices";
import { DAILY_HABIT_RUPEES, formatCups, PASS_PRICE_PAISE, redeemBlock } from "@/lib/pass-rules";
import { getPassSummary } from "@/lib/queries";

export const metadata = { title: "Your Pass" };

export default async function PassPage({
  searchParams,
}: {
  searchParams: Promise<{ subscribed?: string; notice?: string }>;
}) {
  const user = await requireCustomer();
  const { subscribed, notice: noticeKey } = await searchParams;
  const pass = getPassSummary(user.id);
  const notice = readNotice(noticeKey);
  const block = redeemBlock({
    active: pass.active,
    cupsUsed: pass.cupsUsed,
    redeemedToday: pass.redeemedToday,
  });

  return (
    <div className="mx-auto max-w-[520px] space-y-8">
      <PageHeader
        eyebrow="Your daily coffee ritual"
        title="A Better Way to Do Your Daily Coffee"
      />
      {subscribed === "1" ? (
        <Notice
          tone="success"
          title="Demo checkout complete"
          body="No real payment was collected. Your pass is active."
        />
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
            <Link href="/pass/pick" className={primaryButtonClass}>
              Redeem at a Cafe
            </Link>
          )}
        </div>
      ) : (
        <div className="space-y-6">
          <section className="space-y-3">
            <h2 className="text-h3 text-text-primary">Your Coffee Habit, Simplified</h2>
            <div className="grid grid-cols-2 gap-3">
              <article className="rounded-[22px] bg-surface-muted p-[18px]">
                <p className="text-label text-text-primary">Daily Cafe Spend</p>
                <p className="mt-3 text-h2 tabular-nums text-text-primary">
                  {formatRupees(DAILY_HABIT_RUPEES)}
                </p>
                <p className="mt-1 text-body-small text-text-primary">per day</p>
              </article>
              <article className="rounded-[22px] bg-accent p-[18px] text-white shadow-card">
                <p className="text-label text-white">Cafe Pass</p>
                <p className="mt-3 text-h2 tabular-nums">{formatPaise(PASS_PRICE_PAISE)}</p>
                <p className="mt-1 text-body-small text-white">subscription period</p>
              </article>
            </div>
          </section>
          <p className="text-body text-text-primary">
            Your pass is not active yet. Subscribe to start redeeming.
          </p>
          <form action={demoCheckout} className="space-y-3">
            <SubmitButton pendingLabel="Activating pass">
              {`Subscribe for ${formatPaise(PASS_PRICE_PAISE)}`}
            </SubmitButton>
            <p className="text-center text-body-small text-text-primary">
              Demo checkout only. No real payment is collected.
            </p>
          </form>
        </div>
      )}
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <li className="flex items-center justify-between gap-4 rounded-[22px] bg-surface px-[18px] py-4 shadow-card">
      <span className="text-body-small font-semibold text-text-primary">{label}</span>
      <span className="text-h2 tabular-nums text-text-primary">{value}</span>
    </li>
  );
}
