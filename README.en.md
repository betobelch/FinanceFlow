<div align="center">

# FinanceFlow · Personal finance dashboard

**A working prototype of a personal finance SaaS: balance, income and expenses, budgets, goals and analytics, with insights computed from your own transactions.**

[![Live demo](https://img.shields.io/badge/demo-live-12936B?style=flat-square)](https://betobelch.github.io/FinanceFlow/)
![React](https://img.shields.io/badge/React-19-149ECA?style=flat-square&logo=react&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=flat-square&logo=vite&logoColor=white)
![Recharts](https://img.shields.io/badge/Recharts-22B5BF?style=flat-square)
[![MIT License](https://img.shields.io/badge/license-MIT-blue?style=flat-square)](LICENSE)

[🇧🇷 Português](README.md) · 🇺🇸 English

**[Open the demo](https://betobelch.github.io/FinanceFlow/)** · demo data, nothing is saved

</div>

![FinanceFlow dashboard: balance, income, expenses and savings rate cards, income vs expenses chart, spending by category, recent transactions and insights](docs/dashboard.png)

> Portfolio project with fictional data, generated on every load. Amounts are shown in Brazilian reais (R$).

## The problem

People trying to get their money in order usually end up at one of two extremes: spreadsheets that take effort and
show nothing at a glance, or apps that dump numbers without saying what they mean. Three things are missing together:
a clear view of the month, per-category limits that warn you before you overspend, and an automatic reading of the
data ("your food expenses increased 132%") without building charts by hand.

## The solution

A complete personal finance dashboard, designed as a product rather than a standalone screen:

- **Dashboard:** balance, income, expenses and savings rate compared with the previous period; income vs expenses chart (7D / 30D / 6M / 1Y); spending by category as a donut chart; recent transactions.
- **Automatic insights**, computed from the session's actual transactions instead of static copy.
- **Transactions:** create, edit and delete (with confirmation), search, filters by type, category, payment method and date range, sorting and pagination.
- **Monthly budgets** per category, with progress bars and "close to limit" / "over budget" alerts.
- **Goals** with a target amount, deadline and progress.
- **Analytics:** net worth over time, monthly comparison, top expenses, average spend and a simple 6-month projection.
- **Product-level details:** light, dark or system theme; toasts, confirmation dialogs, loading states and empty states with a clear next action; responsive layout with a sidebar that becomes a drawer on mobile.

| | | |
|---|---|---|
| ![Transactions screen with search, filters and a paginated table](docs/transactions.png) | ![Analytics screen with net worth evolution and monthly comparison](docs/analytics.png) | ![Dashboard on mobile](docs/mobile.png) |

## Tech stack

| Layer | Today (prototype) |
|---|---|
| Interface | React 19 with hooks; derived data via `useMemo` |
| Charts | Recharts |
| Icons | Lucide |
| Design system | Hand-rolled with CSS custom properties (no UI kit), for full control over the visual identity |
| Build | Vite |
| Demo hosting | GitHub Pages |

**Target production architecture**, already designed: Next.js (App Router) + TypeScript, Tailwind + shadcn/ui,
Zustand, React Hook Form + Zod, PostgreSQL with Prisma and Auth.js. The data model is in
[`prisma/schema.prisma`](prisma/schema.prisma) and the step-by-step migration in
[`docs/MIGRATION_GUIDE.en.md`](docs/MIGRATION_GUIDE.en.md).

## Results

- **Live demo** at [betobelch.github.io/FinanceFlow](https://betobelch.github.io/FinanceFlow/), no sign-up: every screen works with 47 transactions, 5 budgets and sample goals.
- **Real end-to-end flows:** transaction and goal CRUD, combined filters, budget alerts and insights recomputed on every change.
- **Ready to grow:** the data model (Prisma) and the Next.js migration guide already map each part of the prototype to API routes, services and components.
- **No console errors** while navigating the Dashboard, Transactions, Budgets and Analytics.

## Running locally

Requires [Node.js](https://nodejs.org) 20 or newer.

```bash
npm install
npm run dev       # development server at http://localhost:5173
npm run build     # production build in dist/
npm run preview   # serves the production build locally
```

## Target architecture

```
app/                 routes (Next.js App Router), one folder per page
  (auth)/login, (auth)/register
  dashboard/, transactions/, budgets/, goals/, analytics/, settings/
  api/               route handlers per resource
components/          reusable components (ui/, charts/, transactions/, budgets/, goals/)
lib/                 formatting, auth config, database client
services/            data-access layer: the only code that talks to Prisma
store/               Zustand stores (UI-only state)
prisma/              schema.prisma and seed
```

**Principles:** components never call Prisma directly (everything goes through `services/`); business logic
(insights, budget alerts, projections) lives in plain, testable functions; every page fetches only the data it needs.

## Roadmap

- Build the full-stack version following the [migration guide](docs/MIGRATION_GUIDE.en.md).
- Recurring transactions, multiple currencies and per-account balances.
- CSV/OFX import and export.
- Shared (household) budgets.
- Budget and goal notifications.
- Automated tests (unit tests for insights and budgets, end-to-end for the core flows) and an accessibility audit.

## Project structure

```
index.html                 entry page (Vite)
src/main.jsx               mounts the app
src/FinanceFlow.jsx        the whole prototype (components, styles and sample data)
prisma/schema.prisma       data model for the full-stack version
docs/MIGRATION_GUIDE.en.md migration guide to Next.js + Prisma (Portuguese: MIGRATION_GUIDE.md)
docs/*.png                 screenshots
```

## License

[MIT](LICENSE).

---

<div align="center">

Made by **Roberto Belchior** · [Bit & Traço](https://any.bittracos.workers.dev)

</div>
