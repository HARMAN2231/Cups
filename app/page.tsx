import Image from "next/image";
import Link from "next/link";
import { redirectSignedInUser } from "@/lib/auth";
import { primaryButtonClass, textLinkClass } from "@/components/ui";

export default async function WelcomePage() {
  await redirectSignedInUser();

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-[520px] flex-col px-[22px] py-10">
      <p className="text-label uppercase tracking-[0.16em] text-text-primary">Good coffee. Better days.</p>
      <h1 className="mt-4 text-h1 text-balance text-text-primary">Great coffee brings people together.</h1>
      <p className="mt-3 text-body text-text-primary">Freshly brewed, thoughtfully crafted, just for you.</p>
      <div className="relative mt-8 aspect-[4/5] overflow-hidden rounded-[28px] shadow-card">
        <Image
          src="/images/hero.jpg"
          alt="Iced latte on a warm neutral cafe table"
          fill
          priority
          className="object-cover"
          sizes="(max-width: 520px) 100vw, 520px"
        />
      </div>
      <div className="mt-8 space-y-3">
        <Link href="/start" className={primaryButtonClass}>
          Get Started
        </Link>
        <Link href="/login" className={textLinkClass}>
          Already have an account? Log in
        </Link>
        <Link href="/site/index.html" className={textLinkClass}>
          How the pass works
        </Link>
      </div>
    </main>
  );
}
