import { useNavigate } from "react-router-dom";

export function CityFilter({
  cities,
  value,
  basePath = "/cafes",
}: {
  cities: string[];
  value: string;
  basePath?: string;
}) {
  const navigate = useNavigate();

  function select(next: string) {
    navigate(next === "all" ? basePath : `${basePath}?city=${encodeURIComponent(next)}`);
  }

  const options = ["all", ...cities];

  return (
    <div className="space-y-2">
      <p className="text-label uppercase tracking-[0.08em] text-text-secondary">City</p>
      <div
        className="flex flex-wrap gap-2"
        role="listbox"
        aria-label="Filter by city"
      >
        {options.map((city) => {
          const selected = value === city;
          const label = city === "all" ? "All Cities" : city;
          return (
            <button
              key={city}
              type="button"
              role="option"
              aria-selected={selected}
              onClick={() => select(city)}
              className={
                selected
                  ? "rounded-[12px] bg-accent px-3.5 py-2 text-[13px] font-semibold text-white sm:px-4 sm:py-2.5 sm:text-[14px]"
                  : "rounded-[12px] border border-border bg-surface-muted px-3.5 py-2 text-[13px] font-semibold text-text-primary transition-colors duration-200 hover:border-accent/60 sm:px-4 sm:py-2.5 sm:text-[14px]"
              }
            >
              {label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
