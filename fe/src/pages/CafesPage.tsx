import { useEffect, useMemo, useState } from "react";
import { motion } from "motion/react";
import { useSearchParams } from "react-router-dom";
import { api, type Cafe } from "../api";
import { CafeCard } from "../components/cafe-card";
import { CityFilter } from "../components/city-filter";
import { PageHeader, SurfaceCard } from "../components/ui";
import { ScrollReveal, ScrollStagger, staggerItem } from "../premium/ScrollReveal";
import { useAppMode } from "../lib/app-mode";

export function CafesPage() {
  const [params] = useSearchParams();
  const { to } = useAppMode();
  const city = params.get("city") ?? "";
  const [cities, setCities] = useState<string[]>([]);
  const [cafes, setCafes] = useState<Cafe[]>([]);
  const [query, setQuery] = useState("");

  useEffect(() => {
    void (async () => {
      const [cityRes, cafeRes] = await Promise.all([api.listCities(), api.listCafes(city || undefined)]);
      setCities(cityRes.cities);
      setCafes(cafeRes.cafes);
    })();
  }, [city]);

  const selected = city && cities.includes(city) ? city : "all";
  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return cafes;
    return cafes.filter((c) => `${c.name} ${c.shortAddress} ${c.city}`.toLowerCase().includes(q));
  }, [cafes, query]);

  return (
    <div className="page-stack">
      <ScrollReveal y={12} className="page-intro space-y-4">
        <PageHeader
          eyebrow="Your local coffee guide"
          title="Find Your Next Favourite Cafe"
          subtitle="Good coffee, closer to you. Filter by city, then pick a counter."
        />
        <div className="space-y-2 lg:max-w-md">
          <label htmlFor="cafe-search" className="text-label uppercase tracking-[0.08em] text-text-secondary">
            Search
          </label>
          <input
            id="cafe-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cafe name or area"
            className="h-[48px] w-full rounded-[14px] border border-border bg-surface-muted px-4 text-body text-text-primary outline-none transition-colors duration-200 ease-out placeholder:text-text-muted focus:border-accent"
          />
        </div>
        <CityFilter cities={cities} value={selected} basePath={to("/cafes")} />
      </ScrollReveal>

      {shown.length === 0 ? (
        <SurfaceCard>
          <h2 className="text-h3 text-cream-deep">No Cafes Found</h2>
          <p className="mt-2 text-body text-text-secondary">Try another city, or clear your search and filter.</p>
        </SurfaceCard>
      ) : (
        <ScrollStagger key={selected} className="cafe-grid">
          {shown.map((cafe) => (
            <motion.div key={cafe.id} variants={staggerItem}>
              <CafeCard cafe={cafe} />
            </motion.div>
          ))}
        </ScrollStagger>
      )}
    </div>
  );
}
