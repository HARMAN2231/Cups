import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { api, type Cafe } from "../api";
import { MapPreview } from "../components/map-panel";
import { PageHeader } from "../components/ui";
import { distanceMeters, formatDistance } from "../lib/geo";
import { googleMapsSearchUrl } from "../lib/google-maps";
import { useAppMode } from "../lib/app-mode";

export function MapPage() {
  const navigate = useNavigate();
  const { to } = useAppMode();
  const [params] = useSearchParams();
  const city = params.get("city") ?? "";
  const [cities, setCities] = useState<string[]>([]);
  const [cafes, setCafes] = useState<Cafe[]>([]);
  const [geo, setGeo] = useState<{ lat: number; lng: number } | null>(null);

  useEffect(() => {
    void (async () => {
      const [cityRes, cafeRes] = await Promise.all([api.listCities(), api.listCafes(city || undefined)]);
      setCities(cityRes.cities);
      setCafes(cafeRes.cafes);
    })();
  }, [city]);

  useEffect(() => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (pos) => setGeo({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      () => setGeo(null),
      { enableHighAccuracy: false, timeout: 8000 },
    );
  }, []);

  const selected = city && cities.includes(city) ? city : "";
  const cityScoped = Boolean(selected);

  const origin = useMemo(() => {
    if (geo) return geo;
    const withCoords = cafes.filter((c) => c.lat != null && c.lng != null);
    if (!withCoords.length) return null;
    return { lat: withCoords[0].lat!, lng: withCoords[0].lng! };
  }, [cafes, geo]);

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

  function onCityChange(next: string) {
    navigate(to(next ? `/map?city=${encodeURIComponent(next)}` : "/map"));
  }

  return (
    <div className="page-stack">
      <div className="space-y-3">
        <PageHeader
          title="Map"
          subtitle={
            cityScoped
              ? `Partner cafés in ${selected}. Tap a pin or card for details.`
              : "Pick a city to open the map, or browse the list below."
          }
        />
        <label className="block space-y-2">
          <span className="text-label uppercase tracking-[0.08em] text-text-secondary">City</span>
          <select
            value={selected}
            onChange={(e) => onCityChange(e.target.value)}
            className="h-[48px] w-full max-w-md rounded-[14px] border border-border bg-surface-muted px-3 text-body text-text-primary outline-none focus:border-accent"
          >
            <option value="">All cities</option>
            {cities.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.35fr)_minmax(280px,0.85fr)] lg:items-start lg:gap-6">
        {cityScoped ? (
          <MapPreview cafes={cafes} origin={origin} tall />
        ) : (
          <div className="flex min-h-[200px] flex-col items-start justify-center gap-3 rounded-[22px] border border-border/60 bg-surface-muted px-5 py-8 lg:min-h-[320px]">
            <p className="text-h3 text-cream-deep">Choose a city for the map</p>
            <p className="max-w-md text-body text-text-secondary">
              Mapping every partner at once gets crowded. Select a city above to plot pins, or scroll the
              list for all cafés.
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              {cities.slice(0, 6).map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => onCityChange(c)}
                  className="rounded-[12px] border border-border bg-surface px-3 py-2 text-[13px] font-semibold text-cream-deep hover:border-accent/50"
                >
                  {c}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="flex flex-col gap-2.5 lg:max-h-[70vh] lg:overflow-y-auto">
          <div className="flex items-end justify-between gap-3 px-0.5">
            <p className="text-label uppercase tracking-[0.08em] text-text-secondary">
              {cityScoped ? `${selected} · ${ranked.length}` : `Cities · ${cities.length}`}
            </p>
            {cityScoped ? (
              <button
                type="button"
                onClick={() => onCityChange("")}
                className="text-[12px] font-semibold text-accent"
              >
                Clear city
              </button>
            ) : null}
          </div>

          {ranked.length === 0 ? (
            <p className="rounded-[16px] border border-border/50 bg-surface-muted px-4 py-3 text-body-small text-text-secondary">
              No cafés in this city yet.
            </p>
          ) : cityScoped ? (
            ranked.map(({ cafe, meters }) => <CafeRow key={cafe.id} cafe={cafe} meters={meters} />)
          ) : (
            <CityGroups cafes={cafes} onPickCity={onCityChange} />
          )}
        </div>
      </div>
    </div>
  );
}

function CityGroups({ cafes, onPickCity }: { cafes: Cafe[]; onPickCity: (city: string) => void }) {
  const groups = useMemo(() => {
    const map = new Map<string, Cafe[]>();
    for (const cafe of cafes) {
      const list = map.get(cafe.city) ?? [];
      list.push(cafe);
      map.set(cafe.city, list);
    }
    return [...map.entries()].sort((a, b) => a[0].localeCompare(b[0]));
  }, [cafes]);

  return (
    <div className="space-y-2">
      {groups.map(([cityName, list]) => (
        <button
          key={cityName}
          type="button"
          onClick={() => onPickCity(cityName)}
          className="flex w-full items-center justify-between gap-3 rounded-[16px] border border-border/60 bg-surface-muted px-4 py-3 text-left hover:border-accent/40"
        >
          <span>
            <span className="block text-body font-semibold text-cream-deep">{cityName}</span>
            <span className="block text-body-small text-text-secondary">
              {list.length} café{list.length === 1 ? "" : "s"}
            </span>
          </span>
          <span className="text-body-small font-semibold text-accent">Map →</span>
        </button>
      ))}
    </div>
  );
}

function CafeRow({ cafe, meters }: { cafe: Cafe; meters: number }) {
  const { to } = useAppMode();
  return (
    <div className="overflow-hidden rounded-[18px] border border-border/60 bg-surface-muted">
      <Link to={to(`/cafes/${cafe.id}`)} className="flex gap-0">
        <img src={cafe.coverImage} alt="" className="h-[88px] w-[88px] shrink-0 object-cover" />
        <div className="flex min-w-0 flex-1 flex-col justify-center space-y-1 p-3">
          <p className="truncate text-body font-semibold text-cream-deep">{cafe.name}</p>
          <p className="truncate text-body-small text-text-secondary">
            {cafe.shortAddress} · {cafe.city}
          </p>
          <p className="text-body-small text-accent">
            {Number.isFinite(meters) ? formatDistance(meters) : "Location pending"}
          </p>
        </div>
      </Link>
      {cafe.lat != null && cafe.lng != null ? (
        <a
          href={googleMapsSearchUrl(cafe.lat, cafe.lng, cafe.name)}
          target="_blank"
          rel="noreferrer"
          className="block border-t border-border/40 px-3 py-2 text-[12px] font-semibold text-accent"
        >
          Open in Google Maps →
        </a>
      ) : null}
    </div>
  );
}
