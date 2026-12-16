import { Link } from "react-router-dom";
import { MarketingChrome } from "../components/marketing-chrome";
import { PageHeader, primaryButtonClass, secondaryButtonClass } from "../components/ui";
import { formatPaise, formatRupees } from "../lib/format";
import { DAILY_HABIT_RUPEES, PASS_PRICE_PAISE } from "../lib/pass";
import { PAGE_THEMES } from "../premium/themes";
import { ScrollReveal, ScrollStagger, staggerItem } from "../premium/ScrollReveal";
import { motion } from "motion/react";
import "./marketing.css";

export function AboutPage() {
  return (
    <MarketingChrome>
      <ScrollReveal>
        <div className="hero-banner">
          <img src={PAGE_THEMES.about} alt="" />
          <div className="hero-banner-copy">
            <PageHeader
              eyebrow="About Cafe Pass"
              title="Brewed for daily drinkers"
              subtitle={`${formatPaise(PASS_PRICE_PAISE)} for 30 days. One visit a day at partner cafes.`}
            />
          </div>
        </div>
      </ScrollReveal>

      <section className="marketing-section">
        <h2>Cup cost by cafe</h2>
        <p>Each cafe takes a fixed number of cups from the 30 on your pass.</p>
        <ul className="marketing-list mt-4">
          <li>
            <strong>1 cup</strong>
            <span>South Yard · Station Counter · Morning Kiln</span>
          </li>
          <li>
            <strong>1.5 cups</strong>
            <span>Milk and Rye · Salt Window</span>
          </li>
          <li>
            <strong>2 cups</strong>
            <span>Third Pour</span>
          </li>
        </ul>
      </section>

      <section className="marketing-section">
        <h2>One visit a day</h2>
        <p>Pick a cafe, get a code, and that India calendar day is used.</p>
        <ScrollStagger className="marketing-steps mt-4">
          {[
            {
              img: "/site/assets/img/ch-counter.jpg",
              title: "The counter you chose",
              body: "The code is for that cafe only. Another counter will refuse it.",
            },
            {
              img: "/site/assets/img/ch-code.jpg",
              title: "Six digits",
              body: "The code lasts five minutes. A new code cancels the one still open.",
            },
            {
              img: "/site/assets/img/ch-date.jpg",
              title: "That date is used",
              body: "The pass will not write another code until the next India date.",
            },
          ].map((step) => (
            <motion.article key={step.title} variants={staggerItem}>
              <img src={step.img} alt="" loading="lazy" />
              <div className="copy">
                <h3>{step.title}</h3>
                <p>{step.body}</p>
              </div>
            </motion.article>
          ))}
        </ScrollStagger>
      </section>

      <section className="marketing-section">
        <h2>The month</h2>
        <p>
          The pass holds 30 cups. A day you skip is gone, and the next morning still allows one visit.
        </p>
      </section>

      <section className="marketing-section" id="questions">
        <h2>Questions</h2>
        <div className="marketing-grid mt-4">
          {[
            {
              q: "A missed day on the pass",
              a: "That day's cup stays unused. It is not moved onto the next morning.",
            },
            {
              q: "Checkout for the pass",
              a: "Checkout is a demo. The button stores a pass and takes no payment.",
            },
            {
              q: "Cups left on the pass",
              a: "One cup left still covers a 1-cup cafe. The pass will not write a code beyond 30.",
            },
            {
              q: "Cities",
              a: "Partner cafes in Bengaluru and Mumbai, listed under cup cost.",
            },
          ].map((item) => (
            <article key={item.q} className="marketing-card">
              <h3>{item.q}</h3>
              <p>{item.a}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="marketing-section">
        <h2>Start a pass</h2>
        <p>
          {formatPaise(PASS_PRICE_PAISE)} for 30 days. A daily cup at {formatRupees(DAILY_HABIT_RUPEES)} is{" "}
          {formatRupees(DAILY_HABIT_RUPEES * 30)} over the same stretch.
        </p>
        <div className="marketing-cta">
          <Link to="/start" className={`${primaryButtonClass} !w-auto min-w-[160px]`}>
            Start a pass
          </Link>
          <Link to="/contact" className={`${secondaryButtonClass} !w-auto min-w-[140px]`}>
            Contact
          </Link>
        </div>
      </section>
    </MarketingChrome>
  );
}
