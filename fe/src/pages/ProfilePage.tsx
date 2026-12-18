import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api, type PassSummary } from "../api";
import { useAuth } from "../auth";
import { DoodleCup, Icon, type IconName } from "../components/art";
import { IconBubble, PageHeader, PillLink } from "../components/ui";
import { formatCups, formatMobile, initials } from "../lib/format";
import { MAX_CUPS_PER_PASS } from "../lib/pass";
import { loginTo, useAppMode } from "../lib/app-mode";

const menu: { icon: IconName; label: string; to: string }[] = [
  { icon: "ticket", label: "My pass", to: "/pass" },
  { icon: "clock", label: "Visit history", to: "/activity" },
  { icon: "mail", label: "Contact us", to: "/contact" },
  { icon: "doc", label: "Privacy", to: "/privacy" },
  { icon: "doc", label: "Terms", to: "/terms" },
];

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
      <div className="space-y-6">
        <PageHeader title="Profile" />
        <div className="grid gap-5 lg:grid-cols-2 lg:items-start">
          <div className="relative overflow-hidden rounded-[30px] bg-espresso p-6 text-foam">
            <DoodleCup className="pointer-events-none absolute -bottom-4 -right-2 w-28 opacity-90" />
            <p className="text-label uppercase tracking-[0.1em] text-caramel-light">Browsing as a guest</p>
            <p className="mt-2 max-w-[260px] font-display text-[26px] font-extrabold leading-tight">Make it yours in two minutes.</p>
            <p className="mt-2 max-w-[260px] text-[14px] text-foam-muted">Log in to see your pass, codes and visit history.</p>
          </div>
          <div className="space-y-3">
            <PillLink to={loginTo("/pass")}>Get my pass</PillLink>
            <PillLink to={`/signup?next=${encodeURIComponent("/pass")}`} variant="secondary" icon="user">
              Create an account
            </PillLink>
            <nav aria-label="More" className="rounded-[26px] border-[1.5px] border-line bg-latte px-3.5 py-1">
              {menu.slice(2).map((m, i, all) => (
                <Link
                  key={m.label}
                  to={m.to}
                  className={`flex h-[58px] items-center gap-3.5 px-1.5 text-ink hover:text-espresso ${
                    i < all.length - 1 ? "border-b-[1.5px] border-line" : ""
                  }`}
                >
                  <IconBubble name={m.icon} />
                  <span className="flex-1 text-[15px] font-semibold">{m.label}</span>
                  <Icon name="right" size={18} className="text-mocha" />
                </Link>
              ))}
            </nav>
            <Link to={to("/cafes")} className="block py-2 text-center text-[14px] font-bold text-espresso underline-offset-4 hover:underline">
              Keep exploring cafes
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (!user || !pass) return null;

  return (
    <div className="space-y-6">
      <PageHeader title="Profile" />
      <div className="grid gap-5 lg:grid-cols-2 lg:items-start">
        <div className="space-y-4">
          <div className="relative flex items-center gap-4 overflow-hidden rounded-[30px] bg-espresso p-5 text-foam sm:p-6">
            <DoodleCup className="pointer-events-none absolute -bottom-4 -right-2 w-28 opacity-90" />
            <span className="flex size-[68px] shrink-0 items-center justify-center rounded-full bg-caramel-light font-display text-[24px] font-extrabold text-espresso">
              {initials(user.name)}
            </span>
            <div className="relative min-w-0">
              <p className="truncate font-display text-[22px] font-extrabold">{user.name}</p>
              <p className="truncate text-[13px] text-foam-muted">{user.email}</p>
              <p className="text-[13px] text-foam-muted">{user.phone ? formatMobile(user.phone) : "—"}</p>
            </div>
          </div>
          <div className="flex items-center justify-between gap-3 rounded-[22px] border-2 border-dashed border-caramel bg-foam px-[18px] py-3.5">
            <span className="text-[14px] text-ink">
              {pass.active ? (
                <>
                  Pass <b>active</b> · {formatCups(MAX_CUPS_PER_PASS - pass.cupsUsed)} cups, {pass.daysLeft} days left
                </>
              ) : (
                <>
                  No active pass · <Link to="/pass" className="font-bold text-espresso underline underline-offset-4">get one</Link>
                </>
              )}
            </span>
            <Icon name="spark" size={20} className="text-caramel" />
          </div>
        </div>

        <div className="space-y-4">
          <nav aria-label="Account" className="rounded-[26px] border-[1.5px] border-line bg-latte px-3.5 py-1">
            {menu.map((m, i) => (
              <Link
                key={m.label}
                to={m.to}
                className={`flex h-[58px] items-center gap-3.5 px-1.5 text-ink hover:text-espresso ${
                  i < menu.length - 1 ? "border-b-[1.5px] border-line" : ""
                }`}
              >
                <IconBubble name={m.icon} />
                <span className="flex-1 text-[15px] font-semibold">{m.label}</span>
                <Icon name="right" size={18} className="text-mocha" />
              </Link>
            ))}
          </nav>
          <button
            type="button"
            onClick={() => void logout()}
            className="flex h-[56px] w-full items-center justify-center gap-2 rounded-full border-2 border-espresso text-[16px] font-bold text-espresso transition-colors hover:bg-latte"
          >
            <Icon name="logout" size={20} /> Log out
          </button>
        </div>
      </div>
    </div>
  );
}
