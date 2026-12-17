import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import type { Cafe } from "../api";
import { googleMapsSearchUrl, loadGoogleMaps, mapsEnabled } from "../lib/google-maps";

type Point = { lat: number; lng: number };

const MAP_STYLES: google.maps.MapTypeStyle[] = [
  { elementType: "geometry", stylers: [{ color: "#1f1712" }] },
  { elementType: "labels.text.stroke", stylers: [{ color: "#1f1712" }] },
  { elementType: "labels.text.fill", stylers: [{ color: "#cbb299" }] },
  { featureType: "poi", stylers: [{ visibility: "off" }] },
  { featureType: "road", elementType: "geometry", stylers: [{ color: "#2a1f1a" }] },
  { featureType: "road", elementType: "geometry.stroke", stylers: [{ color: "#1a120e" }] },
  { featureType: "water", elementType: "geometry", stylers: [{ color: "#0e0605" }] },
];

export function MapPreview({
  cafes,
  origin,
  tall = false,
}: {
  cafes: Cafe[];
  origin: Point | null;
  tall?: boolean;
}) {
  const shellClass = `relative overflow-hidden rounded-[22px] border border-border/60 bg-[#1f1712] ${
    tall ? "min-h-[360px] aspect-[3/4] lg:aspect-auto lg:min-h-[520px]" : "aspect-[16/10]"
  }`;

  if (mapsEnabled()) {
    return (
      <div className={shellClass}>
        <GoogleCafeMap cafes={cafes} origin={origin} className="absolute inset-0 size-full" />
      </div>
    );
  }

  return <SchematicMap cafes={cafes} origin={origin} className={shellClass} showHint />;
}

function GoogleCafeMap({
  cafes,
  origin,
  className = "",
}: {
  cafes: Cafe[];
  origin: Point | null;
  className?: string;
}) {
  const navigate = useNavigate();
  const hostRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<google.maps.Map | null>(null);
  const markersRef = useRef<google.maps.Marker[]>([]);
  const youRef = useRef<google.maps.Marker | null>(null);
  const [failed, setFailed] = useState(false);

  const points = useMemo(() => cafes.filter((c) => c.lat != null && c.lng != null), [cafes]);
  const fingerprint = useMemo(
    () =>
      points.map((c) => `${c.id}:${c.lat},${c.lng}`).join("|") +
      (origin ? `|o:${origin.lat},${origin.lng}` : ""),
    [points, origin],
  );

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        const maps = await loadGoogleMaps();
        if (cancelled || !hostRef.current) return;

        if (!mapRef.current) {
          mapRef.current = new maps.Map(hostRef.current, {
            center: origin ?? { lat: points[0]?.lat ?? 28.61, lng: points[0]?.lng ?? 77.21 },
            zoom: 13,
            disableDefaultUI: true,
            zoomControl: true,
            mapTypeControl: false,
            streetViewControl: false,
            fullscreenControl: true,
            styles: MAP_STYLES,
            backgroundColor: "#1f1712",
          });
        }

        const map = mapRef.current;
        const bounds = new maps.LatLngBounds();

        markersRef.current.forEach((m) => m.setMap(null));
        markersRef.current = [];
        if (youRef.current) {
          youRef.current.setMap(null);
          youRef.current = null;
        }

        for (const cafe of points) {
          const position = { lat: cafe.lat!, lng: cafe.lng! };
          bounds.extend(position);
          const marker = new maps.Marker({
            map,
            position,
            title: cafe.name,
          });
          marker.addListener("click", () => navigate(`/cafes/${cafe.id}`));
          markersRef.current.push(marker);
        }

        if (origin) {
          bounds.extend(origin);
          youRef.current = new maps.Marker({
            map,
            position: origin,
            title: "You",
            icon: {
              path: maps.SymbolPath.CIRCLE,
              scale: 8,
              fillColor: "#4da3ff",
              fillOpacity: 1,
              strokeColor: "#ffffff",
              strokeWeight: 2,
            },
          });
        }

        if (points.length === 1 && !origin) {
          map.setCenter({ lat: points[0].lat!, lng: points[0].lng! });
          map.setZoom(14);
        } else if (points.length > 0 || origin) {
          map.fitBounds(bounds, 48);
        }
        setFailed(false);
      } catch {
        if (!cancelled) setFailed(true);
      }
    })();

    return () => {
      cancelled = true;
    };
    // fingerprint covers cafe coords + origin
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fingerprint, navigate]);

  if (points.length === 0) {
    return (
      <div className={`flex items-center justify-center text-body-small text-text-secondary ${className}`}>
        Map pins appear when cafes have locations.
      </div>
    );
  }

  if (failed) {
    return <SchematicMap cafes={cafes} origin={origin} className={className} showHint />;
  }

  return <div ref={hostRef} className={className} />;
}

function SchematicMap({
  cafes,
  origin,
  className = "",
  showHint = false,
}: {
  cafes: Cafe[];
  origin: Point | null;
  className?: string;
  showHint?: boolean;
}) {
  const points = cafes.filter((c) => c.lat != null && c.lng != null);
  if (points.length === 0) {
    return (
      <div className={`flex items-center justify-center text-body-small text-text-secondary ${className}`}>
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
    <div className={`relative ${className}`}>
      <div
        className="absolute inset-0 opacity-40"
        style={{
          backgroundImage:
            "linear-gradient(rgba(203,178,153,0.12) 1px, transparent 1px), linear-gradient(90deg, rgba(203,178,153,0.12) 1px, transparent 1px)",
          backgroundSize: "28px 28px",
        }}
      />
      {showHint ? (
        <p className="absolute left-3 top-3 z-[4] max-w-[220px] rounded-[10px] bg-black/55 px-2 py-1 text-[11px] text-text-secondary">
          Set VITE_GOOGLE_MAPS_API_KEY for live Google Maps
        </p>
      ) : null}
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
      {points[0] ? (
        <a
          href={googleMapsSearchUrl(points[0].lat!, points[0].lng!, points[0].name)}
          target="_blank"
          rel="noreferrer"
          className="absolute bottom-3 right-3 z-[4] rounded-[10px] bg-accent px-3 py-1.5 text-[12px] font-semibold text-white"
        >
          Open in Google Maps
        </a>
      ) : null}
    </div>
  );
}
