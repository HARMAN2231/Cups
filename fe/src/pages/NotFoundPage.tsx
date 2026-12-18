import { Mascot } from "../components/art";
import { PillLink } from "../components/ui";

export function NotFoundPage() {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-[460px] flex-col items-center justify-center px-6 py-10 text-center">
      <Mascot className="w-56" />
      <p className="mt-4 text-label uppercase tracking-[0.12em] text-caramel">404</p>
      <h1 className="mt-2 text-h1">This cup is empty</h1>
      <p className="mt-2 text-body text-mocha">That page does not exist in Cafe Pass.</p>
      <div className="mt-8 w-full">
        <PillLink to="/" icon="home">
          Back home
        </PillLink>
      </div>
    </main>
  );
}
