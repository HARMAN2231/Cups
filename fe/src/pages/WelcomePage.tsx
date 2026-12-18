import { motion, useReducedMotion } from "motion/react";
import { Link } from "react-router-dom";
import { DoodleCup, Icon, Mascot } from "../components/art";
import { MarketingChrome } from "../components/marketing-chrome";
import { PillLink } from "../components/ui";

const ease = [0.22, 1, 0.36, 1] as const;

const cafes = [
  { name: "Milk and Rye", area: "Koramangala", img: "/images/milk-and-rye.jpg", cups: "1.5" },
  { name: "South Yard", area: "Indiranagar", img: "/images/south-yard.jpg", cups: "1" },
  { name: "Salt Window", area: "Colaba", img: "/images/salt-window.jpg", cups: "1.5" },
];

const steps = [
  { n: "01", title: "Get the pass", body: "₹2,999 holds 30 cups for 30 days." },
  { n: "02", title: "Pick a counter", body: "Choose any of six partner cafes, once a day." },
  { n: "03", title: "Show your code", body: "Six digits, valid five minutes. The desk pours." },
];

export function WelcomePage() {
  const reduced = useReducedMotion();
  const rise = (delay: number) =>
    reduced ? {} : { initial: { opacity: 0, y: 18 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.6, ease, delay } };

  return (
    <MarketingChrome bare>
      <section className="mx-auto grid max-w-[1200px] items-center gap-8 px-5 pb-10 pt-6 lg:grid-cols-[1.05fr_1fr] lg:gap-12 lg:px-10 lg:pb-20 lg:pt-14">
        <div className="order-2 lg:order-1">
          <motion.p {...rise(0)} className="inline-flex items-center gap-2 rounded-full border-[1.5px] border-line bg-latte px-3.5 py-1.5 text-[13px] font-bold text-espresso">
            <Icon name="spark" size={16} className="text-caramel" /> Now pouring in Bengaluru &amp; Mumbai
          </motion.p>
          <motion.h1 {...rise(0.06)} className="mt-5 text-[48px] leading-[0.95] tracking-[-0.03em] sm:text-[64px] lg:text-[84px]">
            Sip daily.
            <br />
            <span className="relative inline-block">
              Pay monthly.
              <svg viewBox="0 0 300 20" className="absolute -bottom-2 left-0 h-4 w-full text-caramel" fill="none" aria-hidden="true">
                <path d="M4 14c60-10 140-12 292-4" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
              </svg>
            </span>
          </motion.h1>
          <motion.p {...rise(0.12)} className="mt-6 max-w-[460px] text-[17px] leading-relaxed text-mocha lg:text-[18px]">
            One Cafe Pass, 30 cups, six partner cafes. Show a six-digit code at the counter and your coffee is
            already paid for.
          </motion.p>
          <motion.div {...rise(0.18)} className="mt-8 flex max-w-[460px] flex-col gap-3 sm:flex-row">
            <PillLink to="/start" className="sm:flex-1">
              Get my pass
            </PillLink>
            <Link
              to="/login"
              className="inline-flex min-h-[58px] items-center justify-center rounded-full border-2 border-espresso px-7 font-display text-[18px] font-extrabold text-espresso hover:bg-latte"
            >
              Log in
            </Link>
          </motion.div>
          <motion.p {...rise(0.21)} className="mt-4 text-[15px] text-mocha">
            Just looking?{" "}
            <Link to="/app" className="font-bold text-espresso underline underline-offset-4">
              Explore the app without logging in
            </Link>
          </motion.p>
          <motion.dl {...rise(0.24)} className="mt-9 grid max-w-[460px] grid-cols-3 gap-3">
            {[
              ["₹2,999", "for 30 days"],
              ["30", "cups a pass"],
              ["6", "partner cafes"],
            ].map(([v, l]) => (
              <div key={l} className="rounded-[20px] border-[1.5px] border-line bg-latte px-3.5 py-3">
                <dt className="sr-only">{l}</dt>
                <dd className="font-display text-[22px] font-extrabold text-espresso sm:text-[26px]">{v}</dd>
                <dd className="text-[12px] text-mocha">{l}</dd>
              </div>
            ))}
          </motion.dl>
        </div>

        <motion.div
          className="relative order-1 mx-auto w-full max-w-[290px] sm:max-w-[420px] lg:order-2 lg:max-w-[520px]"
          initial={reduced ? false : { opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.7, ease, delay: 0.1 }}
        >
          <div className="absolute inset-[4%] rounded-full bg-latte" aria-hidden="true" />
          <Mascot className="relative w-full" />
          <div className="absolute -left-2 bottom-[10%] hidden rotate-[-4deg] rounded-[22px] bg-espresso px-4 py-3 text-foam shadow-floating sm:block">
            <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-caramel-light">Today's code</p>
            <p className="font-display text-[26px] font-extrabold tracking-[0.06em]">739 979</p>
          </div>
          <div className="absolute -right-1 top-[12%] hidden rotate-[5deg] rounded-full border-2 border-espresso bg-foam px-4 py-2 font-display text-[15px] font-extrabold text-espresso sm:block">
            You keep ₹5,401
          </div>
        </motion.div>
      </section>

      <section className="bg-espresso text-foam">
        <div className="mx-auto max-w-[1200px] px-5 py-14 lg:px-10 lg:py-20">
          <div className="flex items-end justify-between gap-6">
            <h2 className="max-w-[520px] text-[34px] leading-[1.02] !text-foam lg:text-[48px]">Three steps to your cup</h2>
            <DoodleCup className="hidden w-28 lg:block" />
          </div>
          <ol className="mt-8 grid gap-4 md:grid-cols-3">
            {steps.map((s) => (
              <li key={s.n} className="rounded-[28px] border-[1.5px] border-foam/15 bg-foam/[0.04] p-6">
                <span className="font-display text-[15px] font-extrabold text-caramel-light">{s.n}</span>
                <h3 className="mt-3 text-[24px] font-extrabold">{s.title}</h3>
                <p className="mt-2 text-[15px] text-foam-muted">{s.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="mx-auto max-w-[1200px] px-5 py-14 lg:px-10 lg:py-20">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 className="text-[34px] leading-[1.02] lg:text-[48px]">A few of our counters</h2>
          <Link to="/about" className="text-[15px] font-bold text-espresso underline underline-offset-4">
            See all six
          </Link>
        </div>
        <div className="no-scrollbar -mx-5 mt-8 flex snap-x gap-4 overflow-x-auto px-5 md:mx-0 md:grid md:grid-cols-3 md:overflow-visible md:px-0">
          {cafes.map((c) => (
            <article key={c.name} className="w-[78%] shrink-0 snap-start rounded-[28px] border-[1.5px] border-line bg-latte p-2 md:w-auto">
              <div className="relative aspect-[4/3] overflow-hidden rounded-[22px]">
                <img src={c.img} alt={`Inside ${c.name}`} className="photo" loading="lazy" />
                <span className="absolute right-3 top-3 rounded-full bg-foam px-3 py-1.5 font-display text-[13px] font-extrabold text-espresso">
                  {c.cups} cup{c.cups === "1" ? "" : "s"}
                </span>
              </div>
              <div className="px-2.5 pb-2 pt-3">
                <h3 className="text-[19px] font-extrabold text-espresso">{c.name}</h3>
                <p className="text-[13px] text-mocha">{c.area}</p>
              </div>
            </article>
          ))}
        </div>
      </section>
    </MarketingChrome>
  );
}
