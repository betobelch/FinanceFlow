# FinanceFlow

**Take control of your money.**

FinanceFlow is a modern personal finance management platform built as a professional portfolio project. It demonstrates end-to-end product thinking — from visual design and UX to state management, data visualization, and a scalable full-stack
architecture — for a real SaaS-style financial dashboard.

This repository currently ships as an interactive front-end prototype (React, in-memory state, seeded demo data) so every flow can be explored with zero setup. The sections below describe both what's implemented today and the 
full-stack architecture it is designed to grow into.

> Live prototype: open `FinanceFlow.jsx` as a React artifact/component, or drop it into a Vite/Next.js app — see **Getting Started**.

---

## Features

**Dashboard**
- Personalized greeting and financial overview
- Total Balance, Income, Expenses and Savings Rate cards with period-over-period comparison
- Income vs Expenses trend chart (7D / 30D / 6M / 1Y)
- Spending-by-category donut chart with click-to-highlight
- Recent transactions feed
- Auto-generated Financial Insights (computed from real transaction data, not static copy)

**Transactions**
- Full CRUD (create, edit, delete with confirmation)
- Search by description
- Filter by type, category, payment method and date range
- Sort by date or amount
- Pagination

**Budgets**
- Monthly budget per category with progress bars
- Automatic "close to limit" / "over budget" alerts

**Goals**
- Create, edit and delete financial goals
- Progress tracking against a target amount and deadline

**Analytics**
- Net worth evolution over time
- Monthly income vs expenses comparison
- Top expenses, average spend, and a simple 6-month balance projection

**Product-level UX details**
- Light / Dark / System theme
- Toast notifications, confirmation dialogs, skeleton loading states
- Empty states with clear next actions
- Fully responsive layout (sidebar → mobile drawer, adaptive tables and charts)

---

## Tech Stack

**Implemented in this prototype**
- React + Hooks (state, derived data via `useMemo`)
- Recharts for data visualization
- Lucide for iconography
- Hand-rolled design system (CSS variables, no UI kit) for full control over the visual identity

**Target production stack**
- **Framework:** Next.js (App Router) + TypeScript
- **Styling:** Tailwind CSS + shadcn/ui
- **State:** Zustand (client UI state) + Server Components/React Query-style data fetching for server state
- **Forms & validation:** React Hook Form + Zod
- **Backend:** Next.js API Routes / Route Handlers
- **Database:** PostgreSQL via Prisma ORM
- **Auth:** Auth.js (NextAuth) with session-based route protection

See `MIGRATION_GUIDE.md` for how the current components map onto this stack, and `schema.prisma` for the target data model.

---

## Architecture

```
app/                # Routes (Next.js App Router) — one folder per page
  (auth)/login
  (auth)/register
  dashboard/
  transactions/
  budgets/
  goals/
  analytics/
  settings/
  api/               # Route handlers (REST-style endpoints per resource)
components/          # Reusable, single-responsibility UI components
  ui/                # Design-system primitives (Button, Card, Input, Modal...)
  charts/            # Chart wrappers around Recharts
  transactions/
  budgets/
  goals/
lib/                 # Cross-cutting utilities (formatting, auth config, db client)
hooks/               # Custom hooks (data fetching, filters, media queries)
services/            # Data-access layer — the only code that talks to Prisma
store/               # Zustand stores for client-only UI state
types/               # Shared TypeScript types (mirrors Prisma models)
prisma/
  schema.prisma
  seed.ts
public/
```

**Guiding principles**
- UI components never call Prisma directly — everything goes through `services/`, so the data layer can be swapped or mocked in tests.
- Business logic (insight calculation, budget alerting, projections) lives in plain, testable functions — not inline inside components.
- Every page fetches only the data it needs; shared cards/charts are generic and take data as props.

---

## Screenshots

_Add screenshots or a short screen recording of the Dashboard, Transactions and Analytics pages here before publishing._

---

## Getting Started

```bash
# 1. Clone the repository
git clone https://github.com/<your-username>/financeflow.git
cd financeflow

# 2. Install dependencies
npm install

# 3. Copy environment variables
cp .env.example .env
# then fill in the values — see "Environment Variables" below

# 4. Set up the database
npx prisma migrate dev
npx prisma db seed

# 5. Run the app
npm run dev
```

The app will be available at `http://localhost:3000`.

---

## Environment Variables

Create a `.env` file based on `.env.example`. Never commit real values.

| Variable | Description |
|---|---|
| `DATABASE_URL` | PostgreSQL connection string used by Prisma |
| `NEXTAUTH_URL` | Base URL of the app (e.g. `http://localhost:3000`) |
| `NEXTAUTH_SECRET` | Random secret used to sign auth sessions |
| `AUTH_PROVIDER_ID` / `AUTH_PROVIDER_SECRET` | Credentials for an OAuth provider, if enabled |

Secrets are only ever read server-side (API routes, server components) and are never exposed to the client bundle.

---

## Database

Schema and migrations are managed with Prisma (see `schema.prisma`).

```bash
# Create and apply a new migration after changing schema.prisma
npx prisma migrate dev --name <migration_name>

# Regenerate the Prisma client
npx prisma generate

# Seed the database with demo data (1 user, ~40 transactions,
# 8 categories, 5 budgets, 3 goals)
npx prisma db seed

# Inspect data visually
npx prisma studio
```

---

## Future Improvements

- Recurring transactions (subscriptions, salary) with automatic entry
- Multi-currency support and per-account balances
- CSV/OFX import and export
- Shared/family budgets with multiple users per household
- Push/email notifications for budget and goal alerts
- Server-driven, cached financial insights instead of client-computed ones
- Automated test suite (unit tests for insight/budget logic, e2e for core flows)
- Accessibility audit (screen reader pass, full keyboard navigation)

---

## About this project

FinanceFlow was built as a portfolio piece to demonstrate product-level front-end engineering: a coherent visual identity designed from scratch (not a template), realistic UX details (empty/loading/error states, 
confirmations, alerts), derived state and computed insights instead of hardcoded copy, and an architecture that separates UI, business logic, and data access so it can grow into a real product.
