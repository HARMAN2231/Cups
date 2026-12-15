import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { createRedemptionCode } from "@/lib/actions";
import { SubmitButton } from "@/components/submit-button";
import { Notice, SurfaceCard, primaryButtonClass, textLinkClass } from "@/components/ui";
import { requireCustomer } from "@/lib/auth";
import { readNotice } from "@/lib/notices";
import { formatCups } from "@/lib/pass-rules";
import { getCafe, getPassSummary } from "@/lib/queries";

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ notice?: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const cafe = getCafe(id);
  return { title: cafe?.name ?? "Cafe" };
}

export default async function CafeDetailPage({ params, searchParams }: Props) {
  const user = await requireCustomer();
  const { id } = await params;
  const { notice: noticeKey } = await searchParams;
  const cafe = getCafe(id);
  if (!cafe) notFound();
  const pass = getPassSummary(user.id);
  const notice = readNotice(noticeKey);

  return (
    <div className="mx-auto max-w-[520px] space-y-6">
      <Link href="/cafes" className={textLinkClass}>
        Back to cafes
      </Link>
      <div className="relative aspect-video overflow-hidden rounded-[22px] shadow-card">
        <Image
          src={cafe.coverImage}
          alt=""
          fill
          priority
          className="object-cover"
          sizes="520px"
        />
      </div>
      <div className="space-y-3">
        <h1 className="text-h1 text-balance text-text-primary">{cafe.name}</h1>
        <p className="text-body text-text-primary">{cafe.address}</p>
        <p className="text-body text-text-primary">{cafe.description}</p>
      </div>
      <dl className="grid grid-cols-2 gap-3">
        <div className="rounded-[16px] bg-surface-muted px-3 py-3">
          <dt className="text-label text-text-primary">City</dt>
          <dd className="mt-1 text-body text-text-primary">{cafe.city}</dd>
        </div>
        <div className="rounded-[16px] bg-surface-muted px-3 py-3">
          <dt className="text-label text-text-primary">Hours</dt>
          <dd className="mt-1 text-body text-text-primary">{cafe.openingHours}</dd>
        </div>
        <div className="rounded-[16px] bg-surface-muted px-3 py-3">
          <dt className="text-label text-text-primary">This visit</dt>
          <dd className="mt-1 text-body text-text-primary">{formatCups(cafe.cupTenths / 10)} cups</dd>
        </div>
      </dl>
      {notice ? <Notice tone="warning" title={notice.title} body={notice.body} /> : null}
      {pass.active ? (
        <form action={createRedemptionCode} className="space-y-3">
          <input type="hidden" name="cafeId" value={cafe.id} />
          <input type="hidden" name="returnTo" value={`/cafes/${cafe.id}`} />
          <SubmitButton pendingLabel="Preparing code">Redeem Here</SubmitButton>
        </form>
      ) : (
        <SurfaceCard className="space-y-4">
          <h2 className="text-h3 text-text-primary">Make Every Coffee Count</h2>
          <p className="text-body text-text-primary">Subscribe to the pass and redeem at participating cafes.</p>
          <Link href="/pass" className={primaryButtonClass}>
            Explore the Pass
          </Link>
        </SurfaceCard>
      )}
    </div>
  );
}
