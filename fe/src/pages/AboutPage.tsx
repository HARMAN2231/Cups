import { motion } from "motion/react";
import { DoodleCup } from "../components/art";
import { MarketingChrome } from "../components/marketing-chrome";
import { Eyebrow, PillLink } from "../components/ui";
import { formatPaise, formatRupees } from "../lib/format";
import { DAILY_HABIT_RUPEES, PASS_PRICE_PAISE } from "../lib/pass";
import { ScrollReveal, ScrollStagger, staggerItem } from "../premium/ScrollReveal";

const tiers = [
  { cups: "1 cup", cafes: "South Yard · Station Counter · Morning Kiln" },
  { cups: "1.5 cups", cafes: "Milk and Rye · Salt Window" },
  { cups: "2 cups", cafes: "Third Pour" },
];

const steps = [
  { img: "/site/assets/img/ch-counter.jpg", title: "The counter you chose", body: "The code is for that cafe only. Another counter will refuse it." },
  { img: "/site/assets/img/ch-code.jpg", title: "Six digits", body: "The code lasts five minutes. A new code cancels the one still open." },
  { img: "/site/assets/img/ch-date.jpg", title: "That date is used", body: "The pass will not write another code until the next India date." },
];

const faqs = [
  { q: "A missed day on the pass", a: "That day's cup stays unused. It is not moved onto the next morning." },
  { q: "Checkout for the pass", a: "Checkout is a demo. The button stores a pass and takes no payment." },
  { q: "Cups left on the pass", a: "One cup left still covers a 1-cup cafe. The pass will not write a code beyond 30." },
  { q: "Cities", a: "Partner cafes in Bengaluru and Mumbai, listed under cup cost." },
];

export function AboutPage() {
  return (
    <MarketingChrome>
      <ScrollReveal>
        <section className="relative overflow-hidden rounded-[34px] bg-espresso px-6 py-10 text-foam sm:px-10 lg:px-14 lg:py-16">
          <DoodleCup className="pointer-events-none absolute -bottom-4 right-2 hidden w-44 opacity-80 sm:block" />
          <Eyebrow light>How it works</Eyebrow>
          <h1 className="mt-3 max-w-[620px] text-[40px] leading-[1] !text-foam lg:text-[60px]">Brewed for daily drinkers</h1>
          <p className="mt-4 max-w-[480px] text-[16px] text-foam-muted">
            {formatPaise(PASS_PRICE_PAISE)} for 30 days. One visit a day at partner cafes.
          </p>
        </section>
      </ScrollReveal>

      <section className="mt-14 grid gap-8 lg:grid-cols-[1fr_1.3fr] lg:gap-14">
        <div>
          <h2 className="text-[30px] leading-tight lg:text-[38px]">Cup cost by cafe</h2>
          <p className="mt-2 text-[16px] text-mocha">Each cafe takes a fixed number of cups from the 30 on your pass.</p>
        </div>
        <ul className="space-y-3">
          {tiers.map((t) => (
            <li key={t.cups} className="flex flex-col gap-1 rounded-[24px] border-[1.5px] border-line bg-latte px-5 py-4 sm:flex-row sm:items-center sm:gap-5">
              <span className="w-[110px] shrink-0 font-display text-[22px] font-extrabold text-espresso">{t.cups}</span>
              <span className="text-[15px] text-ink">{t.cafes}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-16">
        <h2 className="text-[30px] leading-tight lg:text-[38px]">One visit a day</h2>
        <p className="mt-2 text-[16px] text-mocha">Pick a cafe, get a code, and that India calendar day is used.</p>
        <ScrollStagger className="mt-6 grid gap-4 md:grid-cols-3">
          {steps.map((s, i) => (
            <motion.article key={s.title} variants={staggerItem} className="rounded-[28px] border-[1.5px] border-line bg-latte p-2">
              <div className="relative aspect-[4/3] overflow-hidden rounded-[22px]">
                <img src={s.img} alt="" loading="lazy" className="photo" />
                <span className="absolute left-3 top-3 flex size-10 items-center justify-center rounded-full bg-espresso font-display text-[15px] font-extrabold text-foam">
                  {i + 1}
                </span>
              </div>
              <div className="px-3 pb-3 pt-4">
                <h3 className="text-[19px] font-extrabold text-espresso">{s.title}</h3>
                <p className="mt-1 text-[14px] text-mocha">{s.body}</p>
              </div>
            </motion.article>
          ))}
        </ScrollStagger>
      </section>

      <section className="mt-16 rounded-[30px] border-2 border-dashed border-line px-6 py-8 lg:px-10">
        <h2 className="text-[26px] lg:text-[32px]">The month</h2>
        <p className="mt-2 max-w-[640px] text-[16px] text-ink">
          The pass holds 30 cups. A day you skip is gone, and the next morning still allows one visit.
        </p>
      </section>

      <section className="mt-16" id="questions">
        <h2 className="text-[30px] leading-tight lg:text-[38px]">Questions</h2>
        <div className="mt-6 grid gap-3 md:grid-cols-2">
          {faqs.map((f) => (
            <details key={f.q} className="group rounded-[24px] border-[1.5px] border-line bg-latte px-5 py-4 open:bg-foam">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3 font-display text-[18px] font-extrabold text-espresso">
                {f.q}
                <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-espresso text-foam transition-transform group-open:rotate-45" aria-hidden="true">
                  +
                </span>
              </summary>
              <p className="mt-2 text-[15px] text-mocha">{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="mt-16 grid items-center gap-6 rounded-[34px] bg-latte p-6 sm:p-10 lg:grid-cols-[1.4fr_1fr]">
        <div>
          <h2 className="text-[30px] leading-tight lg:text-[40px]">Start a pass</h2>
          <p className="mt-2 text-[16px] text-mocha">
            {formatPaise(PASS_PRICE_PAISE)} for 30 days. A daily cup at {formatRupees(DAILY_HABIT_RUPEES)} is{" "}
            {formatRupees(DAILY_HABIT_RUPEES * 30)} over the same stretch.
          </p>
        </div>
        <div className="space-y-3">
          <PillLink to="/start">Start a pass</PillLink>
          <PillLink to="/contact" variant="secondary" icon="mail">
            Contact us
          </PillLink>
        </div>
      </section>
    </MarketingChrome>
  );
}
