"use server";

import { randomInt, randomUUID } from "crypto";
import { and, desc, eq, isNull } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireCafe, requireCustomer } from "./auth";
import { db } from "./db";
import { cafes, redemptionCodes, redemptions, subscriptions, users } from "./db/schema";
import { deskResult, type DeskResult } from "./desk-result";
import { getCafe, getPassSummary, getUserByEmail } from "./queries";
import {
  CODE_TTL_MS,
  codeFailure,
  istDateString,
  isPassActive,
  PASS_DURATION_MS,
  PASS_PRICE_PAISE,
  redeemBlock,
  type CodeFailure,
} from "./pass-rules";
import { hashPassword, verifyPassword } from "./password";
import { safeInternalPath } from "./paths";
import { normalizeIndianMobile } from "./phone";
import { clearSession, setSession } from "./session";

export type FormState = {
  formError?: string;
  fieldErrors?: Partial<Record<"name" | "email" | "phone" | "password", string>>;
} | null;

const signupSchema = z.object({
  name: z.string().trim().min(2, "Enter your full name.").max(80),
  email: z.string().trim().email("Enter a valid email address.").max(120),
  phone: z.string().trim().min(1, "Enter your mobile number."),
  password: z.string().min(8, "Use at least 8 characters."),
});

const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address."),
  password: z.string().min(1, "Enter your password."),
});

function fieldErrors(error: z.ZodError) {
  const errors: NonNullable<FormState>["fieldErrors"] = {};
  for (const issue of error.issues) {
    const key = issue.path[0];
    if (typeof key === "string" && !errors[key as keyof NonNullable<typeof errors>]) {
      errors[key as keyof NonNullable<typeof errors>] = issue.message;
    }
  }
  return errors;
}

function isUniqueError(error: unknown) {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code?: string }).code === "SQLITE_CONSTRAINT_UNIQUE"
  );
}

class RedeemStop extends Error {
  constructor(readonly reason: CodeFailure) {
    super(reason);
  }
}

export async function signupCustomer(
  _previous: FormState,
  formData: FormData,
): Promise<FormState> {
  const parsed = signupSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    phone: formData.get("phone"),
    password: formData.get("password"),
  });
  if (!parsed.success) return { fieldErrors: fieldErrors(parsed.error) };

  const phone = normalizeIndianMobile(parsed.data.phone);
  if (!phone) {
    return { fieldErrors: { phone: "Enter a valid 10-digit mobile number." } };
  }

  const email = parsed.data.email.toLowerCase();
  if (getUserByEmail(email)) {
    return { formError: "An account with this email already exists." };
  }

  const id = randomUUID();
  db.insert(users)
    .values({
      id,
      email,
      passwordHash: hashPassword(parsed.data.password),
      name: parsed.data.name,
      phone,
      role: "customer",
      cafeId: null,
    })
    .run();
  await setSession(id);
  redirect("/cafes");
}

async function login(role: "customer" | "cafe", formData: FormData): Promise<FormState> {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) return { fieldErrors: fieldErrors(parsed.error) };

  const email = parsed.data.email.toLowerCase();
  const user = getUserByEmail(email);
  const matches =
    user &&
    user.role === role &&
    (role === "customer" || user.cafeId) &&
    verifyPassword(parsed.data.password, user.passwordHash);

  if (!matches || !user) {
    return {
      formError:
        role === "cafe"
          ? "Those details do not match a cafe desk account."
          : "Those details do not match a customer account.",
    };
  }

  await setSession(user.id);
  redirect(role === "cafe" ? "/cafe" : "/cafes");
}

export async function loginCustomer(_previous: FormState, formData: FormData) {
  return login("customer", formData);
}

export async function loginCafe(_previous: FormState, formData: FormData) {
  return login("cafe", formData);
}

export async function logout() {
  await clearSession();
  redirect("/");
}

export async function demoCheckout() {
  const user = await requireCustomer();
  const pass = getPassSummary(user.id);
  if (pass.active) redirect("/pass");
  const now = Date.now();
  db.insert(subscriptions)
    .values({
      id: randomUUID(),
      userId: user.id,
      pricePaise: PASS_PRICE_PAISE,
      startsAt: now,
      endsAt: now + PASS_DURATION_MS,
      status: "active",
    })
    .run();
  redirect("/pass?subscribed=1");
}

export async function createRedemptionCode(formData: FormData) {
  const user = await requireCustomer();
  const cafeId = String(formData.get("cafeId") ?? "");
  const returnTo = safeInternalPath(String(formData.get("returnTo") ?? "/pass"), "/pass");
  const cafe = getCafe(cafeId);
  if (!cafe) redirect("/cafes");

  const pass = getPassSummary(user.id);
  const block = redeemBlock({
    active: pass.active,
    cupsUsed: pass.cupsUsed,
    redeemedToday: pass.redeemedToday,
    visitCups: cafe.cupTenths / 10,
  });
  const subscription = pass.subscription;
  if (block || !subscription) {
    const notice = block ?? "inactive";
    const joiner = returnTo.includes("?") ? "&" : "?";
    redirect(`${returnTo}${joiner}notice=${notice}`);
  }

  const now = Date.now();
  const codeId = randomUUID();
  const code = randomInt(0, 1_000_000).toString().padStart(6, "0");
  db.transaction((tx) => {
    tx.update(redemptionCodes)
      .set({ cancelledAt: now })
      .where(
        and(
          eq(redemptionCodes.userId, user.id),
          isNull(redemptionCodes.consumedAt),
          isNull(redemptionCodes.cancelledAt),
        ),
      )
      .run();
    tx.insert(redemptionCodes)
      .values({
        id: codeId,
        userId: user.id,
        cafeId,
        subscriptionId: subscription.id,
        code,
        expiresAt: now + CODE_TTL_MS,
        consumedAt: null,
        cancelledAt: null,
        createdAt: now,
      })
      .run();
  });
  redirect(`/code/${codeId}`);
}

export async function confirmRedemption(
  _previous: DeskResult | null,
  formData: FormData,
): Promise<DeskResult> {
  const staff = await requireCafe();
  const digits = String(formData.get("code") ?? "").replace(/\D/g, "");
  if (digits.length !== 6) return deskResult("not_found");

  try {
    db.transaction((tx) => {
      const now = Date.now();
      const matches = tx
        .select()
        .from(redemptionCodes)
        .where(eq(redemptionCodes.code, digits))
        .orderBy(desc(redemptionCodes.createdAt))
        .all();
      const usable = matches.find(
        (item) => !item.consumedAt && !item.cancelledAt && item.expiresAt > now,
      );
      const match = usable ?? matches[0] ?? null;
      const subscription = match
        ? tx
            .select()
            .from(subscriptions)
            .where(eq(subscriptions.id, match.subscriptionId))
            .get()
        : null;
      const cups = subscription
        ? tx
            .select()
            .from(redemptions)
            .where(eq(redemptions.subscriptionId, subscription.id))
            .all()
        : [];
      const today = istDateString(new Date(now));
      const cafe = tx.select().from(cafes).where(eq(cafes.id, staff.cafeId!)).get();
      const failure = codeFailure({
        code: match,
        now,
        staffCafeId: staff.cafeId!,
        passActive: subscription
          ? isPassActive(new Date(subscription.endsAt), new Date(now), subscription.status)
          : false,
        cupsUsed: cups.reduce((total, cup) => total + cup.cupTenths, 0) / 10,
        redeemedToday: cups.some((cup) => cup.istDate === today),
        visitCups: (cafe?.cupTenths ?? 10) / 10,
      });
      if (failure) throw new RedeemStop(failure);
      if (!cafe || !match) throw new RedeemStop("not_found");

      tx.insert(redemptions)
        .values({
          id: randomUUID(),
          userId: match.userId,
          cafeId: match.cafeId,
          subscriptionId: match.subscriptionId,
          codeId: match.id,
          istDate: today,
          payoutPaise: cafe.payoutPaise,
          cupTenths: cafe.cupTenths,
          createdAt: now,
        })
        .run();
      tx.update(redemptionCodes)
        .set({ consumedAt: now })
        .where(eq(redemptionCodes.id, match.id))
        .run();
    });
    revalidatePath("/cafe");
    revalidatePath("/pass");
    revalidatePath("/activity");
    return deskResult("success");
  } catch (error) {
    if (error instanceof RedeemStop) return deskResult(error.reason);
    if (isUniqueError(error)) return deskResult("daily_cap");
    throw error;
  }
}
