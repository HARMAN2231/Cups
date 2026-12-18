import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { Mascot } from "../components/art";
import { MarketingChrome } from "../components/marketing-chrome";
import { Field, inputClass, Notice, PageHeader, SubmitButton } from "../components/ui";

export function ContactPage() {
  const [sent, setSent] = useState(false);

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSent(true);
  }

  return (
    <MarketingChrome>
      <div className="grid gap-10 lg:grid-cols-[1fr_1.1fr] lg:items-center lg:gap-16">
        <div>
          <PageHeader eyebrow="Contact" title="Say hello" subtitle="Questions about the pass, partner cafes, or your account." />
          <Mascot className="mt-8 hidden w-full max-w-[380px] lg:block" />
          <div className="mt-6 space-y-1.5 text-[15px] text-mocha">
            <p>
              Email:{" "}
              <a className="font-bold text-espresso underline-offset-4 hover:underline" href="mailto:hello@cafepass.example">
                hello@cafepass.example
              </a>
            </p>
            <p>
              Already have an account?{" "}
              <Link to="/login" className="font-bold text-espresso underline-offset-4 hover:underline">
                Log in
              </Link>
            </p>
          </div>
        </div>

        <div className="rounded-[32px] border-[1.5px] border-line bg-latte p-5 sm:p-7">
          {sent ? (
            <Notice tone="success" title="Message noted" body="This demo does not send email. For a real inbox, use hello@cafepass.example." />
          ) : (
            <form className="space-y-4" onSubmit={onSubmit}>
              <Field label="Name" name="name" required autoComplete="name" />
              <Field label="Email" name="email" type="email" required autoComplete="email" />
              <div className="flex flex-col gap-2">
                <label htmlFor="message" className="text-[13px] font-bold text-ink">
                  Message
                </label>
                <textarea id="message" name="message" required rows={5} className={`${inputClass} h-auto min-h-[140px] py-3.5`} />
              </div>
              <SubmitButton pending={false}>Send message</SubmitButton>
            </form>
          )}
        </div>
      </div>
    </MarketingChrome>
  );
}
