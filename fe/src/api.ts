export type User = {
  id: string;
  email: string;
  name: string;
  phone: string | null;
  role: "customer" | "cafe";
  cafeId: string | null;
};

export type FormState = {
  formError?: string;
  fieldErrors?: Partial<
    Record<
      | "name"
      | "email"
      | "phone"
      | "password"
      | "shortAddress"
      | "city"
      | "address"
      | "description"
      | "openingHours"
      | "coverImage"
      | "cupTenths"
      | "deskName",
      string
    >
  >;
} | null;

export type MenuItem = {
  id: string;
  cafeId: string;
  name: string;
  tag: string;
  image: string;
  sortOrder: number;
};

export type Cafe = {
  id: string;
  name: string;
  shortAddress: string;
  city: string;
  address: string;
  description: string;
  openingHours: string;
  coverImage: string;
  payoutPaise: number;
  cupTenths: number;
  lat?: number | null;
  lng?: number | null;
  isNew?: boolean;
  menu?: MenuItem[];
};

export type PassSummary = {
  subscription: {
    id: string;
    userId: string;
    pricePaise: number;
    startsAt: number;
    endsAt: number;
    status: string;
  } | null;
  active: boolean;
  daysLeft: number;
  cupsUsed: number;
  redeemedToday: boolean;
  cupsRemainingToday: number;
};

export type DeskResult = {
  key: string;
  tone: "success" | "warning" | "danger";
  title: string;
  body: string;
};

export type ActivityItem = {
  id: string;
  istDate: string;
  createdAt: number;
  cupTenths: number;
  cafeId: string;
  cafeName: string;
  coverImage: string;
};

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(path, {
    credentials: "include",
    headers: { "Content-Type": "application/json", ...(init?.headers ?? {}) },
    ...init,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error((data as { error?: string }).error ?? "request failed") as Error & {
      status: number;
      body: unknown;
    };
    err.status = res.status;
    err.body = data;
    throw err;
  }
  return data as T;
}

export const api = {
  me: () => request<{ user: User | null }>("/api/me"),
  signup: (body: { name: string; email: string; phone: string; password: string }) =>
    request<{ user: User; redirect: string } | FormState>("/api/auth/signup", {
      method: "POST",
      body: JSON.stringify(body),
    }).catch((e: Error & { body?: FormState }) => {
      if (e.body && typeof e.body === "object") return e.body as FormState;
      throw e;
    }),
  login: (body: { email: string; password: string; role: "customer" | "cafe" }) =>
    request<{ user: User; redirect: string }>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify(body),
    }),
  logout: () => request<{ redirect: string }>("/api/auth/logout", { method: "POST" }),
  listCafes: (city?: string) =>
    request<{ cafes: Cafe[] }>(`/api/cafes${city ? `?city=${encodeURIComponent(city)}` : ""}`),
  listCities: () => request<{ cities: string[] }>("/api/cafes/cities"),
  getCafe: (id: string) => request<{ cafe: Cafe }>(`/api/cafes/${id}`),
  getPass: () =>
    request<{
      pass: PassSummary;
      pricing: {
        passPricePaise: number;
        yearlyPassPaise: number;
        yearlyCups: number;
        dailyHabitRupees: number;
        maxCupsPerPass: number;
        payAtCafeTotal: number;
      };
    }>("/api/pass"),
  checkout: () => request<{ redirect: string }>("/api/pass/checkout", { method: "POST" }),
  activity: (opts?: { date?: string; from?: string; to?: string }) => {
    const q = new URLSearchParams();
    if (opts?.date) q.set("date", opts.date);
    if (opts?.from) q.set("from", opts.from);
    if (opts?.to) q.set("to", opts.to);
    const qs = q.toString();
    return request<{
      activity: ActivityItem[];
      query?: { date?: string; from?: string; to?: string };
    }>(`/api/activity${qs ? `?${qs}` : ""}`);
  },
  createCode: (body: { cafeId: string; returnTo: string }) =>
    request<{ redirect: string }>("/api/codes", { method: "POST", body: JSON.stringify(body) }),
  getCode: (id: string) =>
    request<{
      code: {
        id: string;
        cafeId: string;
        code: string;
        expiresAt: number;
        consumedAt: number | null;
        cancelledAt: number | null;
      };
      cafe: Cafe | null;
      usable: boolean;
      remainingMs: number;
      pass: PassSummary;
    }>(`/api/codes/${id}`),
  redeem: (code: string) =>
    request<DeskResult>("/api/desk/redeem", { method: "POST", body: JSON.stringify({ code }) }),
  cafeMetrics: () =>
    request<{ cafe: Cafe; metrics: { todayCups: number; monthToDateCups: number; amountOwedPaise: number }; user: User }>(
      "/api/cafe/metrics",
    ),
};

export async function postFormLogin(
  role: "customer" | "cafe",
  email: string,
  password: string,
): Promise<{ redirect: string } | FormState> {
  try {
    return await api.login({ email, password, role });
  } catch (e) {
    const err = e as Error & { body?: FormState; status?: number };
    if (err.body) return err.body;
    return { formError: "Unable to log in. Try again." };
  }
}

export async function postSignup(input: {
  name: string;
  email: string;
  phone: string;
  password: string;
}): Promise<{ redirect: string } | FormState> {
  try {
    const res = await fetch("/api/auth/signup", {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    });
    const data = await res.json();
    if (!res.ok) return data as FormState;
    return data as { redirect: string };
  } catch {
    return { formError: "Unable to create account. Try again." };
  }
}

export const googleAuthStartURL = (role: "customer" | "cafe" = "customer") =>
  `/api/auth/google/start?role=${role}`;

async function postAuthForm(
  path: string,
  body: Record<string, string | number>,
  fallback: string,
): Promise<{ redirect?: string; message?: string } | FormState> {
  try {
    const res = await fetch(path, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = await res.json();
    if (!res.ok) return data as FormState;
    return data as { redirect?: string; message?: string };
  } catch {
    return { formError: fallback };
  }
}

export function postSetupProfile(input: { name: string; phone: string; password: string }) {
  return postAuthForm("/api/auth/password/setup", input, "Unable to save your profile. Try again.");
}

export function postSetupCafe(input: {
  name: string;
  shortAddress: string;
  city: string;
  address: string;
  description: string;
  openingHours: string;
  coverImage?: string;
  cupTenths: number;
  password: string;
  deskName: string;
}) {
  return postAuthForm("/api/auth/cafe/setup", input, "Unable to save cafe details. Try again.");
}

export function postForgotPassword(email: string) {
  return postAuthForm("/api/auth/forgot", { email }, "Unable to send a reset link. Try again.");
}

export function postResetPassword(token: string, password: string) {
  return postAuthForm("/api/auth/reset", { token, password }, "Unable to reset password. Try again.");
}
