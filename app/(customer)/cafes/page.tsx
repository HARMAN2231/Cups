import Image from "next/image";
import Link from "next/link";
import { CityFilter } from "@/components/city-filter";
import { PageHeader, SurfaceCard } from "@/components/ui";
import { formatCups } from "@/lib/pass-rules";
import { listCafes, listCities } from "@/lib/queries";

export const metadata = { title: "Find Your Next Favourite Cafe" };

export default async function CafesPage({
  searchParams,
}: {
  searchParams: Promise<{ city?: string }>;
}) {
  const { city } = await searchParams;
  const cities = listCities();
  const selected = city && cities.includes(city) ? city : "";
  const cafes = listCafes(selected || undefined);

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Your local coffee guide"
        title="Find Your Next Favourite Cafe"
        subtitle="Good coffee, closer to you."
      />
      <CityFilter cities={cities} value={selected || "all"} />
      {cafes.length === 0 ? (
        <SurfaceCard>
          <h2 className="text-h3 text-text-primary">No Cafes Found</h2>
          <p className="mt-2 text-body text-text-primary">Try another city or clear your filter.</p>
        </SurfaceCard>
      ) : (
        <ul className="grid gap-4 md:grid-cols-2">
          {cafes.map((cafe, index) => (
            <li key={cafe.id}>
              <Link
                href={`/cafes/${cafe.id}`}
                className="block overflow-hidden rounded-[22px] bg-surface shadow-card transition-transform duration-200 ease-out hover:-translate-y-0.5"
              >
                <div className="relative aspect-[16/10]">
                  <Image
                    src={cafe.coverImage}
                    alt=""
                    fill
                    priority={index === 0}
                    className="object-cover"
                    sizes="(max-width: 768px) 100vw, 400px"
                  />
                </div>
                <div className="space-y-1 p-[18px]">
                  <h2 className="text-h3 text-text-primary">{cafe.name}</h2>
                  <p className="text-body-small text-text-primary">{cafe.shortAddress}</p>
                  <p className="text-body-small text-text-primary">{cafe.city}</p>
                  <p className="text-body-small text-text-primary">{formatCups(cafe.cupTenths / 10)} cups</p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
