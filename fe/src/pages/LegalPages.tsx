import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { MarketingChrome } from "../components/marketing-chrome";
import { PageHeader } from "../components/ui";
import { formatPaise } from "../lib/format";
import { PASS_PRICE_PAISE } from "../lib/pass";

function Legal({ title, subtitle, children }: { title: string; subtitle: string; children: ReactNode }) {
  return (
    <MarketingChrome>
      <article className="mx-auto max-w-[720px]">
        <PageHeader eyebrow="Legal" title={title} subtitle={subtitle} />
        <div className="mt-8 space-y-4 rounded-[30px] border-[1.5px] border-line bg-latte p-6 text-[16px] leading-relaxed text-ink sm:p-8 [&_a]:font-bold [&_a]:text-espresso [&_a]:underline [&_a]:underline-offset-4">
          {children}
        </div>
      </article>
    </MarketingChrome>
  );
}

export function PrivacyPage() {
  return (
    <Legal title="Privacy" subtitle="How Cafe Pass handles account and redemption data.">
      <p>
        The pass stores the name, email, and phone you type at signup, plus the cafe, date, and cup cost of each
        redemption.
      </p>
      <p>Demo checkout stores a subscription and does not store a card number, because no payment is taken.</p>
      <p>
        <Link to="/contact">Contact us</Link> with privacy questions.
      </p>
    </Legal>
  );
}

export function TermsPage() {
  return (
    <Legal title="Terms" subtitle="A short summary of how the pass works.">
      <p>
        The pass costs {formatPaise(PASS_PRICE_PAISE)} for 30 days and holds 30 cups. One visit a day, on the India
        calendar.
      </p>
      <p>
        A standard cafe takes 1 cup, a 1.5-cup cafe takes 1.5, and a 2-cup cafe takes 2. A missed day is not added back.
        The redemption code lasts five minutes and works at one cafe.
      </p>
      <p>Checkout on this site is a demo and takes no payment.</p>
      <p>
        <Link to="/about">Back to How it works</Link>
      </p>
    </Legal>
  );
}
