import Link from "next/link";
import { notFound } from "next/navigation";
import { createRedemptionCode } from "@/lib/actions";
import { LiveCode } from "@/components/live-code";
import { SubmitButton } from "@/components/submit-button";
import { Notice, PageHeader, textLinkClass } from "@/components/ui";
import { requireCustomer } from "@/lib/auth";
import { readNotice } from "@/lib/notices";
import { codeClock, getCafe, getCodeForUser, getPassSummary } from "@/lib/queries";

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ notice?: string }>;
};

export const metadata = { title: "Your Coffee Code" };

export default async function CodePage({ params, searchParams }: Props) {
  const user = await requireCustomer();
  const { id } = await params;
  const { notice: noticeKey } = await searchParams;
  const code = getCodeForUser(id, user.id);
  if (!code) notFound();
  const cafe = getCafe(code.cafeId);
  if (!cafe) notFound();

  const pass = getPassSummary(user.id);
  const notice = readNotice(noticeKey);
  const clock = codeClock(code);
  const canReplace = pass.cupsRemainingToday === 1;

  let stateTitle = "Code Expired";
  let stateBody = "This code has expired. Generate a new code to show at the counter.";
  let tone: "warning" | "success" = "warning";
  if (code.consumedAt) {
    stateTitle = "Code Redeemed";
    stateBody = "This code has been redeemed. The cafe has confirmed your cup.";
    tone = "success";
  } else if (code.cancelledAt) {
    stateTitle = "Code Replaced";
    stateBody = "A newer code replaced this one.";
  }

  return (
    <div className="mx-auto max-w-[520px] space-y-6">
      <PageHeader title="Your Coffee Code" subtitle="Show this code at the cafe counter." />
      {notice ? <Notice tone="warning" title={notice.title} body={notice.body} /> : null}
      {clock.usable ? (
        <LiveCode code={code.code} cafeName={cafe.name} remainingMs={clock.remainingMs} />
      ) : (
        <div className="space-y-4">
          <p className="text-center text-h2 text-text-primary">{cafe.name}</p>
          <Notice tone={tone} title={stateTitle} body={stateBody} />
        </div>
      )}
      {canReplace ? (
        <form action={createRedemptionCode}>
          <input type="hidden" name="cafeId" value={cafe.id} />
          <input type="hidden" name="returnTo" value={`/code/${code.id}`} />
          <SubmitButton variant="secondary" pendingLabel="Generating code">
            Generate New Code
          </SubmitButton>
        </form>
      ) : null}
      <Link href="/pass" className={textLinkClass}>
        Back to Pass
      </Link>
    </div>
  );
}
