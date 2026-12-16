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
  fieldErrors?: Partial<Record<"name" | "email" | "phone" | "password", string>>;
} | null;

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
      pricing: { passPricePaise: number; dailyHabitRupees: number; maxCupsPerPass: number };
    }>("/api/pass"),
  checkout: () => request<{ redirect: string }>("/api/pass/checkout", { method: "POST" }),
  activity: () =>
    request<{
      activity: { id: string; istDate: string; createdAt: number; cupTenths: number; cafeName: string }[];
    }>("/api/activity"),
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
