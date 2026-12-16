import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { api, type Cafe, type PassSummary } from "../api";
import { Notice, PageHeader, primaryButtonClass, SubmitButton, SurfaceCard } from "../components/ui";
import { formatCups } from "../lib/format";
import { readNotice } from "../lib/notices";
import { redeemBlock } from "../lib/pass";

export function CafeDetailPage() {
  const { id = "" } = useParams();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const [cafe, setCafe] = useState<Cafe | null>(null);
  const [pass, setPass] = useState<PassSummary | null>(null);
  const [pending, setPending] = useState(false);
  const notice = readNotice(params.get("notice"));

  useEffect(() => {
    void (async () => {
      const [cafeRes, passRes] = await Promise.all([api.getCafe(id), api.getPass()]);
      setCafe(cafeRes.cafe);
      setPass(passRes.pass);
    })();
  }, [id]);

  if (!cafe || !pass) return null;

  const block = redeemBlock({
    active: pass.active,
    cupsUsed: pass.cupsUsed,
    redeemedToday: pass.redeemedToday,
    visitCups: cafe.cupTenths / 10,
  });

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
    <div className="mx-auto max-w-[520px] space-y-6">
      <div className="relative aspect-[16/10] overflow-hidden rounded-[22px] border border-border/50 shadow-card">
        <img src={cafe.coverImage} alt="" className="absolute inset-0 size-full object-cover" />
        <div className="img-shade" />
        <div className="absolute inset-x-0 bottom-0 z-[1] p-[18px]">
          <PageHeader title={cafe.name} subtitle={cafe.address} />
        </div>
      </div>
      {notice ? <Notice tone="warning" title={notice.title} body={notice.body} /> : null}
      <p className="text-body text-text-secondary">{cafe.description}</p>
      <dl className="grid grid-cols-3 gap-3">
        {[
          ["City", cafe.city],
          ["Hours", cafe.openingHours],
          ["Cups", formatCups(cafe.cupTenths / 10)],
        ].map(([label, value]) => (
          <div key={label} className="rounded-[16px] border border-border/50 bg-surface-muted p-3">
            <dt className="text-caption text-text-secondary">{label}</dt>
            <dd className="mt-1 text-body-small font-semibold text-cream-deep">{value}</dd>
          </div>
        ))}
      </dl>
      {pass.active && !block ? (
        <form onSubmit={onRedeem}>
          <SubmitButton pending={pending} pendingLabel="Creating code">
            Redeem here
          </SubmitButton>
        </form>
      ) : (
        <Link to="/pass" className={primaryButtonClass}>
          {pass.active ? "View your pass" : "Get a pass"}
        </Link>
      )}
      <SurfaceCard>
        <p className="text-body-small text-text-secondary">
          Opening hours and cup size are set by the cafe partner. Redeem once per day on an active pass.
        </p>
      </SurfaceCard>
    </div>
  );
}
