import { motion, useReducedMotion } from "motion/react";
import { Link } from "react-router-dom";
import { OncePlayMedia } from "../premium/OncePlayMedia";
import "./landing.css";

const ease = [0.22, 1, 0.36, 1] as const;

export function WelcomePage() {
  const reduced = useReducedMotion();

  return (
    <main className="landing">
      <motion.header
        className="landing-topbar"
        initial={reduced ? false : { opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease }}
      >
        <ul className="landing-top-links">
          <li>
            <Link to="/">Home</Link>
          </li>
          <li>
            <Link to="/about">About</Link>
          </li>
          <li>
            <Link to="/contact">Contact</Link>
          </li>
          <li>
            <Link to="/start">Pass</Link>
          </li>
        </ul>

        <div className="landing-search" aria-hidden="true">
          <span>⌕</span>
          <span>Search cafes, passes, cities</span>
        </div>

        <Link to="/" className="landing-brand-chip" aria-label="Cafe Pass home">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path
              d="M6 9h9v6a3.5 3.5 0 0 1-3.5 3.5h-2A3.5 3.5 0 0 1 6 15V9Z"
              stroke="#5E3326"
              strokeWidth="1.6"
            />
            <path d="M15 10.5h1.8a2.2 2.2 0 0 1 0 4.4H15" stroke="#5E3326" strokeWidth="1.6" />
            <path
              d="M8 5.5c.5 1 .5 1.6 0 2.5M11 5.5c.5 1 .5 1.6 0 2.5"
              stroke="#5E3326"
              strokeWidth="1.4"
              strokeLinecap="round"
            />
          </svg>
          <div>
            <strong>Cafe Pass</strong>
            <span>Brewing Co.</span>
          </div>
        </Link>
      </motion.header>

      <section className="landing-hero">
        <motion.div
          className="landing-copy"
          initial={reduced ? false : "hidden"}
          animate="show"
          variants={{
            hidden: {},
            show: { transition: { staggerChildren: 0.1, delayChildren: 0.15 } },
          }}
        >
          <motion.h1
            className="landing-title"
            variants={{
              hidden: { opacity: 0, y: 24 },
              show: { opacity: 1, y: 0, transition: { duration: 0.7, ease } },
            }}
          >
            <span>Brewed</span>
            <span>With Care</span>
          </motion.h1>
          <motion.p
            className="landing-lede"
            variants={{
              hidden: { opacity: 0, y: 16 },
              show: { opacity: 1, y: 0, transition: { duration: 0.55, ease } },
            }}
          >
            Savor the layered notes of every roast. From bean to brew, crafted with care in every cup —
            one pass across partner cafes.
          </motion.p>
          <motion.div
            className="landing-actions"
            variants={{
              hidden: { opacity: 0, y: 14 },
              show: { opacity: 1, y: 0, transition: { duration: 0.5, ease } },
            }}
          >
            <Link to="/start" className="landing-btn landing-btn-primary">
              Get Started
            </Link>
            <Link to="/login" className="landing-btn landing-btn-secondary">
              Log In
            </Link>
          </motion.div>
          <motion.p
            className="landing-trust"
            variants={{
              hidden: { opacity: 0 },
              show: { opacity: 1, transition: { duration: 0.45, delay: 0.1 } },
            }}
          >
            <span className="landing-trust-dots" aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
            Trusted by daily coffee drinkers
          </motion.p>
        </motion.div>

        <motion.div
          className="landing-visual relative"
          initial={reduced ? false : { opacity: 0, scale: 0.96, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.75, ease, delay: 0.2 }}
        >
          <div className="landing-product-stack">
            <OncePlayMedia
              stillSrc="/images/home-hero.jpg"
              gifSrc="/images/home-hero.gif"
              alt="A freshly poured latte in a white cup"
              imgClassName="landing-product"
            />
          </div>
          <p className="landing-badge">Small batch. Big flavor.</p>
        </motion.div>
      </section>
    </main>
  );
}
