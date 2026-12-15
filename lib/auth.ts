import { redirect } from "next/navigation";
import { getUserById } from "./queries";
import { readSessionUserId } from "./session";

export async function getCurrentUser() {
  const userId = await readSessionUserId();
  if (!userId) return null;
  return getUserById(userId);
}

export async function requireCustomer() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.role !== "customer") redirect("/cafe");
  return user;
}

export async function requireCafe() {
  const user = await getCurrentUser();
  if (!user) redirect("/login/cafe");
  if (user.role !== "cafe" || !user.cafeId) redirect("/cafes");
  return user;
}

export async function redirectSignedInUser() {
  const user = await getCurrentUser();
  if (user?.role === "cafe") redirect("/cafe");
  if (user?.role === "customer") redirect("/cafes");
}
