import { useEffect, useState, type FormEvent } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { api, type Cafe, type PassSummary } from "../api";
import { Icon } from "../components/art";
import { CityFilter } from "../components/city-filter";
import { Notice, PageHeader, RoundButton, SubmitButton } from "../components/ui";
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
  const [picked, setPicked] = useState("");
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
    <div className="space-y-5">
      <div className="flex items-center gap-3">
        <RoundButton to="/pass" icon="back" label="Back to my pass" />
        <span className="text-[14px] font-semibold text-mocha">Step 1 of 2</span>
      </div>
      <PageHeader title="Where's today's cup?" subtitle="Pick the counter you're heading to. The code only works there." />
      {notice ? <Notice tone="warning" title={notice.title} body={notice.body} /> : null}
      <CityFilter cities={cities} value={selected} basePath="/pass/pick" />
      <form onSubmit={onSubmit} className="space-y-5">
        <fieldset className="m-0 min-w-0 border-0 p-0">
          <legend className="sr-only">Partner cafes</legend>
          <ul className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
            {cafes.map((cafe) => {
              const cups = formatCups(cafe.cupTenths / 10);
              const on = picked === cafe.id;
              return (
                <li key={cafe.id} className="min-w-0">
                  <label
                    className={`flex cursor-pointer items-center gap-3 rounded-[24px] border-2 p-2 pr-4 transition-colors duration-200 has-[:focus-visible]:outline has-[:focus-visible]:outline-[3px] has-[:focus-visible]:outline-caramel ${
                      on ? "border-espresso bg-foam" : "border-line bg-latte hover:border-mocha"
                    }`}
                  >
                    <input
                      type="radio"
                      name="cafeId"
                      value={cafe.id}
                      required
                      checked={on}
                      onChange={() => setPicked(cafe.id)}
                      className="sr-only"
                    />
                    <img src={cafe.coverImage} alt="" className="size-[60px] shrink-0 rounded-[18px] object-cover" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-display text-[17px] font-extrabold text-ink">{cafe.name}</span>
                      <span className="block truncate text-[13px] text-mocha">
                        {cafe.shortAddress} · {cafe.city}
                      </span>
                    </span>
                    <span className="whitespace-nowrap text-[12px] font-bold text-espresso">
                      {cups} cup{cups === "1" ? "" : "s"}
                    </span>
                    <span
                      className={`flex size-6 shrink-0 items-center justify-center rounded-full ${
                        on ? "bg-espresso text-foam" : "border-2 border-line"
                      }`}
                    >
                      {on ? <Icon name="check" size={14} strokeWidth={3} /> : null}
                    </span>
                  </label>
                </li>
              );
            })}
          </ul>
        </fieldset>
        <div className="sticky bottom-[calc(104px+env(safe-area-inset-bottom))] lg:static lg:max-w-[420px]">
          <SubmitButton pending={pending} pendingLabel="Creating code">
            Get my code
          </SubmitButton>
        </div>
      </form>
    </div>
  );
}
