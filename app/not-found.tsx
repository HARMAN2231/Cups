import Link from "next/link";
import { primaryButtonClass } from "@/components/ui";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-[520px] flex-col justify-center px-[22px] py-10">
      <p className="text-label uppercase tracking-[0.16em] text-text-primary">Cafe Pass</p>
      <h1 className="mt-4 text-h1 text-text-primary">This page is not available.</h1>
      <p className="mt-3 text-body text-text-primary">The link may be out of date. Head back and choose a cafe.</p>
      <Link href="/" className={`${primaryButtonClass} mt-8`}>
        Back to Cafe Pass
      </Link>
    </main>
  );
}
