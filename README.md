<div align="center">

# FinanceFlow · Painel de finanças pessoais

**Protótipo navegável de um SaaS de finanças pessoais: saldo, receitas e despesas, orçamentos, metas e análises, com insights calculados a partir das próprias transações.**

[![Demo ao vivo](https://img.shields.io/badge/demo-ao%20vivo-12936B?style=flat-square)](https://betobelch.github.io/FinanceFlow/)
![React](https://img.shields.io/badge/React-19-149ECA?style=flat-square&logo=react&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=flat-square&logo=vite&logoColor=white)
![Recharts](https://img.shields.io/badge/Recharts-22B5BF?style=flat-square)
[![Licença MIT](https://img.shields.io/badge/licen%C3%A7a-MIT-blue?style=flat-square)](LICENSE)

🇧🇷 Português · [🇺🇸 English](README.en.md)

**[Abrir a demo](https://betobelch.github.io/FinanceFlow/)** · dados de demonstração, nada é salvo

</div>

![Dashboard do FinanceFlow: cartões de saldo, receitas, despesas e taxa de poupança, gráfico de receitas e despesas, gastos por categoria, transações recentes e insights](docs/dashboard.png)

> Projeto de portfólio com dados fictícios, gerados a cada carregamento. A interface está em inglês e os valores em reais (R$).

## O problema

Quem tenta organizar o próprio dinheiro costuma cair em dois extremos: planilhas que dão trabalho e não mostram nada
de relance, ou aplicativos que despejam números sem dizer o que eles significam. Faltam três coisas juntas: uma visão
clara do mês, limites por categoria que avisem antes de estourar e uma leitura automática dos dados ("seus gastos com
comida subiram 132%"), sem precisar montar gráficos à mão.

## A solução

Um painel completo de finanças pessoais, pensado como produto e não como tela solta:

- **Dashboard:** saldo, receitas, despesas e taxa de poupança com comparação ao período anterior; gráfico de receitas e despesas (7D / 30D / 6M / 1A); gastos por categoria em rosca; transações recentes.
- **Insights automáticos**, calculados a partir das transações reais da sessão, não texto fixo.
- **Transações:** criar, editar e excluir (com confirmação), busca, filtros por tipo, categoria, forma de pagamento e período, ordenação e paginação.
- **Orçamentos** mensais por categoria, com barra de progresso e alertas de "perto do limite" e "estourado".
- **Metas** com valor-alvo, prazo e progresso.
- **Análises:** evolução do patrimônio, comparação mensal, maiores despesas, gasto médio e projeção simples de 6 meses.
- **Detalhes de produto:** tema claro, escuro ou do sistema; toasts, diálogos de confirmação, estados de carregamento e estados vazios com próxima ação; layout responsivo com menu lateral que vira gaveta no celular.

| | | |
|---|---|---|
| ![Tela de transações com busca, filtros e tabela paginada](docs/transactions.png) | ![Tela de análises com evolução do patrimônio e comparação mensal](docs/analytics.png) | ![Dashboard no celular](docs/mobile.png) |

## Tecnologias

| Camada | Hoje (protótipo) |
|---|---|
| Interface | React 19 com hooks; dados derivados com `useMemo` |
| Gráficos | Recharts |
| Ícones | Lucide |
| Design system | Próprio, com variáveis CSS (sem biblioteca de UI), para controle total da identidade visual |
| Build | Vite |
| Hospedagem da demo | GitHub Pages |

**Arquitetura-alvo para produção**, já desenhada: Next.js (App Router) + TypeScript, Tailwind + shadcn/ui, Zustand,
React Hook Form + Zod, PostgreSQL com Prisma e Auth.js. O modelo de dados está em
[`prisma/schema.prisma`](prisma/schema.prisma) e o passo a passo da migração em
[`docs/MIGRATION_GUIDE.md`](docs/MIGRATION_GUIDE.md).

## Resultado

- **Demo no ar** em [betobelch.github.io/FinanceFlow](https://betobelch.github.io/FinanceFlow/), sem cadastro: todas as telas funcionam com 47 transações, 5 orçamentos e metas de exemplo.
- **Fluxos completos de verdade:** CRUD de transações e metas, filtros combinados, alertas de orçamento e insights recalculados a cada mudança.
- **Pronto para crescer:** o modelo de dados (Prisma) e o guia de migração para Next.js já mapeiam cada parte do protótipo para rotas de API, serviços e componentes.
- **Sem erros no console** ao navegar por Dashboard, Transações, Orçamentos e Análises.

## Como rodar

Precisa do [Node.js](https://nodejs.org) 20 ou mais novo.

```bash
npm install
npm run dev       # ambiente de desenvolvimento em http://localhost:5173
npm run build     # gera a versão de produção em dist/
npm run preview   # serve a versão de produção localmente
```

## Arquitetura-alvo

```
app/                 rotas (Next.js App Router), uma pasta por página
  (auth)/login, (auth)/register
  dashboard/, transactions/, budgets/, goals/, analytics/, settings/
  api/               route handlers por recurso
components/          componentes reutilizáveis (ui/, charts/, transactions/, budgets/, goals/)
lib/                 formatação, autenticação, cliente do banco
services/            camada de dados: o único código que fala com o Prisma
store/               stores do Zustand (estado só de interface)
prisma/              schema.prisma e seed
```

**Princípios:** componentes nunca chamam o Prisma direto (tudo passa por `services/`); a lógica de negócio (insights,
alertas de orçamento, projeções) fica em funções puras e testáveis; cada página busca só os dados de que precisa.

## Próximos passos

- Implementar a versão full-stack seguindo o [guia de migração](docs/MIGRATION_GUIDE.md).
- Transações recorrentes, várias moedas e saldo por conta.
- Importação e exportação de CSV/OFX.
- Orçamentos compartilhados (família).
- Notificações de orçamento e metas.
- Testes automatizados (unitários para insights e orçamentos, ponta a ponta para os fluxos principais) e auditoria de acessibilidade.

## Estrutura

```
index.html                 página de entrada (Vite)
src/main.jsx               monta o app
src/FinanceFlow.jsx        o protótipo completo (componentes, estilos e dados de exemplo)
prisma/schema.prisma       modelo de dados da versão full-stack
docs/MIGRATION_GUIDE.md    guia de migração para Next.js + Prisma (em inglês: MIGRATION_GUIDE.en.md)
docs/*.png                 capturas de tela
```

## Licença

[MIT](LICENSE).

---

<div align="center">

Feito por **Roberto Belchior** · [Bit & Traço](https://any.bittracos.workers.dev)

</div>
