import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { Link, useSearchParams } from "react-router-dom";
import { api, type Cafe } from "../api";
import { CityFilter } from "../components/city-filter";
import { PageHeader, SurfaceCard } from "../components/ui";
import { formatCups } from "../lib/format";
import { PAGE_THEMES } from "../premium/themes";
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
    <div className="space-y-8">
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(280px,0.8fr)] lg:items-end">
        <ScrollReveal>
          <div className="hero-banner lg:aspect-[21/9]">
            <img src={PAGE_THEMES.cafes} alt="" />
            <div className="hero-banner-copy">
              <PageHeader
                eyebrow="Your local coffee guide"
                title="Find Your Next Favourite Cafe"
                subtitle="Good coffee, closer to you."
              />
            </div>
          </div>
        </ScrollReveal>
        <CityFilter cities={cities} value={selected} />
      </div>

      {cafes.length === 0 ? (
        <SurfaceCard>
          <h2 className="text-h3 text-cream-deep">No Cafes Found</h2>
          <p className="mt-2 text-body text-text-secondary">Try another city or clear your filter.</p>
        </SurfaceCard>
      ) : (
        <ScrollStagger className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {cafes.map((cafe) => (
            <motion.div key={cafe.id} variants={staggerItem}>
              <Link to={`/cafes/${cafe.id}`} className="media-card block transition-transform duration-200 ease-out hover:-translate-y-0.5">
                <div className="relative aspect-[16/10]">
                  <img src={cafe.coverImage} alt="" className="absolute inset-0" />
                  <div className="img-shade" />
                  <div className="absolute inset-x-0 bottom-0 z-[1] space-y-1 p-[18px]">
                    <h2 className="text-h3 text-cream-deep">{cafe.name}</h2>
                    <p className="text-body-small text-text-secondary">
                      {cafe.shortAddress} · {cafe.city}
                    </p>
                    <p className="text-body-small text-accent">{formatCups(cafe.cupTenths / 10)} cups / visit</p>
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </ScrollStagger>
      )}
    </div>
  );
}
