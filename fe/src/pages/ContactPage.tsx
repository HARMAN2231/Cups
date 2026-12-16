import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { MarketingChrome } from "../components/marketing-chrome";
import { Field, Notice, PageHeader, SubmitButton, SurfaceCard, textLinkClass } from "../components/ui";
import { PAGE_THEMES } from "../premium/themes";
import { ScrollReveal } from "../premium/ScrollReveal";
import "./marketing.css";

export function ContactPage() {
  const [sent, setSent] = useState(false);

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSent(true);
  }

  return (
    <MarketingChrome>
      <ScrollReveal>
        <div className="hero-banner" style={{ aspectRatio: "21 / 9" }}>
          <img src={PAGE_THEMES.contact} alt="" />
          <div className="hero-banner-copy">
            <PageHeader
              eyebrow="Contact"
              title="Say hello"
              subtitle="Questions about the pass, partner cafes, or your account."
            />
          </div>
        </div>
      </ScrollReveal>

      <section className="marketing-section max-w-[520px]">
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
                <label htmlFor="message" className="text-label uppercase tracking-[0.08em] text-text-secondary">
                  Message
                </label>
                <textarea
                  id="message"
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
            <a className="text-cream-deep underline-offset-4 hover:underline" href="mailto:hello@cafepass.example">
              hello@cafepass.example
            </a>
          </p>
          <p>
            Already have an account?{" "}
            <Link to="/login" className={textLinkClass}>
              Log in
            </Link>
          </p>
        </div>
      </section>
    </MarketingChrome>
  );
}
