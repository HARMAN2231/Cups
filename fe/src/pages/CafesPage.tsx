import { useEffect, useMemo, useState } from "react";
import { motion } from "motion/react";
import { Link, useLocation, useSearchParams } from "react-router-dom";
import { api, type Cafe, type PassSummary } from "../api";
import { useAuth } from "../auth";
import { DoodleCup, Icon, Mascot } from "../components/art";
import { CityFilter } from "../components/city-filter";
import { SpecialOffers } from "../components/offers";
import { SectionTitle } from "../components/ui";
import { formatCups } from "../lib/format";
import { MAX_CUPS_PER_PASS } from "../lib/pass";
import { loginTo, useAppMode } from "../lib/app-mode";
import { ScrollStagger, staggerItem } from "../premium/ScrollReveal";

const DAY = 86_400_000;
const IST_OFFSET = 5.5 * 3_600_000;
const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

/** YYYY-MM-DD on the India calendar, `back` days ago. */
function istDate(back = 0) {
  return new Date(Date.now() + IST_OFFSET - back * DAY).toISOString().slice(0, 10);
}

function greeting() {
  const hour = new Date(Date.now() + IST_OFFSET).getUTCHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

export function CafesPage() {
  const { user } = useAuth();
  const { guest, to } = useAppMode();
  const [params] = useSearchParams();
  const city = params.get("city") ?? "";
  const [cities, setCities] = useState<string[]>([]);
  const [cafes, setCafes] = useState<Cafe[]>([]);
  const [pass, setPass] = useState<PassSummary | null>(null);
  const [visited, setVisited] = useState<Set<string>>(new Set());
  const [query, setQuery] = useState("");
  const { hash } = useLocation();

  // "See the cafes" offer links to #cafes.
  useEffect(() => {
    if (hash !== "#cafes" || cafes.length === 0) return;
    document.getElementById("cafes")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [hash, cafes.length]);

  useEffect(() => {
    void (async () => {
      const [cityRes, cafeRes] = await Promise.all([api.listCities(), api.listCafes(city || undefined)]);
      setCities(cityRes.cities);
      setCafes(cafeRes.cafes);
    })();
  }, [city]);

  useEffect(() => {
    if (guest) return;
    void api.getPass().then((res) => setPass(res.pass));
    void api.activity().then((res) => setVisited(new Set(res.activity.map((a) => a.istDate))));
  }, [guest]);

  const selected = city && cities.includes(city) ? city : "all";
  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return cafes;
    return cafes.filter((c) => `${c.name} ${c.shortAddress} ${c.city}`.toLowerCase().includes(q));
  }, [cafes, query]);

  const week = Array.from({ length: 7 }, (_, i) => {
    const iso = istDate(6 - i);
    const d = new Date(`${iso}T00:00:00Z`);
    return { iso, day: WEEKDAYS[d.getUTCDay()], date: d.getUTCDate(), today: i === 6, visited: visited.has(iso) };
  });

  return (
    <div className="space-y-7 lg:space-y-9">
      <header className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="flex items-center gap-1.5 text-[15px] text-mocha">
            {greeting()} <Icon name="sun" size={18} className="text-caramel" />
          </p>
          <h1 className="mt-1 text-[30px] leading-[1.05] lg:text-[44px]">{guest ? "Find your cup" : user?.name ?? "Coffee friend"}</h1>
        </div>
        <label className="flex h-[56px] w-full items-center gap-3 rounded-full border-[1.5px] border-line bg-latte pl-5 pr-2 focus-within:border-espresso lg:max-w-[420px]">
          <Icon name="search" size={20} className="text-mocha" />
          <span className="sr-only">Search cafes</span>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search cafes, areas…"
            className="h-full min-w-0 flex-1 bg-transparent text-[16px] text-ink outline-none"
          />
        </label>
      </header>

      <SpecialOffers />

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
        {guest ? <GuestPassCard /> : <PassCard pass={pass} />}
        <section aria-labelledby="week-title" className="flex flex-col">
          <SectionTitle action={<span className="text-[12px] text-mocha">One cup a day</span>}>
            <span id="week-title">Your week</span>
          </SectionTitle>
          <ol className="mt-3 flex flex-1 items-stretch gap-1 rounded-[26px] border-[1.5px] border-line bg-latte p-1.5">
            {week.map((d) => (
              <li
                key={d.iso}
                aria-current={d.today ? "date" : undefined}
                className={`flex min-h-[78px] flex-1 flex-col items-center justify-center gap-1 rounded-[20px] ${
                  d.today ? "bg-espresso text-foam" : "text-mocha"
                }`}
              >
                <span className="text-[12px] font-semibold">{d.day}</span>
                <span className={`font-display text-[19px] font-extrabold ${d.today ? "" : "text-ink"}`}>{d.date}</span>
                <span
                  className={`size-1.5 rounded-full ${d.visited ? (d.today ? "bg-caramel-light" : "bg-caramel") : "bg-transparent"}`}
                  aria-label={d.visited ? "Visited" : undefined}
                />
              </li>
            ))}
          </ol>
        </section>
      </div>

      <section id="cafes" aria-labelledby="cafes-title" className="scroll-mt-6 space-y-4">
        <SectionTitle action={<span className="text-[13px] text-mocha">{shown.length} cafes</span>}>
          <span id="cafes-title">Partner cafes</span>
        </SectionTitle>
        <CityFilter cities={cities} value={selected} basePath={to("/cafes")} />
        {shown.length === 0 ? (
          <div className="flex flex-col items-center gap-3 rounded-[28px] border-2 border-dashed border-line px-6 py-10 text-center">
            <Mascot className="w-40" />
            <p className="text-h3 text-espresso">No cafes match that</p>
            <p className="text-body-small text-mocha">Try another city or clear your search.</p>
          </div>
        ) : (
          <ScrollStagger className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {shown.map((cafe) => (
              <motion.div key={cafe.id} variants={staggerItem}>
                <CafeCard cafe={cafe} href={to(`/cafes/${cafe.id}`)} />
              </motion.div>
            ))}
          </ScrollStagger>
        )}
      </section>
    </div>
  );
}

function GuestPassCard() {
  return (
    <div className="relative flex min-h-[190px] flex-col overflow-hidden rounded-[30px] bg-espresso p-6 text-foam">
      <DoodleCup className="pointer-events-none absolute -bottom-2 -right-1 w-[130px] sm:w-[160px]" />
      <div className="relative pr-[92px] sm:pr-[130px]">
        <p className="text-label uppercase tracking-[0.1em] text-caramel-light">Cafe Pass</p>
        <p className="mt-2 max-w-[280px] font-display text-[30px] font-extrabold leading-[1.05] sm:text-[34px]">
          30 cups. One easy pass.
        </p>
        <p className="mt-2 text-[14px] text-foam-muted">₹2,999 for 30 days at six partner cafes. Look around first.</p>
      </div>
      <div className="mt-auto pt-5">
        <Link
          to={loginTo("/pass")}
          className="inline-flex h-11 w-fit items-center gap-2 rounded-full bg-foam pl-4 pr-1.5 text-[14px] font-bold text-espresso transition-transform hover:translate-x-0.5"
        >
          Get my pass
          <span className="flex size-8 items-center justify-center rounded-full bg-espresso text-foam">
            <Icon name="arrow" size={16} strokeWidth={2.4} />
          </span>
        </Link>
      </div>
    </div>
  );
}

function PassCard({ pass }: { pass: PassSummary | null }) {
  if (!pass) return <div className="min-h-[190px] rounded-[30px] bg-latte" aria-hidden="true" />;
  const left = MAX_CUPS_PER_PASS - pass.cupsUsed;
  return (
    <div className="relative flex min-h-[190px] flex-col overflow-hidden rounded-[30px] bg-espresso p-6 text-foam">
      <DoodleCup className="pointer-events-none absolute -bottom-2 -right-1 w-[130px] sm:w-[160px]" />
      <div className="relative pr-[92px] sm:pr-[130px]">
      <p className="text-label uppercase tracking-[0.1em] text-caramel-light">Your Cafe Pass</p>
      {pass.active ? (
        <>
          <p className="mt-2 font-display text-[34px] font-extrabold leading-none sm:text-[40px]">{formatCups(left)} cups left</p>
          <p className="mt-2 text-[14px] text-foam-muted">
            {pass.daysLeft} days left · {pass.redeemedToday ? "today's cup used" : "today's cup is waiting"}
          </p>
        </>
      ) : (
        <>
          <p className="mt-2 max-w-[260px] font-display text-[30px] font-extrabold leading-[1.05] sm:text-[34px]">
            30 cups. One easy pass.
          </p>
          <p className="mt-2 text-[14px] text-foam-muted">₹2,999 for 30 days at six partner cafes.</p>
        </>
      )}
      </div>
      <div className="mt-auto pt-5">
      <Link
        to={pass.active && !pass.redeemedToday ? "/pass/pick" : "/pass"}
        className="inline-flex h-11 w-fit items-center gap-2 rounded-full bg-foam pl-4 pr-1.5 text-[14px] font-bold text-espresso transition-transform hover:translate-x-0.5"
      >
        {pass.active ? (pass.redeemedToday ? "View pass" : "Get today's code") : "Get a pass"}
        <span className="flex size-8 items-center justify-center rounded-full bg-espresso text-foam">
          <Icon name="arrow" size={16} strokeWidth={2.4} />
        </span>
      </Link>
      </div>
    </div>
  );
}

function CafeCard({ cafe, href }: { cafe: Cafe; href: string }) {
  const cups = formatCups(cafe.cupTenths / 10);
  return (
    <Link
      to={href}
      className="group block overflow-hidden rounded-[28px] border-[1.5px] border-line bg-latte p-2 transition-[transform,border-color] duration-200 hover:-translate-y-0.5 hover:border-espresso"
    >
      <div className="relative aspect-[4/3] overflow-hidden rounded-[22px]">
        <img src={cafe.coverImage} alt="" className="photo transition-transform duration-500 group-hover:scale-[1.03]" loading="lazy" />
        <span className="absolute right-3 top-3 inline-flex h-8 items-center rounded-full bg-foam px-3 font-display text-[13px] font-extrabold text-espresso">
          {cups} cup{cups === "1" ? "" : "s"}
        </span>
      </div>
      <div className="flex items-center justify-between gap-3 px-2.5 pb-1.5 pt-3">
        <div className="min-w-0">
          <h3 className="truncate text-[18px] font-extrabold text-espresso">{cafe.name}</h3>
          <p className="truncate text-[13px] text-mocha">
            {cafe.shortAddress} · {cafe.city}
          </p>
        </div>
        <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-espresso text-foam transition-transform group-hover:translate-x-0.5">
          <Icon name="arrow" size={18} strokeWidth={2.4} />
        </span>
      </div>
    </Link>
  );
}
