import { Chip } from "./ui";

/** City filter as a scrollable chip row (links keep the URL as the source of truth). */
export function CityFilter({
  cities,
  value,
  basePath = "/cafes",
}: {
  cities: string[];
  value: string;
  basePath?: string;
}) {
  return (
    <nav aria-label="Filter by city" className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 lg:mx-0 lg:px-0">
      <Chip to={basePath} active={value === "all"}>
        All cities
      </Chip>
      {cities.map((city) => (
        <Chip key={city} to={`${basePath}?city=${encodeURIComponent(city)}`} active={value === city} icon="pin">
          {city}
        </Chip>
      ))}
    </nav>
  );
}
