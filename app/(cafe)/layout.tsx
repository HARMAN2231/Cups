import { requireCafe } from "@/lib/auth";

export default async function CafeLayout({ children }: { children: React.ReactNode }) {
  await requireCafe();
  return children;
}
