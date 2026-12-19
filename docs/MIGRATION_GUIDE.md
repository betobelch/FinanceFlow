# Guia de Migração — do protótipo React para Next.js + Prisma + PostgreSQL

🇧🇷 Português · [🇺🇸 English](MIGRATION_GUIDE.en.md)

Este documento explica como transformar o componente único `src/FinanceFlow.jsx` (estado em memória, dados de demonstração) na aplicação full-stack descrita no briefing original, usando `prisma/schema.prisma` e a arquitetura descrita no `README.md` como referência.

A ideia central da migração é sempre a mesma: **extrair** cada pedaço de UI do arquivo único para seu próprio componente, **trocar** o estado local por dados vindos de uma API, e **mover** toda a lógica de negócio (cálculos, validações, regras) para fora dos componentes.

---

## 1. Visão geral do processo

1. Configurar o projeto Next.js e o Prisma.
2. Rodar a migration inicial e o seed a partir de `schema.prisma`.
3. Implementar autenticação (Auth.js) e proteger as rotas.
4. Criar as API Routes (uma por recurso: transações, orçamentos, metas).
5. Separar os componentes do protótipo em arquivos próprios.
6. Trocar `useState` por chamadas reais de dados (fetch / Server Components).
7. Mover os cálculos (insights, projeções, agregações) para `lib/` e `services/`.
8. Ligar formulários ao Zod + React Hook Form.

Vale migrar **por página**, começando pelo Dashboard — é a tela que exercita mais peças (cards, gráficos, insights) e serve de modelo para as demais.

---

## 2. Configuração inicial

```bash
npx create-next-app@latest financeflow --typescript --tailwind --app
cd financeflow
npm install prisma @prisma/client next-auth @auth/prisma-adapter
npm install zustand zod react-hook-form recharts lucide-react
npx prisma init
```

Copie `prisma/schema.prisma` deste repositório para o projeto novo, defina `DATABASE_URL` no `.env` e rode:

```bash
npx prisma migrate dev --name init
```

---

## 3. Mapeando o estado em memória para o banco

No protótipo, tudo vive em `useState` dentro de `FinanceFlowApp`:

```js
const [transactions, setTransactions] = useState(buildSeed());
const [budgets] = useState(SEED_BUDGETS);
const [goals, setGoals] = useState(SEED_GOALS);
```

Na versão full-stack, cada um desses vira uma tabela do Prisma (`Transaction`, `Budget`, `Goal`) e o componente para de guardar a lista inteira — ele passa a pedir os dados à API e a guardar só o necessário para a interação (filtros, formulário aberto, item em edição).

| No protótipo | Na versão full-stack |
|---|---|
| `buildSeed()` | `prisma/seed.ts`, rodado via `npx prisma db seed` |
| `setTransactions(prev => ...)` | `POST/PATCH/DELETE /api/transactions` + revalidação dos dados |
| `budgets` fixo | `GET /api/budgets`, calculado com o mês atual no servidor |
| `goals` em estado local | `GET/POST/PATCH/DELETE /api/goals` |

---

## 4. API Routes

Crie uma rota por recurso em `app/api/`:

```
app/api/transactions/route.ts        # GET (lista, com filtros via query params) e POST
app/api/transactions/[id]/route.ts   # PATCH e DELETE
app/api/budgets/route.ts             # GET (já com "spent" calculado) 
app/api/goals/route.ts               # GET e POST
app/api/goals/[id]/route.ts          # PATCH e DELETE
```

Cada handler:
1. Lê a sessão do usuário (Auth.js) e rejeita a requisição sem sessão válida.
2. Valida o corpo da requisição com o mesmo schema Zod usado no formulário.
3. Chama uma função de `services/` — nunca o Prisma diretamente na rota.
4. Retorna apenas os dados daquele usuário (filtrando sempre por `userId`).

Exemplo simplificado:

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

## 5. Separando os componentes do arquivo único

`FinanceFlow.jsx` foi escrito como um único arquivo de propósito (protótipo/artefato). Ao migrar, quebre-o assim:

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
    IncomeExpenseChart.tsx   # AreaChart do Dashboard
    CategoryDonutChart.tsx
    NetWorthChart.tsx
    MonthlyComparisonChart.tsx
```

Cada página em `app/(dashboard)/*/page.tsx` importa só os componentes que usa e busca seus próprios dados (via Server Component ou hook de fetch).

As classes CSS (`.ff-card`, `.ff-btn`, variáveis de tema `--bg`, `--accent` etc.) podem ir quase como estão para um arquivo `globals.css` — ou, se preferir seguir a stack sugerida à risca, reescritas como classes utilitárias do Tailwind + tokens do `tailwind.config.ts`, mantendo a mesma paleta.

---

## 6. Lógica de negócio: tirar dos componentes

Três blocos do protótipo são lógica pura e devem virar funções testáveis em `lib/`, não ficar dentro de componentes React:

- `buildInsights(transactions, goals)` → `lib/insights.ts`
- `bucketTransactions(transactions, period)` → `lib/charts.ts`
- Cálculo de `spent`/`pct` dos orçamentos → `lib/budgets.ts`

Isso permite:
- Escrever testes unitários sem precisar renderizar componentes.
- Rodar os insights no servidor (ex.: um cron job diário) e salvar o resultado em `FinancialInsight`, em vez de recalcular a cada carregamento do dashboard.

---

## 7. Formulários com Zod + React Hook Form

O `TransactionModal` e o `GoalModal` do protótipo validam campos "na mão" (funções `validate()`). Na migração, isso vira um schema único, reaproveitado no cliente e na API:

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

O componente do formulário passa a usar `useForm({ resolver: zodResolver(transactionSchema) })`, e a mesma mensagem de erro amigável aparece tanto no cliente quanto se a API rejeitar a requisição.

---

## 8. Autenticação e proteção de rotas

1. Configure `lib/auth.ts` com Auth.js e o `PrismaAdapter`.
2. Envolva as páginas autenticadas em `app/(dashboard)/layout.tsx`, que verifica a sessão no servidor e redireciona para `/login` se não houver usuário.
3. Em toda função de `services/`, sempre receba e filtre por `userId` — nunca confie em um ID vindo do cliente sem checar contra a sessão.

---

## 9. Ordem sugerida de migração

1. Auth (login/registro funcionando, mesmo sem as outras páginas).
2. Modelo `Transaction` + página `/transactions` (é o CRUD mais completo e testa toda a base).
3. Dashboard, reaproveitando os mesmos dados de transações.
4. `/budgets` e `/goals`.
5. `/analytics` (depende dos dados já existentes, é majoritariamente leitura).
6. Polish final: insights persistidos, dark mode com preferência salva no `User.theme`, testes.

Seguindo essa ordem, a aplicação fica utilizável de ponta a ponta bem antes de todas as páginas estarem prontas — importante para portfólio, onde vale mais ter um fluxo completo (mesmo que menor) do que várias páginas incompletas.
