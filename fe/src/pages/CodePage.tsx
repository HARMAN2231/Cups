import { useCallback, useEffect, useState, type FormEvent } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { api, type Cafe, type PassSummary } from "../api";
import { Mascot } from "../components/art";
import { LiveCode } from "../components/live-code";
import { Notice, PageHeader, PillLink, RoundButton, SubmitButton } from "../components/ui";
import { formatCups } from "../lib/format";
import { readNotice } from "../lib/notices";

export function CodePage() {
  const { id = "" } = useParams();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const [code, setCode] = useState<string>("");
  const [cafe, setCafe] = useState<Cafe | null>(null);
  const [usable, setUsable] = useState(false);
  const [remainingMs, setRemainingMs] = useState(0);
  const [pass, setPass] = useState<PassSummary | null>(null);
  const [cafeId, setCafeId] = useState("");
  const [pending, setPending] = useState(false);
  const [status, setStatus] = useState<"loading" | "ready" | "missing">("loading");
  const notice = readNotice(params.get("notice"));

  const load = useCallback(async () => {
    try {
      const res = await api.getCode(id);
      setCode(res.code.code);
      setCafe(res.cafe);
      setCafeId(res.code.cafeId);
      setUsable(res.usable);
      setRemainingMs(res.remainingMs);
      setPass(res.pass);
      setStatus("ready");
    } catch {
      setStatus("missing");
    }
  }, [id]);

  useEffect(() => {
    void load();
    const timer = window.setInterval(() => void load(), 4000);
    return () => window.clearInterval(timer);
  }, [load]);

  async function onReplace(e: FormEvent) {
    e.preventDefault();
    setPending(true);
    try {
      const res = await api.createCode({ cafeId, returnTo: `/code/${id}` });
      navigate(res.redirect);
    } finally {
      setPending(false);
    }
  }

  if (status === "loading") return null;
  if (status === "missing") {
    return (
      <div className="mx-auto flex max-w-[440px] flex-col items-center gap-4 pt-10 text-center">
        <Mascot className="w-48" />
        <PageHeader title="Code not found" subtitle="This redemption code is unavailable." />
        <PillLink to="/pass">Back to my pass</PillLink>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[560px] space-y-6 lg:pt-4">
      <div className="flex items-center gap-3">
        <RoundButton to="/pass" icon="back" label="Back to my pass" />
        <span className="text-[14px] font-semibold text-mocha">Step 2 of 2</span>
      </div>
      <PageHeader title="Show this at the counter" subtitle="The cafe desk types these six digits to pour your cup." />
      {notice ? <Notice tone="warning" title={notice.title} body={notice.body} /> : null}
      {usable ? (
        <LiveCode
          code={code}
          cafeName={cafe?.name ?? "Cafe"}
          cafeArea={cafe?.shortAddress.split(",").pop()?.trim()}
          cups={cafe ? formatCups(cafe.cupTenths / 10) : undefined}
          remainingMs={remainingMs}
          onExpired={() => void load()}
        />
      ) : (
        <Notice
          tone="warning"
          title={pass && !pass.active ? "Pass inactive" : "Code unavailable"}
          body="This code was used, cancelled, or expired. Generate a new one if you still have cups today."
        />
      )}
      <div className="mx-auto max-w-[440px]">
        {!usable && pass?.cupsRemainingToday === 1 ? (
          <form onSubmit={onReplace}>
            <SubmitButton pending={pending} pendingLabel="Creating code">
              Generate a new code
            </SubmitButton>
          </form>
        ) : (
          <PillLink to="/pass" icon="check">
            Done
          </PillLink>
        )}
      </div>
    </div>
  );
}
