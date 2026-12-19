import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api, type PassSummary } from "../api";
import { useAuth } from "../auth";
import { PageHeader, primaryButtonClass, secondaryButtonClass, SurfaceCard } from "../components/ui";
import { formatMobile } from "../lib/format";
import { loginTo, useAppMode } from "../lib/app-mode";

export function ProfilePage() {
  const { user, refresh, setUser } = useAuth();
  const navigate = useNavigate();
  const { guest, to } = useAppMode();
  const [pass, setPass] = useState<PassSummary | null>(null);

  useEffect(() => {
    if (guest) return;
    void api.getPass().then((res) => setPass(res.pass));
  }, [guest]);

  async function logout() {
    await api.logout();
    setUser(null);
    await refresh();
    navigate("/");
  }

  if (guest) {
    return (
      <div className="mx-auto max-w-[520px] space-y-6 lg:mx-0 lg:max-w-2xl">
        <PageHeader title="Profile" subtitle="You're browsing as a guest." />
        <SurfaceCard className="space-y-2">
          <p className="text-h3 text-cream-deep">Make it yours in two minutes</p>
          <p className="text-body-small text-text-secondary">
            Log in to see your pass, redemption codes and visit history. Gmail works too.
          </p>
        </SurfaceCard>
        <div className="space-y-3">
          <Link to={loginTo("/plans")} className={primaryButtonClass}>
            Get my pass
          </Link>
          <Link to={`/signup?next=${encodeURIComponent("/plans")}`} className={secondaryButtonClass}>
            Create an account
          </Link>
          <Link to={to("/cafes")} className="block py-2 text-center text-body-small font-semibold text-accent">
            Keep exploring cafés
          </Link>
        </div>
      </div>
    );
  }

  if (!user || !pass) return null;

  return (
    <div className="mx-auto max-w-[520px] space-y-6 lg:mx-0 lg:max-w-2xl">
      <PageHeader title="Profile" subtitle="Your Cafe Pass account." />
      <SurfaceCard className="space-y-4">
        <Row label="Name" value={user.name} />
        <Row label="Email" value={user.email} />
        <Row label="Mobile" value={user.phone ? formatMobile(user.phone) : "—"} />
        <Row label="Pass" value={pass.active ? `Active · ${pass.daysLeft} days left` : "Inactive"} last />
      </SurfaceCard>
      <button type="button" onClick={() => void logout()} className={secondaryButtonClass}>
        Log out
      </button>
    </div>
  );
}

function Row({ label, value, last }: { label: string; value: string; last?: boolean }) {
  return (
    <div className={`flex items-center justify-between gap-4 py-2 ${last ? "" : "border-b border-border"}`}>
      <span className="text-body-small text-text-secondary">{label}</span>
      <span className="text-body font-semibold text-cream-deep">{value}</span>
    </div>
  );
}
