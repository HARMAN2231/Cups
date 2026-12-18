import { useEffect, useState, type FormEvent } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { api, type Cafe, type PassSummary } from "../api";
import { Icon } from "../components/art";
import { Chip, Notice, PillLink, RoundButton, SubmitButton } from "../components/ui";
import { formatCups } from "../lib/format";
import { readNotice } from "../lib/notices";
import { redeemBlock } from "../lib/pass";
import { loginTo, useAppMode } from "../lib/app-mode";

export function CafeDetailPage() {
  const { id = "" } = useParams();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { guest, to } = useAppMode();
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

  if (!cafe || (!guest && !pass)) return null;

  const cups = formatCups(cafe.cupTenths / 10);
  const block = pass
    ? redeemBlock({
        active: pass.active,
        cupsUsed: pass.cupsUsed,
        redeemedToday: pass.redeemedToday,
        visitCups: cafe.cupTenths / 10,
      })
    : "inactive";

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
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:items-start lg:gap-10">
      <div className="relative -mx-5 -mt-2 overflow-hidden rounded-b-[40px] sm:mx-0 sm:mt-0 sm:rounded-[34px] lg:sticky lg:top-10">
        <div className="aspect-[4/3.4] sm:aspect-[4/3]">
          <img src={cafe.coverImage} alt={`Inside ${cafe.name}`} className="photo" />
        </div>
        <div className="absolute left-4 top-4">
          <RoundButton to={to("/cafes")} icon="back" label="Back to cafes" />
        </div>
      </div>

      <div className="flex flex-col gap-5 lg:pt-2">
        <div className="flex items-start justify-between gap-3">
          <h1 className="text-[34px] leading-none lg:text-[48px]">{cafe.name}</h1>
          <span className="mt-1 inline-flex h-10 shrink-0 items-center rounded-full bg-espresso px-4 font-display text-[15px] font-extrabold text-foam">
            {cups} cup{cups === "1" ? "" : "s"}
          </span>
        </div>
        <p className="-mt-2 flex items-start gap-1.5 text-[14px] text-mocha">
          <Icon name="pin" size={18} className="mt-0.5" /> {cafe.address}
        </p>
        <div className="flex flex-wrap gap-2">
          <Chip icon="clock">{cafe.openingHours}</Chip>
          <Chip icon="pin">{cafe.city}</Chip>
        </div>
        {notice ? <Notice tone="warning" title={notice.title} body={notice.body} /> : null}
        <p className="text-[16px] leading-relaxed text-ink">{cafe.description}</p>
        <div className="flex gap-3 rounded-[22px] border-2 border-dashed border-line bg-latte px-4 py-3.5 text-body-small text-mocha">
          <Icon name="info" size={20} />
          <span>Opening hours and cup size are set by the cafe. Redeem once a day on an active pass.</span>
        </div>
        <div className="pt-2">
          {guest || !pass ? (
            <PillLink to={loginTo("/pass")}>Get my pass</PillLink>
          ) : pass.active && !block ? (
            <form onSubmit={onRedeem}>
              <SubmitButton pending={pending} pendingLabel="Creating code">
                Get today's code here
              </SubmitButton>
            </form>
          ) : (
            <PillLink to="/pass">{pass.active ? "View your pass" : "Get a pass"}</PillLink>
          )}
        </div>
      </div>
    </div>
  );
}
