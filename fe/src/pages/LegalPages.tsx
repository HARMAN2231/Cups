import { Link } from "react-router-dom";
import { MarketingChrome } from "../components/marketing-chrome";
import { PageHeader, textLinkClass } from "../components/ui";
import { formatPaise } from "../lib/format";
import { PASS_PRICE_PAISE } from "../lib/pass";
import { ScrollReveal } from "../premium/ScrollReveal";
import "./marketing.css";

export function PrivacyPage() {
  return (
    <MarketingChrome>
      <ScrollReveal>
        <PageHeader eyebrow="Legal" title="Privacy" subtitle="How Cafe Pass handles account and redemption data." />
      </ScrollReveal>
      <div className="marketing-prose marketing-section">
        <p>
          The pass stores the name, email, and phone you type at signup, plus the cafe, date, and cup cost of each
          redemption.
        </p>
        <p>
          Demo checkout stores a subscription and does not store a card number, because no payment is taken.
        </p>
        <p>
          <Link to="/contact" className={textLinkClass}>
            Contact us
          </Link>{" "}
          with privacy questions.
        </p>
      </div>
    </MarketingChrome>
  );
}

export function TermsPage() {
  return (
    <MarketingChrome>
      <ScrollReveal>
        <PageHeader eyebrow="Legal" title="Terms" subtitle="A short summary of how the pass works." />
      </ScrollReveal>
      <div className="marketing-prose marketing-section">
        <p>
          The pass costs {formatPaise(PASS_PRICE_PAISE)} for 30 days and holds 30 cups. One visit a day, on the India
          calendar.
        </p>
        <p>
          A standard cafe takes 1 cup, a 1.5-cup cafe takes 1.5, and a 2-cup cafe takes 2. A missed day is not added
          back. The redemption code lasts five minutes and works at one cafe.
        </p>
        <p>Checkout on this site is a demo and takes no payment.</p>
        <p>
          <Link to="/about" className={textLinkClass}>
            Back to About
          </Link>
        </p>
      </div>
    </MarketingChrome>
  );
}
