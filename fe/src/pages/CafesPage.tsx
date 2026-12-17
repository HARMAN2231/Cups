import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { useSearchParams } from "react-router-dom";
import { api, type Cafe } from "../api";
import { CafeCard } from "../components/cafe-card";
import { CityFilter } from "../components/city-filter";
import { PageHeader, SurfaceCard } from "../components/ui";
import { ScrollReveal, ScrollStagger, staggerItem } from "../premium/ScrollReveal";

export function CafesPage() {
  const [params] = useSearchParams();
  const city = params.get("city") ?? "";
  const [cities, setCities] = useState<string[]>([]);
  const [cafes, setCafes] = useState<Cafe[]>([]);

  useEffect(() => {
    void (async () => {
      const [cityRes, cafeRes] = await Promise.all([api.listCities(), api.listCafes(city || undefined)]);
      setCities(cityRes.cities);
      setCafes(cafeRes.cafes);
    })();
  }, [city]);

  const selected = city && cities.includes(city) ? city : "all";

  return (
    <div className="page-stack">
      <ScrollReveal y={12} className="page-intro space-y-4">
        <PageHeader
          eyebrow="Your local coffee guide"
          title="Find Your Next Favourite Cafe"
          subtitle="Good coffee, closer to you. Filter by city, then pick a counter."
        />
        <CityFilter cities={cities} value={selected} />
      </ScrollReveal>

      {cafes.length === 0 ? (
        <SurfaceCard>
          <h2 className="text-h3 text-cream-deep">No Cafes Found</h2>
          <p className="mt-2 text-body text-text-secondary">Try another city or clear your filter.</p>
        </SurfaceCard>
      ) : (
        <ScrollStagger key={selected} className="cafe-grid">
          {cafes.map((cafe) => (
            <motion.div key={cafe.id} variants={staggerItem}>
              <CafeCard cafe={cafe} />
            </motion.div>
          ))}
        </ScrollStagger>
      )}
    </div>
  );
}
