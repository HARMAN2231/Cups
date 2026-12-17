import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api, type PassSummary } from "../api";
import { useAuth } from "../auth";
import { PageHeader, secondaryButtonClass, SurfaceCard } from "../components/ui";
import { formatMobile } from "../lib/format";

export function ProfilePage() {
  const { user, refresh, setUser } = useAuth();
  const navigate = useNavigate();
  const [pass, setPass] = useState<PassSummary | null>(null);

  useEffect(() => {
    void api.getPass().then((res) => setPass(res.pass));
  }, []);

  async function logout() {
    await api.logout();
    setUser(null);
    await refresh();
    navigate("/");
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
