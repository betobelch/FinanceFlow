# Migration guide: from the React prototype to Next.js + Prisma + PostgreSQL

[🇧🇷 Português](MIGRATION_GUIDE.md) · 🇺🇸 English

This document explains how to turn the single component `src/FinanceFlow.jsx` (in-memory state, demo data) into the
full-stack application described in the original brief, using `prisma/schema.prisma` and the architecture described in
the `README.md` as references.

The core idea of the migration is always the same: **extract** each piece of UI from the single file into its own
component, **replace** local state with data coming from an API, and **move** all business logic (calculations,
validation, rules) out of the components.

---

## 1. Overview of the process

1. Set up the Next.js project and Prisma.
2. Run the initial migration and the seed from `schema.prisma`.
3. Implement authentication (Auth.js) and protect the routes.
4. Create the API routes (one per resource: transactions, budgets, goals).
5. Split the prototype's components into their own files.
6. Replace `useState` with real data calls (fetch / Server Components).
7. Move the calculations (insights, projections, aggregations) into `lib/` and `services/`.
8. Wire the forms to Zod + React Hook Form.

Migrate **page by page**, starting with the Dashboard: it is the screen that exercises the most pieces (cards, charts,
insights) and serves as the template for the others.

---

## 2. Initial setup

```bash
npx create-next-app@latest financeflow --typescript --tailwind --app
cd financeflow
npm install prisma @prisma/client next-auth @auth/prisma-adapter
npm install zustand zod react-hook-form recharts lucide-react
npx prisma init
```

Copy `prisma/schema.prisma` from this repository into the new project, set `DATABASE_URL` in `.env` and run:

```bash
npx prisma migrate dev --name init
```

---

## 3. Mapping in-memory state to the database

In the prototype, everything lives in `useState` inside `FinanceFlowApp`:

```js
const [transactions, setTransactions] = useState(buildSeed());
const [budgets] = useState(SEED_BUDGETS);
const [goals, setGoals] = useState(SEED_GOALS);
```

In the full-stack version, each of these becomes a Prisma table (`Transaction`, `Budget`, `Goal`) and the component
stops holding the whole list: it asks the API for data and keeps only what the interaction needs (filters, open form,
item being edited).

| In the prototype | In the full-stack version |
|---|---|
| `buildSeed()` | `prisma/seed.ts`, run with `npx prisma db seed` |
| `setTransactions(prev => ...)` | `POST/PATCH/DELETE /api/transactions` + data revalidation |
| Fixed `budgets` | `GET /api/budgets`, computed for the current month on the server |
| `goals` in local state | `GET/POST/PATCH/DELETE /api/goals` |

---

## 4. API routes

Create one route per resource in `app/api/`:

```
app/api/transactions/route.ts        # GET (list, with filters via query params) and POST
app/api/transactions/[id]/route.ts   # PATCH and DELETE
app/api/budgets/route.ts             # GET (with "spent" already computed)
app/api/goals/route.ts               # GET and POST
app/api/goals/[id]/route.ts          # PATCH and DELETE
```

Each handler:
1. Reads the user's session (Auth.js) and rejects requests without a valid session.
2. Validates the request body with the same Zod schema used by the form.
3. Calls a function from `services/`, never Prisma directly in the route.
4. Returns only that user's data (always filtering by `userId`).

Simplified example:

```ts
// app/api/transactions/route.ts
import { auth } from "@/lib/auth";
import { transactionSchema } from "@/lib/validation";
import { createTransaction, listTransactions } from "@/services/transactions";

export async function GET(req: Request) {
  const session = await auth();
  if (!session) return new Response("Unauthorized", { status: 401 });

  const { searchParams } = new URL(req.url);
  const data = await listTransactions(session.user.id, {
    category: searchParams.get("category") ?? undefined,
    type: searchParams.get("type") ?? undefined,
  });
  return Response.json(data);
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session) return new Response("Unauthorized", { status: 401 });

  const body = transactionSchema.parse(await req.json());
  const created = await createTransaction(session.user.id, body);
  return Response.json(created, { status: 201 });
}
```

---

## 5. Splitting the single file into components

`FinanceFlow.jsx` was written as a single file on purpose (prototype/artifact). When migrating, break it up like this:

```
components/
  ui/
    Card.tsx            # .ff-card
    Button.tsx          # .ff-btn, .ff-btn-primary, .ff-btn-ghost, .ff-btn-danger
    Input.tsx           # .ff-input
    Select.tsx          # .ff-select
    Switch.tsx          # Switch()
    Segmented.tsx        # Segmented()
    EmptyState.tsx       # EmptyState()
    ConfirmDialog.tsx    # ConfirmDialog()
    Toast.tsx
  layout/
    Sidebar.tsx          # SidebarContent()
    TopBar.tsx           # TopBar()
  transactions/
    TransactionModal.tsx
    TransactionsTable.tsx
    TransactionFilters.tsx
  budgets/
    BudgetCard.tsx
  goals/
    GoalCard.tsx
    GoalModal.tsx
  charts/
    IncomeExpenseChart.tsx   # the Dashboard AreaChart
    CategoryDonutChart.tsx
    NetWorthChart.tsx
    MonthlyComparisonChart.tsx
```

Each page in `app/(dashboard)/*/page.tsx` imports only the components it uses and fetches its own data (via a Server
Component or a fetch hook).

The CSS classes (`.ff-card`, `.ff-btn`, theme variables `--bg`, `--accent`, etc.) can move almost as they are into a
`globals.css` file or, to follow the suggested stack to the letter, be rewritten as Tailwind utility classes + tokens in
`tailwind.config.ts`, keeping the same palette.

---

## 6. Business logic: take it out of the components

Three blocks of the prototype are pure logic and should become testable functions in `lib/` instead of living inside
React components:

- `buildInsights(transactions, goals)` → `lib/insights.ts`
- `bucketTransactions(transactions, period)` → `lib/charts.ts`
- Budget `spent`/`pct` calculation → `lib/budgets.ts`

This makes it possible to:
- Write unit tests without rendering components.
- Run the insights on the server (e.g. a daily cron job) and store the result in `FinancialInsight` instead of
  recomputing on every dashboard load.

---

## 7. Forms with Zod + React Hook Form

The prototype's `TransactionModal` and `GoalModal` validate fields "by hand" (`validate()` functions). In the
migration this becomes a single schema, reused on the client and in the API:

```ts
// lib/validation.ts
import { z } from "zod";

export const transactionSchema = z.object({
  type: z.enum(["INCOME", "EXPENSE"]),
  description: z.string().min(2, "Please enter a description with at least 2 characters."),
  amount: z.coerce.number().positive("Please enter an amount greater than zero."),
  categoryId: z.string().min(1, "Please choose a category."),
  paymentMethodId: z.string().min(1),
  date: z.coerce.date(),
  note: z.string().optional(),
});
```

The form component switches to `useForm({ resolver: zodResolver(transactionSchema) })`, and the same friendly error
message shows up both on the client and when the API rejects a request.

---

## 8. Authentication and route protection

1. Configure `lib/auth.ts` with Auth.js and the `PrismaAdapter`.
2. Wrap the authenticated pages in `app/(dashboard)/layout.tsx`, which checks the session on the server and redirects
   to `/login` when there is no user.
3. In every `services/` function, always receive and filter by `userId`: never trust an ID coming from the client
   without checking it against the session.

---

## 9. Suggested migration order

1. Auth (login/sign-up working, even without the other pages).
2. `Transaction` model + `/transactions` page (the most complete CRUD, it tests the whole foundation).
3. Dashboard, reusing the same transaction data.
4. `/budgets` and `/goals`.
5. `/analytics` (depends on existing data, mostly read-only).
6. Final polish: persisted insights, dark mode with the preference saved in `User.theme`, tests.

Following this order, the application becomes usable end to end well before every page is done. That matters for a
portfolio, where one complete flow (even a smaller one) is worth more than several unfinished pages.
