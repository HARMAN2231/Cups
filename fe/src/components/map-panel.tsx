import { Link } from "react-router-dom";
import type { Cafe } from "../api";

type Point = { lat: number; lng: number };

export function MapPreview({
  cafes,
  origin,
  tall = false,
}: {
  cafes: Cafe[];
  origin: Point | null;
  tall?: boolean;
}) {
  const points = cafes.filter((c) => c.lat != null && c.lng != null);
  if (points.length === 0) {
    return (
      <div className="flex aspect-[16/10] items-center justify-center rounded-[22px] border border-border/60 bg-surface-muted text-body-small text-text-secondary">
        Map pins appear when cafes have locations.
      </div>
    );
  }

  const lats = points.map((c) => c.lat!);
  const lngs = points.map((c) => c.lng!);
  if (origin) {
    lats.push(origin.lat);
    lngs.push(origin.lng);
  }
  const minLat = Math.min(...lats);
  const maxLat = Math.max(...lats);
  const minLng = Math.min(...lngs);
  const maxLng = Math.max(...lngs);
  const padLat = Math.max((maxLat - minLat) * 0.2, 0.004);
  const padLng = Math.max((maxLng - minLng) * 0.2, 0.004);

  function pos(lat: number, lng: number) {
    const x = ((lng - (minLng - padLng)) / (maxLng - minLng + padLng * 2)) * 100;
    const y = (1 - (lat - (minLat - padLat)) / (maxLat - minLat + padLat * 2)) * 100;
    return { left: `${Math.min(92, Math.max(8, x))}%`, top: `${Math.min(88, Math.max(12, y))}%` };
  }

  return (
    <div
      className={`relative overflow-hidden rounded-[22px] border border-border/60 bg-[#1f1712] ${
        tall ? "min-h-[360px] aspect-[3/4]" : "aspect-[16/10]"
      }`}
    >
      <div
        className="absolute inset-0 opacity-40"
        style={{
          backgroundImage:
            "linear-gradient(rgba(203,178,153,0.12) 1px, transparent 1px), linear-gradient(90deg, rgba(203,178,153,0.12) 1px, transparent 1px)",
          backgroundSize: "28px 28px",
        }}
      />
      {origin ? (
        <span
          className="absolute z-[2] size-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#4da3ff] shadow-[0_0_0_6px_rgba(77,163,255,0.25)]"
          style={pos(origin.lat, origin.lng)}
          title="You"
        />
      ) : null}
      {points.map((cafe) => (
        <Link
          key={cafe.id}
          to={`/cafes/${cafe.id}`}
          className="absolute z-[3] -translate-x-1/2 -translate-y-full"
          style={pos(cafe.lat!, cafe.lng!)}
        >
          <span className="block whitespace-nowrap rounded-[10px] bg-accent px-2 py-1 text-[11px] font-semibold text-white shadow-card">
            {cafe.name.split(" ")[0]}
          </span>
          <span className="mx-auto mt-0.5 block size-0 border-x-[6px] border-t-[8px] border-x-transparent border-t-accent" />
        </Link>
      ))}
    </div>
  );
}
