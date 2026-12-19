import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { motion } from "motion/react";
import { api, type ActivityItem, type Cafe, type PassSummary } from "../api";
import { useAuth } from "../auth";
import { CityFilter } from "../components/city-filter";
import { SpecialOffers } from "../components/offers";
import { MapPreview } from "../components/map-panel";
import { PageHeader, primaryButtonClass, SurfaceCard } from "../components/ui";
import { formatCups, formatIstDate, formatPaise, formatRupees } from "../lib/format";
import { distanceMeters, formatDistance } from "../lib/geo";
import {
  DAILY_HABIT_RUPEES,
  MAX_CUPS_PER_PASS,
  PASS_PRICE_PAISE,
  YEARLY_PASS_PAISE,
} from "../lib/pass";
import { ScrollReveal, ScrollStagger, staggerItem } from "../premium/ScrollReveal";
import { PAGE_THEMES } from "../premium/themes";
import { loginTo, useAppMode } from "../lib/app-mode";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function istToday() {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

function greetingForNow() {
  const hour = Number(
    new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kolkata", hour: "numeric", hour12: false }).format(
      new Date(),
    ),
  );
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

function firstName(full: string) {
  const part = full.trim().split(/\s+/)[0];
  return part || "there";
}

function weekStrip(redeemedDates: Set<string>) {
  const today = istToday();
  const [y, m, d] = today.split("-").map(Number);
  const base = new Date(Date.UTC(y, m - 1, d));
  const days = [];
  for (let i = -3; i <= 3; i++) {
    const dt = new Date(base);
    dt.setUTCDate(base.getUTCDate() + i);
    const key = dt.toISOString().slice(0, 10);
    days.push({
      key,
      label: WEEKDAYS[dt.getUTCDay()],
      day: dt.getUTCDate(),
      isToday: key === today,
      redeemed: redeemedDates.has(key),
      past: key < today,
    });
  }
  return days;
}

export function HomePage() {
  const { user } = useAuth();
  const { guest, to } = useAppMode();
  const [params] = useSearchParams();
  const city = params.get("city") ?? "";
  const [cities, setCities] = useState<string[]>([]);
  const [cafes, setCafes] = useState<Cafe[]>([]);
  const [pass, setPass] = useState<PassSummary | null>(null);
  const [activity, setActivity] = useState<ActivityItem[]>([]);
  const [selectedDate, setSelectedDate] = useState(istToday);
  const [dayCoffees, setDayCoffees] = useState<ActivityItem[]>([]);
  const [dayLoading, setDayLoading] = useState(false);

  useEffect(() => {
    void (async () => {
      const [cityRes, cafeRes] = await Promise.all([api.listCities(), api.listCafes(city || undefined)]);
      setCities(cityRes.cities);
      setCafes(cafeRes.cafes);
      if (guest) return;
      const [passRes, actRes] = await Promise.all([api.getPass(), api.activity()]);
      setPass(passRes.pass);
      setActivity(actRes.activity);
    })();
  }, [city, guest]);

  useEffect(() => {
    if (guest) return;
    let cancelled = false;
    setDayLoading(true);
    void api
      .activity({ date: selectedDate })
      .then((res) => {
        if (!cancelled) setDayCoffees(res.activity);
      })
      .finally(() => {
        if (!cancelled) setDayLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [selectedDate, guest]);

  const selected = city && cities.includes(city) ? city : "all";
  const origin = useMemo(() => {
    const withCoords = cafes.filter((c) => c.lat != null && c.lng != null);
    if (withCoords.length === 0) return null;
    return { lat: withCoords[0].lat!, lng: withCoords[0].lng! };
  }, [cafes]);

  const cafesWithDist = useMemo(() => {
    return cafes.map((c) => {
      const meters =
        origin && c.lat != null && c.lng != null
          ? distanceMeters(origin, { lat: c.lat, lng: c.lng })
          : null;
      return { cafe: c, meters };
    });
  }, [cafes, origin]);

  const recentVisits = activity.slice(0, 4);
  const redeemedDates = useMemo(() => new Set(activity.map((a) => a.istDate)), [activity]);
  const week = weekStrip(redeemedDates);
  const weekRedeemed = week.filter((d) => d.redeemed).length;
  const selectedDay = week.find((d) => d.key === selectedDate) ?? null;

  const favoriteCafes = useMemo(() => {
    const counts = new Map<string, number>();
    for (const item of activity) {
      counts.set(item.cafeName, (counts.get(item.cafeName) ?? 0) + 1);
    }
    return [...counts.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([name, visits]) => {
        const match = cafes.find((c) => c.name === name);
        return { name, visits, cafe: match ?? null };
      });
  }, [activity, cafes]);

  const newlyOpened = cafesWithDist.filter((c) => c.cafe.isNew).slice(0, 3);
  const mapCafes = cafesWithDist.slice(0, 6);

  if (!guest && (!pass || !user)) return null;

  const greet = greetingForNow();
  if (guest || !pass || !user) {
    return (
      <GuestHome
        greet={greet}
        cities={cities}
        selected={selected}
        city={city}
        mapCafes={mapCafes.map((c) => c.cafe)}
        origin={origin}
        newlyOpened={newlyOpened}
        to={to}
      />
    );
  }

  const cupsUsed = Math.floor(pass.cupsUsed);
  const cupsLeft = Math.max(0, MAX_CUPS_PER_PASS - cupsUsed);
  const progressPct = Math.min(100, Math.round((cupsUsed / MAX_CUPS_PER_PASS) * 100));
  const name = firstName(user.name);

  const headline = pass.active
    ? pass.redeemedToday
      ? `${name}, today's cup is done`
      : `${name}, today's cup is waiting`
    : `${greet}, ${name}`;

  const subtitle = pass.active
    ? pass.redeemedToday
      ? `${cupsLeft} cups left · ${pass.daysLeft} days on your pass`
      : `${cupsUsed}/${MAX_CUPS_PER_PASS} used · redeem before midnight IST`
    : "Subscribe once, redeem one cup a day at partner cafés.";

  return (
    <div className="space-y-8 lg:space-y-10">
      <ScrollReveal y={16}>
        <div className="hero-banner lg:aspect-[21/9]">
          <img src={PAGE_THEMES.home.still} alt="" className="absolute inset-0 size-full object-cover" />
          <div className="hero-banner-copy space-y-2">
            <PageHeader eyebrow={greet} title={headline} subtitle={subtitle} />
          </div>
        </div>
      </ScrollReveal>

      <SpecialOffers />

      {pass.active ? (
        <ScrollReveal>
          <SurfaceCard className="space-y-3">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="text-label uppercase tracking-[0.08em] text-text-secondary">Your pass</p>
                <p className="mt-1 text-h3 text-cream-deep">
                  {cupsUsed}/{MAX_CUPS_PER_PASS} cups · {pass.daysLeft} days left
                </p>
              </div>
              <p className="text-body-small text-accent">
                {weekRedeemed} day{weekRedeemed === 1 ? "" : "s"} redeemed this week
              </p>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-surface-muted">
              <div className="h-full rounded-full bg-accent transition-[width] duration-500" style={{ width: `${progressPct}%` }} />
            </div>
          </SurfaceCard>
        </ScrollReveal>
      ) : null}

      <ScrollReveal delay={0.04}>
        <div className="w-full lg:max-w-md">
          <CityFilter cities={cities} value={selected} basePath="/home" />
        </div>
      </ScrollReveal>

      <div className="grid gap-7 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:items-start lg:gap-10">
        <div className="space-y-7">
          <section className="space-y-3">
            <div className="flex items-end justify-between gap-3">
              <h2 className="text-h3 text-cream-deep">Your week</h2>
              <p className="text-body-small text-text-secondary">Tap a date</p>
            </div>
            <ScrollStagger className="flex flex-wrap gap-2">
              {week.map((day) => {
                const active = day.key === selectedDate;
                return (
                  <motion.div key={day.key} variants={staggerItem} className="min-w-[48px] flex-1 sm:min-w-[56px] sm:flex-none">
                    <button
                      type="button"
                      onClick={() => setSelectedDate(day.key)}
                      aria-pressed={active}
                      className={`flex w-full flex-col items-center rounded-[14px] border px-2 py-2 transition-colors ${
                        active
                          ? "border-accent bg-accent/20"
                          : day.isToday
                            ? "border-accent/50 bg-accent/10"
                            : "border-border/60 bg-surface-muted hover:border-accent/40"
                      }`}
                    >
                      <span className="text-[11px] text-text-secondary">{day.label}</span>
                      <span className="text-body font-semibold text-cream-deep">{day.day}</span>
                      <span className="mt-1 text-[12px] text-accent">
                        {day.redeemed ? "✓" : day.past ? "·" : day.isToday ? "○" : ""}
                      </span>
                    </button>
                  </motion.div>
                );
              })}
            </ScrollStagger>

            <SurfaceCard className="space-y-3">
              <div className="flex items-end justify-between gap-3">
                <div>
                  <p className="text-label uppercase tracking-[0.08em] text-text-secondary">
                    {selectedDay?.isToday ? "Today" : "Selected day"}
                  </p>
                  <p className="mt-1 text-h3 text-cream-deep">{formatIstDate(selectedDate)}</p>
                </div>
                <Link to="/activity" className="text-body-small font-semibold text-accent">
                  Full history
                </Link>
              </div>

              {dayLoading ? (
                <p className="text-body-small text-text-secondary">Loading…</p>
              ) : dayCoffees.length === 0 ? (
                <div className="flex gap-0 overflow-hidden rounded-[16px] border border-border/40 bg-surface-muted/60">
                  <img
                    src="/images/coffees/latte.jpg"
                    alt=""
                    className="h-[96px] w-[96px] shrink-0 object-cover"
                  />
                  <div className="flex min-w-0 flex-1 flex-col justify-center space-y-1 p-3.5">
                    <p className="text-h3 text-cream-deep">No coffee this day</p>
                    <p className="text-body-small text-text-secondary">
                      {selectedDay?.isToday
                        ? "Redeem today’s cup and it will show up here."
                        : selectedDay?.past
                          ? "No redemption was recorded for this date."
                          : "This day is still ahead on your pass."}
                    </p>
                  </div>
                </div>
              ) : (
                <ul className="space-y-2">
                  {dayCoffees.map((item) => (
                    <li key={item.id}>
                      <Link
                        to={`/cafes/${item.cafeId}`}
                        className="flex overflow-hidden rounded-[16px] border border-border/50 bg-surface-muted transition-colors hover:border-accent/40"
                      >
                        <img
                          src={item.coverImage || "/images/coffees/cappuccino.jpg"}
                          alt=""
                          className="h-[96px] w-[96px] shrink-0 object-cover"
                        />
                        <div className="flex min-w-0 flex-1 flex-col justify-center space-y-1 p-3.5">
                          <p className="text-label text-accent">Redeemed</p>
                          <p className="truncate text-h3 text-cream-deep">{item.cafeName}</p>
                          <p className="text-body-small text-text-secondary">
                            {formatCups(item.cupTenths / 10)} cups · {formatIstDate(item.istDate)}
                          </p>
                        </div>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </SurfaceCard>
          </section>

          {recentVisits.length > 1 ? (
            <section className="space-y-3">
              <div className="flex items-end justify-between gap-3">
                <h2 className="text-h3 text-cream-deep">Recent visits</h2>
                <Link to="/activity" className="text-body-small font-semibold text-accent">
                  See all
                </Link>
              </div>
              <ul className="space-y-2">
                {recentVisits.map((item) => (
                  <li
                    key={item.id}
                    className="flex items-center justify-between gap-3 rounded-[14px] border border-border/50 bg-surface-muted/70 px-3 py-2.5"
                  >
                    <span className="text-body-small font-semibold text-cream-deep">{item.cafeName}</span>
                    <span className="shrink-0 text-[12px] text-text-secondary">{formatIstDate(item.istDate)}</span>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {favoriteCafes.length > 0 ? (
            <section className="space-y-3">
              <h2 className="text-h3 text-cream-deep">Your usual spots</h2>
              <ScrollStagger className="grid gap-3 sm:grid-cols-3">
                {favoriteCafes.map((fav) => (
                  <motion.div key={fav.name} variants={staggerItem}>
                    {fav.cafe ? (
                      <Link
                        to={`/cafes/${fav.cafe.id}`}
                        className="block rounded-[18px] border border-border/60 bg-surface-muted p-4 transition-colors hover:border-accent/40"
                      >
                        <p className="text-label text-accent">{fav.visits} visit{fav.visits === 1 ? "" : "s"}</p>
                        <p className="mt-2 text-h3 text-cream-deep">{fav.name}</p>
                        <p className="mt-1 text-body-small text-text-secondary">{fav.cafe.shortAddress}</p>
                      </Link>
                    ) : (
                      <div className="rounded-[18px] border border-border/60 bg-surface-muted p-4">
                        <p className="text-label text-accent">{fav.visits} visit{fav.visits === 1 ? "" : "s"}</p>
                        <p className="mt-2 text-h3 text-cream-deep">{fav.name}</p>
                      </div>
                    )}
                  </motion.div>
                ))}
              </ScrollStagger>
            </section>
          ) : null}

          <section className="space-y-3">
            <h2 className="text-h3 text-cream-deep">Offers near you</h2>
            <ScrollStagger className="grid grid-cols-2 gap-3">
              <motion.div variants={staggerItem}>
                <Link
                  to="/plans"
                  className="block overflow-hidden rounded-[18px] border border-border/60 bg-surface-muted"
                >
                  <img
                    src="/images/coffees/iced-latte.jpg"
                    alt=""
                    className="aspect-square w-full object-cover"
                  />
                  <div className="space-y-0.5 p-3">
                    <p className="text-label text-accent">30 cups</p>
                    <p className="text-h3 text-cream-deep">{formatPaise(PASS_PRICE_PAISE)}</p>
                    <p className="text-body-small text-text-secondary">Valid 30 days</p>
                  </div>
                </Link>
              </motion.div>
              <motion.div variants={staggerItem}>
                <Link
                  to="/plans"
                  className="block overflow-hidden rounded-[18px] border border-border/60 bg-surface-muted"
                >
                  <img
                    src="/images/coffees/cold-brew.jpg"
                    alt=""
                    className="aspect-square w-full object-cover"
                  />
                  <div className="space-y-0.5 p-3">
                    <p className="text-label text-accent">Yearly</p>
                    <p className="text-h3 text-cream-deep">{formatPaise(YEARLY_PASS_PAISE)}</p>
                    <p className="text-body-small text-text-secondary">360 cups</p>
                  </div>
                </Link>
              </motion.div>
            </ScrollStagger>
            <p className="text-body-small text-text-secondary">
              Or pay at café · {formatRupees(DAILY_HABIT_RUPEES)} / cup without a pass
            </p>
          </section>

          {!pass.active ? (
            <Link to="/plans" className={`${primaryButtonClass} lg:max-w-sm`}>
              See plans
            </Link>
          ) : !pass.redeemedToday ? (
            <Link to="/pass/pick" className={`${primaryButtonClass} lg:max-w-sm`}>
              Redeem today&apos;s cup
            </Link>
          ) : (
            <Link to="/map" className={`${primaryButtonClass} lg:max-w-sm`}>
              Explore cafés nearby
            </Link>
          )}
        </div>

        <div className="space-y-7">
          {newlyOpened.length > 0 ? (
            <section className="space-y-3">
              <h2 className="text-h3 text-cream-deep">Newly opened near you</h2>
              <ScrollStagger key={selected} className="grid gap-2.5">
                {newlyOpened.map(({ cafe, meters }) => (
                  <motion.div key={cafe.id} variants={staggerItem}>
                    <Link
                      to={`/cafes/${cafe.id}`}
                      className="flex overflow-hidden rounded-[18px] border border-border/60 bg-surface-muted"
                    >
                      <img
                        src={cafe.coverImage}
                        alt=""
                        className="h-[88px] w-[88px] shrink-0 object-cover"
                      />
                      <div className="flex min-w-0 flex-1 flex-col justify-center gap-0.5 px-3.5 py-2.5">
                        <p className="text-label text-accent">New</p>
                        <p className="truncate text-h3 text-cream-deep">{cafe.name}</p>
                        <p className="truncate text-body-small text-text-secondary">
                          {meters != null ? formatDistance(meters) : cafe.shortAddress}
                        </p>
                      </div>
                    </Link>
                  </motion.div>
                ))}
              </ScrollStagger>
            </section>
          ) : null}

          <ScrollReveal>
            <section className="space-y-3">
              <div className="flex items-end justify-between gap-3">
                <h2 className="text-h3 text-cream-deep">Cafés around you</h2>
                <Link
                  to={city ? `/map?city=${encodeURIComponent(city)}` : "/map"}
                  className="text-body-small font-semibold text-accent"
                >
                  Open map
                </Link>
              </div>
              {selected !== "all" ? (
                <MapPreview cafes={mapCafes.map((c) => c.cafe)} origin={origin} />
              ) : (
                <div className="space-y-3 rounded-[22px] border border-border/60 bg-surface-muted px-4 py-5">
                  <p className="text-h3 text-cream-deep">Pick a city for the map</p>
                  <p className="text-body-small text-text-secondary">
                    All-cities view mixes partners across India. Choose a city above, or open the map.
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {cities.slice(0, 8).map((c) => (
                      <Link
                        key={c}
                        to={`/home?city=${encodeURIComponent(c)}`}
                        className="rounded-[12px] border border-border bg-surface px-3 py-2 text-[13px] font-semibold text-cream-deep hover:border-accent/50"
                      >
                        {c}
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </section>
          </ScrollReveal>
        </div>
      </div>
    </div>
  );
}

/** Home for the App tab (not logged in): browse cafés, offers and the map; "Get my pass" logs in. */
function GuestHome({
  greet,
  cities,
  selected,
  city,
  mapCafes,
  origin,
  newlyOpened,
  to,
}: {
  greet: string;
  cities: string[];
  selected: string;
  city: string;
  mapCafes: Cafe[];
  origin: { lat: number; lng: number } | null;
  newlyOpened: { cafe: Cafe; meters: number | null }[];
  to: (path: string) => string;
}) {
  return (
    <div className="space-y-8 lg:space-y-10">
      <ScrollReveal y={16}>
        <div className="hero-banner lg:aspect-[21/9]">
          <img src={PAGE_THEMES.home.still} alt="" className="absolute inset-0 size-full object-cover" />
          <div className="hero-banner-copy space-y-2">
            <PageHeader
              eyebrow={greet}
              title="Find your next cup"
              subtitle="Look around first. Log in only when you want a pass."
            />
          </div>
        </div>
        <Link to={loginTo("/plans")} className={`${primaryButtonClass} mt-4 sm:max-w-xs`}>
          Get my pass
        </Link>
      </ScrollReveal>

      <SpecialOffers />

      <ScrollReveal delay={0.04}>
        <div className="w-full lg:max-w-md">
          <CityFilter cities={cities} value={selected} basePath={to("/home")} />
        </div>
      </ScrollReveal>

      <div className="grid gap-7 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:items-start lg:gap-10">
        <div className="space-y-7">
          <section className="space-y-3">
            <h2 className="text-h3 text-cream-deep">Plans</h2>
            <ScrollStagger className="grid grid-cols-2 gap-3">
              <motion.div variants={staggerItem}>
                <Link to={to("/plans")} className="block overflow-hidden rounded-[18px] border border-border/60 bg-surface-muted">
                  <img src="/images/coffees/iced-latte.jpg" alt="" className="aspect-square w-full object-cover" />
                  <div className="space-y-0.5 p-3">
                    <p className="text-label text-accent">30 cups</p>
                    <p className="text-h3 text-cream-deep">{formatPaise(PASS_PRICE_PAISE)}</p>
                    <p className="text-body-small text-text-secondary">Valid 30 days</p>
                  </div>
                </Link>
              </motion.div>
              <motion.div variants={staggerItem}>
                <Link to={to("/plans")} className="block overflow-hidden rounded-[18px] border border-border/60 bg-surface-muted">
                  <img src="/images/coffees/cold-brew.jpg" alt="" className="aspect-square w-full object-cover" />
                  <div className="space-y-0.5 p-3">
                    <p className="text-label text-accent">Yearly</p>
                    <p className="text-h3 text-cream-deep">{formatPaise(YEARLY_PASS_PAISE)}</p>
                    <p className="text-body-small text-text-secondary">360 cups</p>
                  </div>
                </Link>
              </motion.div>
            </ScrollStagger>
            <p className="text-body-small text-text-secondary">
              Or pay at café · {formatRupees(DAILY_HABIT_RUPEES)} / cup without a pass
            </p>
          </section>

          {newlyOpened.length > 0 ? (
            <section className="space-y-3">
              <h2 className="text-h3 text-cream-deep">Newly opened</h2>
              <ScrollStagger key={selected} className="grid gap-2.5">
                {newlyOpened.map(({ cafe, meters }) => (
                  <motion.div key={cafe.id} variants={staggerItem}>
                    <Link to={to(`/cafes/${cafe.id}`)} className="flex overflow-hidden rounded-[18px] border border-border/60 bg-surface-muted">
                      <img src={cafe.coverImage} alt="" className="h-[88px] w-[88px] shrink-0 object-cover" />
                      <div className="flex min-w-0 flex-1 flex-col justify-center gap-0.5 px-3.5 py-2.5">
                        <p className="text-label text-accent">New</p>
                        <p className="truncate text-h3 text-cream-deep">{cafe.name}</p>
                        <p className="truncate text-body-small text-text-secondary">
                          {meters != null ? formatDistance(meters) : cafe.shortAddress}
                        </p>
                      </div>
                    </Link>
                  </motion.div>
                ))}
              </ScrollStagger>
            </section>
          ) : null}

          <Link to={to("/cafes")} className={`${primaryButtonClass} lg:max-w-sm`}>
            Browse all cafés
          </Link>
        </div>

        <ScrollReveal>
          <section className="space-y-3">
            <div className="flex items-end justify-between gap-3">
              <h2 className="text-h3 text-cream-deep">Cafés around you</h2>
              <Link
                to={to(city ? `/map?city=${encodeURIComponent(city)}` : "/map")}
                className="text-body-small font-semibold text-accent"
              >
                Open map
              </Link>
            </div>
            {selected !== "all" ? (
              <MapPreview cafes={mapCafes} origin={origin} />
            ) : (
              <div className="space-y-3 rounded-[22px] border border-border/60 bg-surface-muted px-4 py-5">
                <p className="text-h3 text-cream-deep">Pick a city for the map</p>
                <p className="text-body-small text-text-secondary">Choose a city to see partner cafés on the map.</p>
                <div className="flex flex-wrap gap-2">
                  {cities.slice(0, 8).map((c) => (
                    <Link
                      key={c}
                      to={to(`/home?city=${encodeURIComponent(c)}`)}
                      className="rounded-[12px] border border-border bg-surface px-3 py-2 text-[13px] font-semibold text-cream-deep hover:border-accent/50"
                    >
                      {c}
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </section>
        </ScrollReveal>
      </div>
    </div>
  );
}
