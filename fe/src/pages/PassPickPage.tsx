import { useEffect, useState, type FormEvent } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { api, type Cafe, type PassSummary } from "../api";
import { CityFilter } from "../components/city-filter";
import { Notice, PageHeader, SubmitButton } from "../components/ui";
import { formatCups } from "../lib/format";
import { readNotice } from "../lib/notices";
import { redeemBlock } from "../lib/pass";

export function PassPickPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const city = params.get("city") ?? "";
  const [cities, setCities] = useState<string[]>([]);
  const [cafes, setCafes] = useState<Cafe[]>([]);
  const [pass, setPass] = useState<PassSummary | null>(null);
  const [pending, setPending] = useState(false);
  const notice = readNotice(params.get("notice"));

  useEffect(() => {
    void (async () => {
      const [cityRes, cafeRes, passRes] = await Promise.all([
        api.listCities(),
        api.listCafes(city || undefined),
        api.getPass(),
      ]);
      setCities(cityRes.cities);
      setCafes(cafeRes.cafes);
      setPass(passRes.pass);
      const block = redeemBlock({
        active: passRes.pass.active,
        cupsUsed: passRes.pass.cupsUsed,
        redeemedToday: passRes.pass.redeemedToday,
      });
      if (block) navigate(`/pass?notice=${block}`, { replace: true });
    })();
  }, [city, navigate]);

  if (!pass) return null;

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const cafeId = String(fd.get("cafeId") ?? "");
    if (!cafeId) return;
    setPending(true);
    try {
      const res = await api.createCode({ cafeId, returnTo: "/pass/pick" });
      navigate(res.redirect);
    } finally {
      setPending(false);
    }
  }

  const selected = city && cities.includes(city) ? city : "all";

  return (
    <div className="mx-auto max-w-[520px] space-y-6 lg:mx-0 lg:max-w-3xl">
      <PageHeader title="Choose a cafe" subtitle="Pick where you want to redeem today’s cup." />
      {notice ? <Notice tone="warning" title={notice.title} body={notice.body} /> : null}
      <CityFilter cities={cities} value={selected} basePath="/pass/pick" />
      <form onSubmit={onSubmit} className="space-y-4">
        <ul className="grid gap-3 sm:grid-cols-2">
          {cafes.map((cafe) => (
            <li key={cafe.id}>
              <label className="flex h-full cursor-pointer items-center gap-3 overflow-hidden rounded-[22px] border border-border/70 bg-surface/95 p-3 has-[:checked]:border-accent">
                <img src={cafe.coverImage} alt="" className="size-16 shrink-0 rounded-[14px] object-cover" />
                <input type="radio" name="cafeId" value={cafe.id} required className="mt-1" />
                <span>
                  <span className="block text-h3 text-cream-deep">{cafe.name}</span>
                  <span className="mt-1 block text-body-small text-text-secondary">
                    {cafe.shortAddress} · {formatCups(cafe.cupTenths / 10)} cups
                  </span>
                </span>
              </label>
            </li>
          ))}
        </ul>
        <SubmitButton pending={pending} pendingLabel="Creating code">
          Continue
        </SubmitButton>
      </form>
    </div>
  );
}
