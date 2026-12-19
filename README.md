# Cups (Cafe Pass)

Split into a React frontend and a Go API backed by PostgreSQL.

```text
fe/   Vite + React + TypeScript UI (+ Drinko marketing site in fe/public/site)
be/   Go HTTP API (chi + pgx)
docker-compose.yml  Local Postgres
```

## What's new on `cups-191226`

A full visual redesign of the app in **cream & espresso**: chunky rounded type (Bricolage Grotesque + DM Sans), pill buttons, line-art doodles, and layouts that adapt from phones to desktop.

- **Responsive everywhere** — floating pill tab bar on phones; left sidebar with a live pass card on desktop (≥1024px); two-column pages on wide screens. Checked for horizontal overflow at 360, 390, 820, 1024 and 1440px.
- **App tab (guest mode)** — `/app` lets anyone browse the whole customer app without logging in. Login only happens on **Get my pass**, and returns people to My Pass afterwards.
- **Special offers** — swipeable cards on Home: *Invite & save 30%* (share sheet with copy / WhatsApp / email and a demo invite link), *First 100 get 10 extra cups monthly*, and *Cafe hopper* (visit all six cafes, earn 2 bonus cups). Offers are display-only for now.
- **My Pass punch card** — 30 dots that fill as cups are used (half dots for 1.5-cup cafes).
- **Ticket-style code** — the six-digit code on a tear-off ticket with a 5-minute countdown ring.
- **Your week** — a 7-day strip on Home marking the days you visited.
- **Cafe desk** — six-box code entry (one real input underneath, so paste and autofill work) plus today's totals.
- **Mobile menu** on public pages, and a split espresso / form layout for log in and sign up on desktop.

### Phone

<table>
  <tr>
    <td align="center"><img src="docs/screenshots/phone-welcome.jpg" width="230" alt="Welcome page on a phone"><br><sub>Welcome</sub></td>
    <td align="center"><img src="docs/screenshots/phone-guest-home.jpg" width="230" alt="App tab: Home as a guest with special offers"><br><sub>App tab · guest Home</sub></td>
    <td align="center"><img src="docs/screenshots/phone-invite.jpg" width="230" alt="Invite share sheet with demo link"><br><sub>Invite &amp; save 30%</sub></td>
  </tr>
  <tr>
    <td align="center"><img src="docs/screenshots/phone-home.jpg" width="230" alt="Home for a logged-in customer"><br><sub>Home · logged in</sub></td>
    <td align="center"><img src="docs/screenshots/phone-cafe.jpg" width="230" alt="Cafe detail page"><br><sub>Cafe detail</sub></td>
    <td align="center"><img src="docs/screenshots/phone-pick.jpg" width="230" alt="Choose a cafe for today"><br><sub>Choose a cafe</sub></td>
  </tr>
  <tr>
    <td align="center"><img src="docs/screenshots/phone-code.jpg" width="230" alt="Live code ticket with countdown"><br><sub>Live code ticket</sub></td>
    <td align="center"><img src="docs/screenshots/phone-desk.jpg" width="230" alt="Cafe desk redeeming a code"><br><sub>Cafe desk</sub></td>
    <td align="center"><img src="docs/screenshots/phone-pass.jpg" width="230" alt="My Pass punch card"><br><sub>My Pass · punch card</sub></td>
  </tr>
</table>

### Desktop

<table>
  <tr>
    <td align="center"><img src="docs/screenshots/desktop-welcome.jpg" width="420" alt="Welcome page on desktop"><br><sub>Welcome</sub></td>
    <td align="center"><img src="docs/screenshots/desktop-guest-app.jpg" width="420" alt="App tab on desktop as a guest"><br><sub>App tab · guest</sub></td>
  </tr>
  <tr>
    <td align="center"><img src="docs/screenshots/desktop-home.jpg" width="420" alt="Home with sidebar and special offers"><br><sub>Home · logged in</sub></td>
    <td align="center"><img src="docs/screenshots/desktop-pass.jpg" width="420" alt="My Pass on desktop"><br><sub>My Pass</sub></td>
  </tr>
  <tr>
    <td align="center"><img src="docs/screenshots/desktop-login.jpg" width="420" alt="Log in split layout"><br><sub>Log in</sub></td>
    <td align="center"><img src="docs/screenshots/desktop-desk.jpg" width="420" alt="Cafe desk on desktop"><br><sub>Cafe desk</sub></td>
  </tr>
</table>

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
- App (browse without logging in): http://localhost:5173/app  
- About / Contact: http://localhost:5173/about · http://localhost:5173/contact  

### Premium motion notes

Click sparks ([microsparks](https://github.com/themrsami/microsparks)) in caramel and espresso, scroll reveals via [Motion](https://github.com/motiondivision/motion), drifting steam on the line-art doodles, and a first-visit brew curtain loader. Honors `prefers-reduced-motion`.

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
