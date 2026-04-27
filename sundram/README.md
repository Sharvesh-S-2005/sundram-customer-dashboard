# SUN-DRAM · Zero Trust Platform Dashboard

A fully interactive frontend-only demo dashboard for the SUN-DRAM Zero Trust Platform.

## Quick Start

```bash
npm install
npm run dev
```

Then open http://localhost:3000

## Login Credentials

| Email | Role |
|-------|------|
| admin@sundram.io | Admin Portal |
| any other email | Customer Dashboard |

Password: any 4+ characters

## Features

### Customer Portal
- **Dashboard** — Live stats, traffic charts, threat feed
- **Sidecars** — Toggle active/sleep, view details & tokens
- **Create Sidecar** — Provision with curl/docker install commands
- **Policies** — IP lists, geo blocking, rate limiting, PQC crypto
- **Security Events** — Filterable attack log with risk scores
- **Audit Logs** — Immutable action history
- **Billing** — Plan upgrade with simulated payment flow

### Admin Portal
- **Overview** — Platform-wide metrics, MRR growth, system health
- **Customers** — All tenant accounts
- **Sidecars** — Kill switch for any sidecar
- **Revenue** — MRR/ARR breakdown

## Tech Stack
- Next.js 14 (App Router)
- React 18
- Recharts (charts)
- 100% frontend — no backend required
