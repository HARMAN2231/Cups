const SCRIPT_ID = "cups-google-maps";

declare global {
  interface Window {
    google?: typeof google;
  }
}

export function mapsApiKey(): string {
  return (import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined)?.trim() ?? "";
}

export function mapsEnabled(): boolean {
  return mapsApiKey().length > 0;
}

/** Load Maps JavaScript API once. Resolves when `google.maps` is ready. */
export function loadGoogleMaps(): Promise<typeof google.maps> {
  if (typeof window === "undefined") {
    return Promise.reject(new Error("maps unavailable"));
  }
  const g = window.google;
  if (g?.maps) return Promise.resolve(g.maps);

  const key = mapsApiKey();
  if (!key) return Promise.reject(new Error("missing VITE_GOOGLE_MAPS_API_KEY"));

  const existing = document.getElementById(SCRIPT_ID) as HTMLScriptElement | null;
  if (existing) {
    return new Promise((resolve, reject) => {
      existing.addEventListener("load", () => {
        if (window.google?.maps) resolve(window.google.maps);
        else reject(new Error("google.maps missing after load"));
      });
      existing.addEventListener("error", () => reject(new Error("maps script failed")));
    });
  }

  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.id = SCRIPT_ID;
    script.async = true;
    script.defer = true;
    script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(key)}`;
    script.onload = () => {
      if (window.google?.maps) resolve(window.google.maps);
      else reject(new Error("google.maps missing after load"));
    };
    script.onerror = () => reject(new Error("maps script failed"));
    document.head.appendChild(script);
  });
}

export function googleMapsSearchUrl(lat: number, lng: number, label?: string): string {
  const q = label ? `${label}@${lat},${lng}` : `${lat},${lng}`;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;
}
