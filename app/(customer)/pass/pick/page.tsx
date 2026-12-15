import Link from "next/link";
import { createRedemptionCode } from "@/lib/actions";
import { SubmitButton } from "@/components/submit-button";
import { CityFilter } from "@/components/city-filter";
import { Notice, PageHeader, textLinkClass } from "@/components/ui";
import { requireCustomer } from "@/lib/auth";
import { readNotice } from "@/lib/notices";
import { redeemBlock } from "@/lib/pass-rules";
import { getPassSummary, listCafes, listCities } from "@/lib/queries";

export const metadata = { title: "Choose a Cafe" };

export default async function CafePickerPage({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string; city?: string }>;
}) {
  const user = await requireCustomer();
  const { notice: noticeKey, city } = await searchParams;
  const pass = getPassSummary(user.id);
  const notice = readNotice(noticeKey);
  const block = redeemBlock({
    active: pass.active,
    cupsUsed: pass.cupsUsed,
    redeemedToday: pass.redeemedToday,
  });
  const cities = listCities();
  const selected = city && cities.includes(city) ? city : "";
  const cafes = listCafes(selected || undefined);

  return (
    <div className="mx-auto max-w-[520px] space-y-6">
      <PageHeader title="Choose a Cafe" subtitle="Where would you like to use your pass?" />
      {notice ? <Notice tone="warning" title={notice.title} body={notice.body} /> : null}
      {block ? null : <CityFilter cities={cities} value={selected || "all"} basePath="/pass/pick" />}
      {block ? (
        <Notice
          tone="warning"
          title={block === "inactive" ? "Pass not active" : block === "daily_cap" ? "Already redeemed today" : "All 30 cups used"}
          body={
            block === "inactive"
              ? "Your pass is not active yet. Subscribe to start redeeming."
              : block === "daily_cap"
                ? "This pass includes one coffee each day. You can redeem again tomorrow."
                : "This pass has already been redeemed 30 times."
          }
        />
      ) : cafes.length === 0 ? (
        <Notice tone="warning" title="No Cafes Found" body="Try another city or clear your filter." />
      ) : (
        <form action={createRedemptionCode} className="space-y-4">
          <input type="hidden" name="returnTo" value="/pass/pick" />
          <fieldset className="space-y-3">
            <legend className="sr-only">Participating cafes</legend>
            {cafes.map((cafe, index) => (
              <label
                key={cafe.id}
                className="flex min-h-11 cursor-pointer items-center gap-3 rounded-[22px] border border-border bg-surface p-[18px] shadow-card has-[:checked]:border-accent"
              >
                <input
                  type="radio"
                  name="cafeId"
                  value={cafe.id}
                  required
                  defaultChecked={index === 0}
                  className="size-5 accent-accent"
                />
                <span>
                  <span className="block text-h3 text-text-primary">{cafe.name}</span>
                  <span className="mt-1 block text-body-small text-text-primary">
                    {cafe.shortAddress}, {cafe.city}
                  </span>
                </span>
              </label>
            ))}
          </fieldset>
          <SubmitButton pendingLabel="Preparing code">Continue</SubmitButton>
        </form>
      )}
      <Link href="/pass" className={textLinkClass}>
        Back to Pass
      </Link>
    </div>
  );
}
