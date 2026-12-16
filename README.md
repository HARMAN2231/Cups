# Cups (Cafe Pass)

Split into a React frontend and a Go API backed by PostgreSQL.

```text
fe/   Vite + React + TypeScript UI (+ Drinko marketing site in fe/public/site)
be/   Go HTTP API (chi + pgx)
docker-compose.yml  Local Postgres
```

## Prerequisites

- Docker (for Postgres)
- Go 1.23+
- Node.js 20+

## Run locally

```bash
# 1. Database
docker compose up -d

# 2. API (applies migrations on boot)
cd be
go run ./cmd/server

# 3. Seed partner cafes + desk accounts (separate terminal)
cd be
go run ./cmd/seed

# 4. Frontend
cd fe
npm install
npm run dev
```

- UI: http://localhost:5173  
- API: http://localhost:8080  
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
| `PORT` | `8080` |
