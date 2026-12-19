# Cups (Cafe Pass)

Split into a React frontend and a Go API backed by PostgreSQL.

```text
fe/   Vite + React + TypeScript UI (+ Drinko marketing site in fe/public/site)
be/   Go HTTP API (chi + pgx)
docker-compose.yml  Local Postgres
```

## New on `Cups_191226N`

Release 1.0.0's design, plus these features from `cups-191226`:

- **App tab (guest mode)** — `/app` opens Home, Plans, Cafés, Map, café pages and Profile without logging in. Account actions show **Get my pass**, which asks to log in and then returns to Plans — for email login and Gmail (the destination is remembered for 30 minutes across the Google round trip). Logged-in customers who open an `/app` link land on the same page in their own app.
- **Special offers** on Home (guests and customers): *Invite & save 30%* opens a share sheet with a demo invite link (Copy, WhatsApp, Email, and the device share menu where supported), *First 100 get 10 extra cups monthly*, and *Café hopper*. Offers are display-only for now.
- **Search** on the Cafés page, by café name, area or city.

## Prerequisites

- Docker (for Postgres)
- Go 1.23+
- Node.js 20+

## Run locally

```bash
# 1. Database
docker compose up -d

# 2. Schema (or skip — seed also migrates)
cd be
go run ./cmd/migrate

# 3. Seed partner cafes + desk accounts
go run ./cmd/seed

# 4. API
go run ./cmd/server

# 5. Frontend
cd fe
npm install
npm run dev
```

Schema updates: add `be/internal/db/migrations/00N_*.sql`, then run `go run ./cmd/migrate` (or `go run ./cmd/seed`, which migrates first). The API does not migrate on boot.

- UI: http://localhost:5173  
- API: http://localhost:8080  
- App (browse without logging in): http://localhost:5173/app  
- About / Contact: http://localhost:5173/about · http://localhost:5173/contact  

### Premium motion notes

Click sparks ([microsparks](https://github.com/themrsami/microsparks)) in Coffee Crew colors, scroll reveals via [Motion](https://github.com/motiondivision/motion), soft CSS steam, and a first-visit brew curtain loader. Honors `prefers-reduced-motion`.

### Demo logins

Seeded by `go run ./cmd/seed`. Passwords are **bcrypt-hashed** before insert (never stored plaintext).

| Role | Email | Password |
|------|-------|----------|
| Customer | `customer@cafepass.example` | `demo-pass` |
| Cafe desk | `desk@southyard.example` (and other partners) | `counter-demo` |

### Environment

| Variable | Default |
|----------|---------|
| `DATABASE_URL` | `postgres://cups:cups@localhost:5432/cups?sslmode=disable` |
| `SESSION_SECRET` | `dev-cafe-pass-secret` |
| `CORS_ORIGIN` | `http://localhost:5173` |
| `APP_PUBLIC_URL` | same as `CORS_ORIGIN` |
| `PORT` | `8080` |
| `GOOGLE_CLIENT_ID` | empty (Gmail login off) |
| `GOOGLE_CLIENT_SECRET` | empty |
| `GOOGLE_REDIRECT_URL` | `http://localhost:8080/api/auth/google/callback` |
| `VITE_GOOGLE_MAPS_API_KEY` | empty (schematic map; set for live Google Maps) |

### Google Maps (café map)

1. In Google Cloud, enable **Maps JavaScript API** and create an **API key** (restrict to your site HTTP referrers).
2. Local: put `VITE_GOOGLE_MAPS_API_KEY=...` in `fe/.env.local`, restart Vite.
3. Prod: add the same key to `.env.prod` as `VITE_GOOGLE_MAPS_API_KEY` (baked into the web image at build time), then redeploy.
4. Without a key, Map still works as a schematic preview and each café has **Open in Google Maps**.
| `SMTP_HOST` | empty (reset links are logged) |
| `SMTP_PORT` | `587` |
| `SMTP_USER` / `SMTP_PASSWORD` / `SMTP_FROM` | Gmail address + [app password](https://myaccount.google.com/apppasswords) |

### Gmail login

Customers can sign in with Google, set a password, then use email and password. Cafe desk accounts stay on the seeded password. Existing `/api/auth/signup` and `/api/auth/login` are unchanged.

1. In Google Cloud, create an OAuth client (Web) and add the redirect URL above.
2. Restart the API with `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` set.
3. Browser flow: `GET /api/auth/google/start` → Google → callback.
   - First time: short-lived setup cookie, redirect to `/setup-profile`.
   - `POST /api/auth/password/setup` with `{ "name", "phone", "password" }` completes the profile and signs them in.
   - Later visits with the same Gmail sign them straight in.
4. Sign in anytime with `POST /api/auth/login` (`role: "customer"`).
5. Forgot password: `POST /api/auth/forgot` `{ "email" }` always returns the same message. The link is `{APP_PUBLIC_URL}/reset-password?token=...` (30 minutes). `POST /api/auth/reset` `{ "token", "password" }` sets it and signs them in. Without SMTP, the link is printed in the API log.

## Deploy to AWS (EC2)

Same pattern as mr-trader: one Ubuntu EC2, Docker Compose (Postgres + API + Caddy serving the SPA and proxying `/api`).

1. Put AWS keys in `aws.keys` at the repo root (or symlink from mr-trader):

```text
ACCESS_KEY: ...
SECRET_ACCESS_KEY: ...
```

2. Launch + bootstrap:

```bash
bash deploy/aws-launch.sh
bash deploy/aws-bootstrap-remote.sh
```

3. Open the site URL printed at the end (`http://<elastic-ip>`). Demo logins are the same as local seed.

Redeploy after code changes:

```bash
bash deploy/aws-redeploy.sh
```

Secrets (`aws.keys`, `deploy/*.pem`, `.env.prod`, `deploy/ec2-connection.txt`) are gitignored.
