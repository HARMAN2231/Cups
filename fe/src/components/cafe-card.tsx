import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import type { Cafe } from "../api";
import { formatCups } from "../lib/format";
import { useAppMode } from "../lib/app-mode";

/** Fluid cafe tile — same markup from phone to desktop; grid decides columns. */
export function CafeCard({
  cafe,
  meta,
}: {
  cafe: Cafe;
  meta?: string;
}) {
  const { to } = useAppMode();
  return (
    <Link to={to(`/cafes/${cafe.id}`)} className="cafe-card group">
      <div className="cafe-card-media">
        <img src={cafe.coverImage} alt="" loading="lazy" />
        <div className="cafe-card-shade" />
        <div className="cafe-card-copy">
          <h2>{cafe.name}</h2>
          <p>{meta ?? `${cafe.shortAddress} · ${cafe.city}`}</p>
          <p className="cafe-card-meta">{formatCups(cafe.cupTenths / 10)} cups / visit</p>
        </div>
      </div>
    </Link>
  );
}

export function CafeCardGrid({ children }: { children: ReactNode }) {
  return <div className="cafe-grid">{children}</div>;
}
