import { useEffect, useState, type FormEvent } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import { motion } from "motion/react";
import { useAuth } from "../auth";
import { Field, Notice, SubmitButton, SurfaceCard, textLinkClass } from "./ui";
import { formatPaise } from "../lib/format";
import { PASS_PRICE_PAISE } from "../lib/pass";
import { ScrollReveal, ScrollStagger, staggerItem } from "../premium/ScrollReveal";
import "../pages/marketing.css";

/** /about and /contact → guest landing anchors; signed-in customers get product pages. */
export function StoryAnchorRedirect({ hash }: { hash: "#how-it-works" | "#about" | "#contact" }) {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (user?.role === "cafe") return <Navigate to="/cafe" replace />;
  if (user?.role === "customer") {
    if (hash === "#contact") return <Navigate to="/profile" replace />;
    return <Navigate to="/plans" replace />;
  }
  return <Navigate to={`/${hash}`} replace />;
}

const HOW_STEPS = [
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
] as const;

const FAQ = [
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
    a: "Partner cafes across major Indian cities — filter by city on Home or Cafés.",
  },
] as const;

const CUP_COSTS = [
  { cups: "1 cup", cafes: "South Yard · Station Counter · Morning Kiln" },
  { cups: "1.5 cups", cafes: "Milk and Rye · Salt Window" },
  { cups: "2 cups", cafes: "Third Pour" },
] as const;

const COFFEE_TYPES = [
  {
    name: "Espresso",
    tag: "Bold & short",
    body: "A concentrated shot with crema on top. The backbone of most café drinks.",
    img: "/images/coffees/espresso.jpg",
  },
  {
    name: "Cappuccino",
    tag: "Foam classic",
    body: "Equal parts espresso, steamed milk, and airy foam — cozy and balanced.",
    img: "/images/coffees/cappuccino.jpg",
  },
  {
    name: "Latte",
    tag: "Silky milk",
    body: "More steamed milk, thinner foam. Smooth canvas for latte art.",
    img: "/images/coffees/latte.jpg",
  },
  {
    name: "Iced latte",
    tag: "Chilled",
    body: "Espresso over cold milk and ice. Same pass cup, summer-friendly.",
    img: "/images/coffees/iced-latte.jpg",
  },
  {
    name: "Filter / pour-over",
    tag: "Clean cup",
    body: "Hot water through grounds. Bright acidity and clearer origin flavors.",
    img: "/images/coffees/filter.jpg",
  },
  {
    name: "Cold brew",
    tag: "Slow steep",
    body: "Grounds steeped cold for hours — low acid, chocolatey and easy to sip.",
    img: "/images/coffees/cold-brew.jpg",
  },
] as const;

const FUN_FACTS = [
  {
    title: "Coffee was once banned",
    body: "In the 16th century some cities tried to outlaw coffeehouses — they were too good at sparking conversation.",
  },
  {
    title: "Goats found it first",
    body: "Legend says an Ethiopian goatherd noticed his flock bouncing after eating coffee cherries.",
  },
  {
    title: "Finland leads the world",
    body: "Finns drink the most coffee per person — roughly four cups a day on average.",
  },
  {
    title: "Beans are seeds",
    body: "A coffee “bean” is the seed of a cherry. Most cherries hold two seeds.",
  },
  {
    title: "Espresso means pressed out",
    body: "The name comes from Italian for “forced out” — hot water pressed through fine grounds.",
  },
  {
    title: "One tree, many cups",
    body: "A healthy coffee tree can yield enough cherries for about one to two kilos of green beans a year.",
  },
] as const;

/** Scroll to hash targets after route/hash changes (Welcome + Home anchors). */
export function ScrollToHash() {
  const { hash, pathname } = useLocation();

  useEffect(() => {
    if (!hash) return;
    const id = hash.replace(/^#/, "");
    const run = () => {
      const el = document.getElementById(id);
      if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
    };
    const t = window.setTimeout(run, 80);
    return () => window.clearTimeout(t);
  }, [hash, pathname]);

  return null;
}

export function HowItWorksSection() {
  return (
    <ScrollReveal>
      <section className="marketing-section" id="how-it-works">
        <h2>How it works</h2>
        <p>Pick a cafe, get a code, and that India calendar day is used.</p>
        <ScrollStagger className="marketing-steps mt-4">
          {HOW_STEPS.map((step) => (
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
    </ScrollReveal>
  );
}

export function CoffeeTypesSection() {
  return (
    <ScrollReveal>
      <section className="marketing-section" id="coffees">
        <h2>Drinks on the pass</h2>
        <p>One visit a day — pick the style that fits your mood. Partner cafés pour these classics and more.</p>
        <ScrollStagger className="coffee-types mt-4">
          {COFFEE_TYPES.map((drink) => (
            <motion.article key={drink.name} className="coffee-type-card" variants={staggerItem}>
              <img src={drink.img} alt="" loading="lazy" />
              <div className="copy">
                <span className="tag">{drink.tag}</span>
                <h3>{drink.name}</h3>
                <p>{drink.body}</p>
              </div>
            </motion.article>
          ))}
        </ScrollStagger>
      </section>
    </ScrollReveal>
  );
}

export function FunFactsSection() {
  const [index, setIndex] = useState(0);
  const featured = FUN_FACTS[index % FUN_FACTS.length];

  return (
    <ScrollReveal>
      <section className="marketing-section" id="fun-facts">
        <h2>Coffee fun facts</h2>
        <p>Tap the spotlight card for another fact — then scroll the rest.</p>
        <ScrollStagger className="fun-facts mt-4">
          <motion.div variants={staggerItem}>
            <button
              type="button"
              className="fun-fact-card fun-fact-featured"
              onClick={() => setIndex((i) => (i + 1) % FUN_FACTS.length)}
              aria-label="Show next fun fact"
            >
              <p className="eyebrow">Did you know? · {index + 1}/{FUN_FACTS.length}</p>
              <h3>{featured.title}</h3>
              <p>{featured.body}</p>
              <p className="hint">Tap for another →</p>
            </button>
          </motion.div>
          {FUN_FACTS.filter((_, i) => i !== index % FUN_FACTS.length)
            .slice(0, 4)
            .map((fact) => (
              <motion.article key={fact.title} className="fun-fact-card" variants={staggerItem}>
                <p className="eyebrow">Fun fact</p>
                <h3>{fact.title}</h3>
                <p>{fact.body}</p>
              </motion.article>
            ))}
        </ScrollStagger>
      </section>
    </ScrollReveal>
  );
}

export function AboutStorySection() {
  return (
    <div id="about" className="space-y-2">
      <ScrollReveal>
        <section className="marketing-section">
          <h2>Cup cost by cafe</h2>
          <p>Each cafe takes a fixed number of cups from the 30 on your pass.</p>
          <ul className="marketing-list mt-4">
            {CUP_COSTS.map((row) => (
              <li key={row.cups}>
                <strong>{row.cups}</strong>
                <span>{row.cafes}</span>
              </li>
            ))}
          </ul>
        </section>
      </ScrollReveal>

      <ScrollReveal delay={0.05}>
        <section className="marketing-section">
          <h2>The month</h2>
          <p>
            The pass holds 30 cups for {formatPaise(PASS_PRICE_PAISE)}. A day you skip is gone, and the next
            morning still allows one visit.
          </p>
        </section>
      </ScrollReveal>

      <ScrollReveal delay={0.08}>
        <section className="marketing-section" id="questions">
          <h2>Questions</h2>
          <div className="marketing-grid mt-4">
            {FAQ.map((item) => (
              <article key={item.q} className="marketing-card">
                <h3>{item.q}</h3>
                <p>{item.a}</p>
              </article>
            ))}
          </div>
        </section>
      </ScrollReveal>
    </div>
  );
}

export function ContactSection({
  loginHref = "/login",
  showLoginHint = true,
}: {
  loginHref?: string;
  showLoginHint?: boolean;
}) {
  const [sent, setSent] = useState(false);

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSent(true);
  }

  return (
    <ScrollReveal>
      <section className="marketing-section" id="contact">
        <h2>Say hello</h2>
        <p>Questions about the pass, partner cafes, or your account.</p>
        <div className="mt-4 max-w-[520px] lg:max-w-xl">
          <SurfaceCard>
            {sent ? (
              <Notice
                tone="success"
                title="Message noted"
                body="This demo does not send email. For a real inbox, use hello@cafepass.example."
              />
            ) : (
              <form className="space-y-4" onSubmit={onSubmit}>
                <Field label="Name" name="name" required autoComplete="name" />
                <Field label="Email" name="email" type="email" required autoComplete="email" />
                <div className="flex flex-col gap-2">
                  <label
                    htmlFor="story-message"
                    className="text-label uppercase tracking-[0.08em] text-text-secondary"
                  >
                    Message
                  </label>
                  <textarea
                    id="story-message"
                    name="message"
                    required
                    rows={4}
                    className="min-h-[120px] w-full rounded-[12px] border border-border bg-surface-muted px-3 py-3 text-body text-text-primary outline-none focus:border-accent"
                  />
                </div>
                <SubmitButton pending={false}>Send message</SubmitButton>
              </form>
            )}
          </SurfaceCard>

          <div className="mt-6 space-y-2 text-body text-text-secondary">
            <p>
              Email:{" "}
              <a
                className="text-cream-deep underline-offset-4 hover:underline"
                href="mailto:hello@cafepass.example"
              >
                hello@cafepass.example
              </a>
            </p>
            {showLoginHint ? (
              <p>
                Already have an account?{" "}
                <Link to={loginHref} className={textLinkClass}>
                  Log in
                </Link>
              </p>
            ) : null}
          </div>
        </div>
      </section>
    </ScrollReveal>
  );
}

/** About + how-it-works + contact for Welcome and Home long-scroll. */
export function StoryBlocks({
  loginHref,
  showLoginHint = true,
}: {
  loginHref?: string;
  showLoginHint?: boolean;
}) {
  return (
    <div className="marketing space-y-2">
      <CoffeeTypesSection />
      <FunFactsSection />
      <HowItWorksSection />
      <AboutStorySection />
      <ContactSection loginHref={loginHref} showLoginHint={showLoginHint} />
    </div>
  );
}
