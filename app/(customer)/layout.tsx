import { CustomerFrame } from "@/components/customer-frame";
import { requireCustomer } from "@/lib/auth";

export default async function CustomerLayout({ children }: { children: React.ReactNode }) {
  await requireCustomer();
  return <CustomerFrame>{children}</CustomerFrame>;
}
