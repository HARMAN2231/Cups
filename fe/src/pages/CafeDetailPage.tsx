import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { api, type Cafe, type PassSummary } from "../api";
import { Notice, PageHeader, primaryButtonClass, SubmitButton } from "../components/ui";
import { formatCups } from "../lib/format";
import { distanceMeters, formatDistance } from "../lib/geo";
import { googleMapsSearchUrl } from "../lib/google-maps";
import { readNotice } from "../lib/notices";
import { redeemBlock } from "../lib/pass";
import { loginTo, useAppMode } from "../lib/app-mode";

function tagLabel(tag: string) {
  if (tag === "best_seller") return "Best seller";
  if (tag === "in_plan") return "In your plan";
  return tag;
}

export function CafeDetailPage() {
  const { id = "" } = useParams();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { guest } = useAppMode();
  const [cafe, setCafe] = useState<Cafe | null>(null);
  const [pass, setPass] = useState<PassSummary | null>(null);
  const [pending, setPending] = useState(false);
  const notice = readNotice(params.get("notice"));

  useEffect(() => {
    void (async () => {
      const cafeRes = await api.getCafe(id);
      setCafe(cafeRes.cafe);
      if (!guest) setPass((await api.getPass()).pass);
    })();
  }, [id, guest]);

  const distance = useMemo(() => {
    if (!cafe?.lat || !cafe?.lng) return null;
    // Approximate “you” as a nearby point for demo distance copy.
    return distanceMeters({ lat: cafe.lat + 0.002, lng: cafe.lng - 0.001 }, { lat: cafe.lat, lng: cafe.lng });
  }, [cafe]);

  if (!cafe || (!guest && !pass)) return null;

  const block = pass
    ? redeemBlock({
        active: pass.active,
        cupsUsed: pass.cupsUsed,
        redeemedToday: pass.redeemedToday,
        visitCups: cafe.cupTenths / 10,
      })
    : "inactive";
  const menu = cafe.menu ?? [];

  async function onRedeem(e: FormEvent) {
    e.preventDefault();
    setPending(true);
    try {
      const res = await api.createCode({ cafeId: cafe!.id, returnTo: `/cafes/${cafe!.id}` });
      navigate(res.redirect);
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="space-y-6 lg:space-y-8">
      {notice ? <Notice tone="warning" title={notice.title} body={notice.body} /> : null}

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:items-start lg:gap-10">
        <div className="space-y-4">
          <div className="relative aspect-[16/10] overflow-hidden rounded-[22px] border border-border/50 shadow-card lg:aspect-[16/11]">
            <img src={cafe.coverImage} alt="" className="absolute inset-0 size-full object-cover" />
            <div className="img-shade" />
            <div className="absolute inset-x-0 bottom-0 z-[1] space-y-1 p-[18px]">
              <PageHeader title={cafe.name} subtitle={cafe.address} />
              <p className="text-body-small text-text-secondary">
                {distance != null ? `${formatDistance(distance)} · ` : null}
                Open · {cafe.openingHours}
              </p>
            </div>
          </div>
          <p className="text-body text-text-secondary">{cafe.description}</p>
          {cafe.lat != null && cafe.lng != null ? (
            <a
              href={googleMapsSearchUrl(cafe.lat, cafe.lng, cafe.name)}
              target="_blank"
              rel="noreferrer"
              className="inline-flex text-body-small font-semibold text-accent underline-offset-4 hover:underline"
            >
              Open in Google Maps →
            </a>
          ) : null}
          {guest || !pass ? (
            <Link to={loginTo("/plans")} className={`${primaryButtonClass} lg:max-w-md`}>
              Get my pass →
            </Link>
          ) : pass.active && !block ? (
            <form onSubmit={onRedeem} className="lg:max-w-md">
              <SubmitButton pending={pending} pendingLabel="Creating code">
                Redeem today&apos;s cup →
              </SubmitButton>
            </form>
          ) : (
            <Link to="/plans" className={`${primaryButtonClass} lg:max-w-md`}>
              {pass.active ? "View your plan" : "Get a pass"}
            </Link>
          )}
        </div>

        <section className="space-y-3">
          <h2 className="text-h3 text-cream-deep">Menu & best sellers</h2>
          {menu.length === 0 ? (
            <p className="text-body-small text-text-secondary">
              {formatCups(cafe.cupTenths / 10)} cups per visit on this partner counter.
            </p>
          ) : (
            <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
              {menu.map((item) => (
                <article
                  key={item.id || item.name}
                  className="flex overflow-hidden rounded-[16px] border border-border/50 bg-surface-muted sm:block"
                >
                  <img
                    src={item.image || cafe.coverImage}
                    alt=""
                    className="h-[76px] w-[76px] shrink-0 object-cover sm:aspect-square sm:h-auto sm:w-full"
                  />
                  <div className="flex min-w-0 flex-1 flex-col justify-center space-y-1 px-3 py-2.5 sm:p-3">
                    <p className="text-body-small font-semibold text-cream-deep">{item.name}</p>
                    {item.tag ? <p className="text-[11px] font-semibold text-accent">{tagLabel(item.tag)}</p> : null}
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
