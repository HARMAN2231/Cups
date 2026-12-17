import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { api, type Cafe } from "../api";
import { CityFilter } from "../components/city-filter";
import { MapPreview } from "../components/map-panel";
import { PageHeader } from "../components/ui";
import { distanceMeters, formatDistance } from "../lib/geo";

export function MapPage() {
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
  const origin = useMemo(() => {
    const withCoords = cafes.filter((c) => c.lat != null && c.lng != null);
    if (!withCoords.length) return null;
    return { lat: withCoords[0].lat!, lng: withCoords[0].lng! };
  }, [cafes]);

  const ranked = useMemo(() => {
    return cafes
      .map((cafe) => {
        const meters =
          origin && cafe.lat != null && cafe.lng != null
            ? distanceMeters(origin, { lat: cafe.lat, lng: cafe.lng })
            : Number.POSITIVE_INFINITY;
        return { cafe, meters };
      })
      .sort((a, b) => a.meters - b.meters);
  }, [cafes, origin]);

  return (
    <div className="space-y-4 lg:space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <PageHeader title="Map" subtitle="Partner cafés near you." />
        <div className="w-full lg:max-w-md">
          <CityFilter cities={cities} value={selected} basePath="/map" />
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.4fr)_minmax(280px,0.8fr)] lg:items-start lg:gap-6">
        <MapPreview cafes={cafes} origin={origin} tall />
        <div className="city-scroll -mx-1 flex gap-3 overflow-x-auto px-1 pb-2 lg:mx-0 lg:max-h-[70vh] lg:flex-col lg:overflow-y-auto lg:overflow-x-hidden lg:pb-0">
          {ranked.map(({ cafe, meters }) => (
            <Link
              key={cafe.id}
              to={`/cafes/${cafe.id}`}
              className="min-w-[220px] shrink-0 snap-start overflow-hidden rounded-[18px] border border-border/60 bg-surface-muted lg:min-w-0 lg:flex lg:gap-3"
            >
              <img src={cafe.coverImage} alt="" className="h-28 w-full object-cover lg:h-24 lg:w-28 lg:shrink-0" />
              <div className="space-y-1 p-3">
                <p className="text-body font-semibold text-cream-deep">{cafe.name}</p>
                <p className="text-body-small text-text-secondary">
                  {Number.isFinite(meters) ? formatDistance(meters) : cafe.shortAddress}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
