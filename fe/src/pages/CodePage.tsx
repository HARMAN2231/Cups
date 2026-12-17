import { useCallback, useEffect, useState, type FormEvent } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { api, type Cafe, type PassSummary } from "../api";
import { LiveCode } from "../components/live-code";
import { Notice, PageHeader, SubmitButton } from "../components/ui";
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
      <div className="mx-auto max-w-[520px] space-y-4 lg:mx-0 lg:max-w-xl">
        <PageHeader title="Code not found" subtitle="This redemption code is unavailable." />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[520px] space-y-6 lg:mx-0 lg:max-w-xl">
      <PageHeader title="Show this code" subtitle="The cafe desk will confirm it at the counter." />
      {notice ? <Notice tone="warning" title={notice.title} body={notice.body} /> : null}
      {usable ? (
        <LiveCode code={code} cafeName={cafe?.name ?? "Cafe"} remainingMs={remainingMs} onExpired={() => void load()} />
      ) : (
        <Notice
          tone="warning"
          title={pass && !pass.active ? "Pass inactive" : "Code unavailable"}
          body="This code was used, cancelled, or expired. Generate a new one if you still have cups today."
        />
      )}
      {!usable && pass?.cupsRemainingToday === 1 ? (
        <form onSubmit={onReplace}>
          <SubmitButton pending={pending} pendingLabel="Creating code">
            Generate a new code
          </SubmitButton>
        </form>
      ) : null}
    </div>
  );
}
