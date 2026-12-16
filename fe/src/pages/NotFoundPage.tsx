import { Link } from "react-router-dom";
import { primaryButtonClass } from "../components/ui";

export function NotFoundPage() {
  return (
    <main className="page-shade mx-auto flex min-h-dvh w-full max-w-[520px] flex-col items-start justify-center px-[22px] py-10">
      <p className="text-label uppercase tracking-[0.16em] text-accent">404</p>
      <h1 className="mt-4 text-h1 text-cream-deep">Page not found</h1>
      <p className="mt-3 text-body text-text-secondary">That route does not exist in Cafe Pass.</p>
      <Link to="/" className={`${primaryButtonClass} mt-8`}>
        Back home
      </Link>
    </main>
  );
}
