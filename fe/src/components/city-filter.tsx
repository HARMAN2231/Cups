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
  const fieldId = `${basePath.replace(/[^a-z0-9]+/gi, "-")}-city`;
  return (
    <div className="max-w-[520px]">
      <label htmlFor={fieldId} className="text-label uppercase tracking-[0.08em] text-text-secondary">
        City
      </label>
      <select
        id={fieldId}
        name="city"
        value={value}
        onChange={(event) => {
          const next = event.target.value;
          navigate(next === "all" ? basePath : `${basePath}?city=${encodeURIComponent(next)}`);
        }}
        className="mt-2 h-[52px] w-full rounded-[14px] border border-border bg-surface-muted px-4 text-body text-text-primary outline-none transition-colors duration-200 ease-out focus:border-accent"
      >
        <option value="all">All Cities</option>
        {cities.map((city) => (
          <option key={city} value={city}>
            {city}
          </option>
        ))}
      </select>
    </div>
  );
}
