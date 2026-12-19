import { Link } from "react-router-dom";
import { ScrollToHash, StoryBlocks } from "../components/story-sections";
import "./landing.css";

export function WelcomePage() {
  return (
    <main className="landing">
      <ScrollToHash />
      <header className="landing-topbar landing-topbar--simple">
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

        <div className="landing-top-actions">
          <Link to="/app" className="landing-top-link">
            App
          </Link>
          <Link to="/login" className="landing-top-link">
            Log in
          </Link>
          <Link to="/start" className="landing-top-cta">
            Get started
          </Link>
        </div>
      </header>

      <section className="landing-hero">
        <div className="landing-copy">
          <h1 className="landing-title">
            <span>Brewed</span>
            <span>With Care</span>
          </h1>
          <p className="landing-lede">
            One monthly pass. One cup a day across partner cafés — espresso, latte, filter, cold brew, and
            more. Scroll for drinks, facts, and how the pass works.
          </p>
          <div className="landing-actions">
            <Link to="/start" className="landing-btn landing-btn-primary">
              Get Started
            </Link>
            <Link to="/login" className="landing-btn landing-btn-secondary">
              Log In
            </Link>
          </div>
          <p className="landing-lede" style={{ marginTop: "0.9rem", fontSize: "0.95rem" }}>
            Just looking?{" "}
            <Link to="/app" style={{ color: "inherit", fontWeight: 700, textDecoration: "underline", textUnderlineOffset: 4 }}>
              Explore the app without logging in →
            </Link>
          </p>
          <p className="landing-trust">
            <span className="landing-trust-dots" aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
            Log in for your personal pass home
          </p>
        </div>

        <div className="landing-visual relative">
          <div className="landing-product-stack">
            <img
              src="/images/home-hero.jpg"
              alt="A freshly poured latte in a white cup"
              className="landing-product"
            />
          </div>
          <p className="landing-badge">Small batch. Big flavor.</p>
        </div>
      </section>

      <div className="landing-story page-shade mx-auto w-full max-w-[920px] px-[clamp(1.15rem,4vw,2rem)] pb-10">
        <StoryBlocks loginHref="/login" />
      </div>

      <footer className="landing-footer">
        <nav className="landing-footer-links" aria-label="Page sections">
          <Link to="/#coffees">Coffees</Link>
          <Link to="/#how-it-works">About</Link>
          <Link to="/#fun-facts">Fun facts</Link>
          <Link to="/#contact">Contact</Link>
          <Link to="/privacy">Privacy</Link>
          <Link to="/terms">Terms</Link>
        </nav>
        <p className="landing-footer-copy">© 2026 Cafe Pass · Brewing Co.</p>
      </footer>
    </main>
  );
}
