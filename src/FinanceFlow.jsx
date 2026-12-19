import React, { useState, useMemo, useEffect, useRef } from "react";
import {
  LineChart, Line, AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from "recharts";
import {
  Home, Utensils, Car, Film, ShoppingBag, HeartPulse, GraduationCap,
  MoreHorizontal, Wallet, TrendingUp, TrendingDown, ArrowUpRight, ArrowDownRight,
  Plus, Search, Bell, LayoutDashboard, Receipt, PiggyBank, Target, BarChart3,
  Settings as SettingsIcon, Sun, Moon, Monitor, X, Pencil, Trash2, ChevronLeft,
  ChevronRight, Menu, CreditCard, Landmark, QrCode, Banknote, Check, AlertTriangle,
  Sparkles, ArrowUpDown, ChevronDown, Briefcase, LineChart as LineChartIcon,
} from "lucide-react";

/* ----------------------------- constants ----------------------------- */

const EXPENSE_CATEGORIES = [
  { name: "Housing", color: "#7C6CF2", Icon: Home },
  { name: "Food", color: "#F5A623", Icon: Utensils },
  { name: "Transportation", color: "#2FA5D6", Icon: Car },
  { name: "Entertainment", color: "#F2668B", Icon: Film },
  { name: "Shopping", color: "#35C9A5", Icon: ShoppingBag },
  { name: "Health", color: "#EF6C57", Icon: HeartPulse },
  { name: "Education", color: "#A66CFF", Icon: GraduationCap },
  { name: "Other", color: "#8B92A3", Icon: MoreHorizontal },
];

const INCOME_CATEGORIES = [
  { name: "Salary", color: "#1FAE86", Icon: Briefcase },
  { name: "Freelance", color: "#2FA5D6", Icon: Wallet },
  { name: "Investments", color: "#A66CFF", Icon: LineChartIcon },
  { name: "Other Income", color: "#8B92A3", Icon: MoreHorizontal },
];

const ALL_CATEGORIES = [...INCOME_CATEGORIES, ...EXPENSE_CATEGORIES];

const PAYMENT_METHODS = [
  { name: "Credit Card", Icon: CreditCard },
  { name: "Debit Card", Icon: CreditCard },
  { name: "Bank Transfer", Icon: Landmark },
  { name: "Pix", Icon: QrCode },
  { name: "Cash", Icon: Banknote },
];

const STARTING_BALANCE = 3200;

function catMeta(name) {
  return ALL_CATEGORIES.find((c) => c.name === name) || EXPENSE_CATEGORIES[7];
}
function methodMeta(name) {
  return PAYMENT_METHODS.find((m) => m.name === name) || PAYMENT_METHODS[0];
}

function daysAgoDate(n) {
  const d = new Date();
  d.setDate(d.getDate() - n);
  d.setHours(9, 0, 0, 0);
  return d;
}

const fmtBRL = (v) =>
  new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(
    Number.isFinite(v) ? v : 0
  );

// Compact labels for chart axes (e.g. 4500 -> "4,5k"), so long values are not clipped.
const fmtAxis = (v) =>
  Math.abs(v) >= 1000
    ? `${(v / 1000).toLocaleString("pt-BR", { maximumFractionDigits: 1 })}k`
    : String(v);

const fmtDateShort = (d) =>
  new Intl.DateTimeFormat("en-US", { day: "2-digit", month: "short" }).format(d);

const fmtDateFull = (d) =>
  new Intl.DateTimeFormat("en-US", { day: "2-digit", month: "short", year: "numeric" }).format(d);

const monthKey = (d) => `${d.getFullYear()}-${d.getMonth()}`;
const sameMonth = (d, ref) => monthKey(d) === monthKey(ref);

function prevMonthDate(ref) {
  const d = new Date(ref);
  d.setMonth(d.getMonth() - 1);
  return d;
}

/* ------------------------------- seed data ------------------------------ */

const SEED_RAW = [
  // Income
  { type: "income", description: "Salary", category: "Salary", amount: 4100, days: 3, method: "Bank Transfer" },
  { type: "income", description: "Salary", category: "Salary", amount: 4100, days: 33, method: "Bank Transfer" },
  { type: "income", description: "Salary", category: "Salary", amount: 4100, days: 63, method: "Bank Transfer" },
  { type: "income", description: "Salary", category: "Salary", amount: 4100, days: 93, method: "Bank Transfer" },
  { type: "income", description: "Salary", category: "Salary", amount: 4100, days: 123, method: "Bank Transfer" },
  { type: "income", description: "Salary", category: "Salary", amount: 4100, days: 153, method: "Bank Transfer" },
  { type: "income", description: "Freelance Project — Landing Page", category: "Freelance", amount: 850, days: 18, method: "Pix" },
  { type: "income", description: "Freelance Project — Dashboard UI", category: "Freelance", amount: 620, days: 80, method: "Pix" },
  { type: "income", description: "Dividend Payout", category: "Investments", amount: 145, days: 40, method: "Bank Transfer" },
  // Housing
  { type: "expense", description: "Rent", category: "Housing", amount: 1450, days: 2, method: "Bank Transfer" },
  { type: "expense", description: "Electricity Bill", category: "Housing", amount: 210, days: 5, method: "Pix" },
  { type: "expense", description: "Internet Bill", category: "Housing", amount: 120, days: 6, method: "Credit Card" },
  { type: "expense", description: "Rent", category: "Housing", amount: 1450, days: 32, method: "Bank Transfer" },
  { type: "expense", description: "Condo Fee", category: "Housing", amount: 380, days: 34, method: "Bank Transfer" },
  { type: "expense", description: "Water Bill", category: "Housing", amount: 95, days: 45, method: "Pix" },
  { type: "expense", description: "Rent", category: "Housing", amount: 1450, days: 62, method: "Bank Transfer" },
  // Food
  { type: "expense", description: "Supermarket", category: "Food", amount: 320, days: 1, method: "Debit Card" },
  { type: "expense", description: "iFood Delivery", category: "Food", amount: 58, days: 2, method: "Credit Card" },
  { type: "expense", description: "Coffee Shop", category: "Food", amount: 24, days: 4, method: "Cash" },
  { type: "expense", description: "Restaurant", category: "Food", amount: 145, days: 8, method: "Credit Card" },
  { type: "expense", description: "Supermarket", category: "Food", amount: 290, days: 15, method: "Debit Card" },
  { type: "expense", description: "Bakery", category: "Food", amount: 32, days: 17, method: "Cash" },
  { type: "expense", description: "iFood Delivery", category: "Food", amount: 64, days: 22, method: "Credit Card" },
  { type: "expense", description: "Supermarket", category: "Food", amount: 310, days: 44, method: "Debit Card" },
  { type: "expense", description: "Restaurant", category: "Food", amount: 180, days: 70, method: "Credit Card" },
  // Transportation
  { type: "expense", description: "Uber", category: "Transportation", amount: 38, days: 1, method: "Credit Card" },
  { type: "expense", description: "Gas Station", category: "Transportation", amount: 220, days: 9, method: "Debit Card" },
  { type: "expense", description: "Parking", category: "Transportation", amount: 25, days: 10, method: "Cash" },
  { type: "expense", description: "Uber", category: "Transportation", amount: 42, days: 14, method: "Credit Card" },
  { type: "expense", description: "Metro Card Recharge", category: "Transportation", amount: 60, days: 20, method: "Pix" },
  { type: "expense", description: "Gas Station", category: "Transportation", amount: 240, days: 40, method: "Debit Card" },
  { type: "expense", description: "Uber", category: "Transportation", amount: 35, days: 55, method: "Credit Card" },
  // Entertainment
  { type: "expense", description: "Netflix", category: "Entertainment", amount: 39.9, days: 0, method: "Credit Card" },
  { type: "expense", description: "Spotify", category: "Entertainment", amount: 21.9, days: 3, method: "Credit Card" },
  { type: "expense", description: "Cinema", category: "Entertainment", amount: 68, days: 12, method: "Debit Card" },
  { type: "expense", description: "Concert Tickets", category: "Entertainment", amount: 240, days: 25, method: "Pix" },
  { type: "expense", description: "Netflix", category: "Entertainment", amount: 39.9, days: 30, method: "Credit Card" },
  // Shopping
  { type: "expense", description: "Amazon Order", category: "Shopping", amount: 189, days: 7, method: "Credit Card" },
  { type: "expense", description: "Clothing Store", category: "Shopping", amount: 260, days: 19, method: "Credit Card" },
  { type: "expense", description: "Electronics Store", category: "Shopping", amount: 450, days: 48, method: "Credit Card" },
  // Health
  { type: "expense", description: "Pharmacy", category: "Health", amount: 76, days: 6, method: "Debit Card" },
  { type: "expense", description: "Gym Membership", category: "Health", amount: 120, days: 11, method: "Bank Transfer" },
  { type: "expense", description: "Dentist Appointment", category: "Health", amount: 300, days: 65, method: "Pix" },
  // Education
  { type: "expense", description: "Online Course", category: "Education", amount: 89, days: 21, method: "Credit Card" },
  { type: "expense", description: "Books", category: "Education", amount: 65, days: 50, method: "Pix" },
  // Other
  { type: "expense", description: "Bank Fee", category: "Other", amount: 18, days: 13, method: "Bank Transfer" },
  { type: "expense", description: "Birthday Gift", category: "Other", amount: 90, days: 27, method: "Pix" },
];

function buildSeed() {
  return SEED_RAW.map((t, i) => ({
    id: `seed-${i}`,
    type: t.type,
    description: t.description,
    category: t.category,
    amount: t.amount,
    date: daysAgoDate(t.days),
    method: t.method,
    note: "",
  })).sort((a, b) => b.date - a.date);
}

const SEED_BUDGETS = [
  { category: "Housing", limit: 1600 },
  { category: "Food", limit: 1000 },
  { category: "Transportation", limit: 500 },
  { category: "Entertainment", limit: 150 },
  { category: "Shopping", limit: 400 },
];

const SEED_GOALS = [
  {
    id: "goal-1",
    name: "Emergency Fund",
    description: "Three months of essential expenses set aside for the unexpected.",
    target: 10000,
    current: 6500,
    deadline: (() => { const d = new Date(); d.setMonth(d.getMonth() + 4); return d; })(),
  },
  {
    id: "goal-2",
    name: "New Laptop",
    description: "Upgrading to a machine that can handle heavier design and dev work.",
    target: 7000,
    current: 4200,
    deadline: (() => { const d = new Date(); d.setMonth(d.getMonth() + 2); return d; })(),
  },
];

/* --------------------------------- styles -------------------------------- */

const STYLES = `
@import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;600;700&family=Inter:wght@400;500;600;700&display=swap');

.ff-root {
  font-family: 'Inter', sans-serif;
  min-height: 100vh;
  background: var(--bg);
  color: var(--text);
  transition: background .2s ease, color .2s ease;
}
.ff-root.light {
  --bg: #F5F7FA;
  --surface: #FFFFFF;
  --surface-2: #EEF1F5;
  --border: #E3E7EE;
  --text: #12151C;
  --text-muted: #626B7B;
  --accent: #0E8F72;
  --accent-soft: #E3F5EF;
  --income: #128A6B;
  --expense: #C4433A;
  --expense-soft: #FBEAE8;
  --warning: #B8791A;
  --warning-soft: #FBF0DC;
  --shadow: 0 1px 2px rgba(20,24,33,.04), 0 8px 24px rgba(20,24,33,.05);
}
.ff-root.dark {
  --bg: #0A0C11;
  --surface: #11141B;
  --surface-2: #171B24;
  --border: #242934;
  --text: #EDEFF4;
  --text-muted: #8B92A3;
  --accent: #2DD4A8;
  --accent-soft: #103029;
  --income: #2DD4A8;
  --expense: #F1786A;
  --expense-soft: #2B1616;
  --warning: #E3A548;
  --warning-soft: #2B2213;
  --shadow: 0 1px 2px rgba(0,0,0,.3), 0 12px 28px rgba(0,0,0,.35);
}
.ff-heading { font-family: 'Space Grotesk', sans-serif; letter-spacing: -0.01em; }
.ff-num { font-family: 'Space Grotesk', sans-serif; letter-spacing: -0.01em; font-variant-numeric: tabular-nums; }

.ff-scrollbar::-webkit-scrollbar { width: 6px; height: 6px; }
.ff-scrollbar::-webkit-scrollbar-thumb { background: var(--border); border-radius: 6px; }

.ff-sidebar {
  background: var(--surface);
  border-right: 1px solid var(--border);
}
.ff-nav-item {
  display: flex; align-items: center; gap: 0.65rem;
  padding: 0.55rem 0.75rem; border-radius: 10px;
  color: var(--text-muted); font-size: 0.875rem; font-weight: 500;
  cursor: pointer; transition: background .15s ease, color .15s ease;
}
.ff-nav-item:hover { background: var(--surface-2); color: var(--text); }
.ff-nav-item.active { background: var(--accent-soft); color: var(--accent); }

.ff-card {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 16px;
  box-shadow: var(--shadow);
}
.ff-surface-2 { background: var(--surface-2); }
.ff-border { border: 1px solid var(--border); }
.ff-border-t { border-top: 1px solid var(--border); }
.ff-border-b { border-bottom: 1px solid var(--border); }
.ff-muted { color: var(--text-muted); }
.ff-text { color: var(--text); }

.ff-btn {
  display: inline-flex; align-items: center; justify-content: center; gap: 0.4rem;
  font-weight: 600; font-size: 0.85rem; border-radius: 10px; padding: 0.55rem 1rem;
  cursor: pointer; transition: filter .15s ease, transform .05s ease; border: none;
}
.ff-btn:active { transform: scale(0.98); }
.ff-btn-primary { background: var(--accent); color: #06231C; }
.ff-root.dark .ff-btn-primary { color: #06231C; }
.ff-btn-primary:hover { filter: brightness(1.06); }
.ff-btn-ghost { background: var(--surface-2); color: var(--text); }
.ff-btn-ghost:hover { filter: brightness(0.97); }
.ff-root.dark .ff-btn-ghost:hover { filter: brightness(1.15); }
.ff-btn-danger { background: var(--expense-soft); color: var(--expense); }

.ff-input, .ff-select {
  width: 100%; box-sizing: border-box; background: var(--surface-2); border: 1px solid var(--border);
  border-radius: 10px; padding: 0.55rem 0.75rem; font-size: 0.875rem; color: var(--text);
  outline: none; transition: border-color .15s ease;
}
.ff-input:focus, .ff-select:focus { border-color: var(--accent); }
.ff-input::placeholder { color: var(--text-muted); }
.ff-label { font-size: 0.78rem; font-weight: 600; color: var(--text-muted); margin-bottom: 0.3rem; display: block; }
.ff-error { color: var(--expense); font-size: 0.75rem; margin-top: 0.3rem; }

.ff-badge {
  display: inline-flex; align-items: center; gap: 0.3rem;
  font-size: 0.72rem; font-weight: 600; padding: 0.2rem 0.55rem; border-radius: 999px;
}
.ff-pill {
  display: inline-flex; align-items: center; gap: 0.35rem;
  padding: 0.35rem 0.7rem; border-radius: 999px; font-size: 0.8rem; font-weight: 500;
  border: 1px solid var(--border); background: var(--surface); color: var(--text-muted);
  cursor: pointer; transition: all .15s ease;
}
.ff-pill.active { background: var(--accent-soft); color: var(--accent); border-color: transparent; }

.ff-progress-track { width: 100%; height: 8px; border-radius: 999px; background: var(--surface-2); overflow: hidden; }
.ff-progress-fill { height: 100%; border-radius: 999px; transition: width .4s ease; }

.ff-icon-wrap {
  display: flex; align-items: center; justify-content: center;
  width: 38px; height: 38px; border-radius: 10px; flex-shrink: 0;
}

.ff-table-row { transition: background .15s ease; }
.ff-table-row:hover { background: var(--surface-2); }

.ff-modal-overlay {
  position: fixed; inset: 0; background: rgba(8,10,14,0.55);
  display: flex; align-items: center; justify-content: center; z-index: 50;
  padding: 1rem; backdrop-filter: blur(2px);
}
.ff-skeleton {
  background: linear-gradient(90deg, var(--surface-2) 25%, var(--border) 37%, var(--surface-2) 63%);
  background-size: 400% 100%; animation: ff-shimmer 1.4s ease infinite; border-radius: 10px;
}
@keyframes ff-shimmer { 0% { background-position: 100% 50%; } 100% { background-position: 0 50%; } }

.ff-toast {
  background: var(--surface); border: 1px solid var(--border); box-shadow: var(--shadow);
  border-radius: 12px; padding: 0.7rem 1rem; display: flex; align-items: center; gap: 0.6rem;
  font-size: 0.85rem; font-weight: 500; min-width: 220px;
}

.ff-switch { width: 40px; height: 22px; border-radius: 999px; background: var(--surface-2); border: 1px solid var(--border); position: relative; cursor: pointer; flex-shrink: 0; transition: background .15s ease; }
.ff-switch.on { background: var(--accent); border-color: transparent; }
.ff-switch-dot { position: absolute; top: 2px; left: 2px; width: 16px; height: 16px; border-radius: 50%; background: var(--surface); transition: left .15s ease; }
.ff-switch.on .ff-switch-dot { left: 20px; background: #06231C; }

.ff-fade-in { animation: ff-fade .25s ease; }
@keyframes ff-fade { from { opacity: 0; transform: translateY(4px); } to { opacity: 1; transform: translateY(0); } }

@media (max-width: 860px) {
  .ff-sidebar-desktop { display: none !important; }
}
@media (min-width: 861px) {
  .ff-sidebar-mobile-overlay { display: none !important; }
}
`;

/* ------------------------------ small pieces ----------------------------- */

function Segmented({ value, onChange, options }) {
  return (
    <div className="ff-surface-2 ff-border" style={{ display: "inline-flex", borderRadius: 10, padding: 3, gap: 2 }}>
      {options.map((opt) => (
        <button
          key={opt.value}
          onClick={() => onChange(opt.value)}
          className="ff-num"
          style={{
            border: "none", cursor: "pointer", borderRadius: 8, padding: "0.4rem 0.75rem",
            fontSize: "0.78rem", fontWeight: 600,
            background: value === opt.value ? "var(--surface)" : "transparent",
            color: value === opt.value ? "var(--text)" : "var(--text-muted)",
            boxShadow: value === opt.value ? "var(--shadow)" : "none",
          }}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}

function Switch({ on, onToggle }) {
  return (
    <div className={`ff-switch ${on ? "on" : ""}`} onClick={onToggle} role="switch" aria-checked={on}>
      <div className="ff-switch-dot" />
    </div>
  );
}

function StatCard({ label, value, delta, deltaGood, Icon, iconColor, description }) {
  return (
    <div className="ff-card ff-fade-in" style={{ padding: "1.25rem" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div>
          <div className="ff-muted" style={{ fontSize: "0.8rem", fontWeight: 500 }}>{label}</div>
          <div className="ff-num ff-text" style={{ fontSize: "1.6rem", fontWeight: 700, marginTop: 4 }}>{value}</div>
        </div>
        <div className="ff-icon-wrap" style={{ background: `${iconColor}1A` }}>
          <Icon size={18} color={iconColor} />
        </div>
      </div>
      {delta !== undefined && (
        <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 12 }}>
          <span
            className="ff-badge"
            style={{
              background: deltaGood ? "var(--accent-soft)" : "var(--expense-soft)",
              color: deltaGood ? "var(--income)" : "var(--expense)",
            }}
          >
            {deltaGood ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
            {Math.abs(delta).toFixed(1)}%
          </span>
          <span className="ff-muted" style={{ fontSize: "0.75rem" }}>{description}</span>
        </div>
      )}
      {delta === undefined && description && (
        <div className="ff-muted" style={{ fontSize: "0.75rem", marginTop: 12 }}>{description}</div>
      )}
    </div>
  );
}

function EmptyState({ icon: Icon, title, subtitle, action }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "3.5rem 1rem", textAlign: "center" }}>
      <div className="ff-icon-wrap ff-surface-2" style={{ width: 52, height: 52, borderRadius: 14, marginBottom: 14 }}>
        <Icon size={22} className="ff-muted" />
      </div>
      <div className="ff-text" style={{ fontWeight: 600, fontSize: "0.95rem" }}>{title}</div>
      {subtitle && <div className="ff-muted" style={{ fontSize: "0.82rem", marginTop: 4, maxWidth: 320 }}>{subtitle}</div>}
      {action}
    </div>
  );
}

function ConfirmDialog({ title, message, onCancel, onConfirm }) {
  return (
    <div className="ff-modal-overlay" onClick={onCancel}>
      <div className="ff-card ff-fade-in" style={{ padding: "1.5rem", maxWidth: 360, width: "100%" }} onClick={(e) => e.stopPropagation()}>
        <div style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
          <div className="ff-icon-wrap" style={{ background: "var(--expense-soft)" }}>
            <AlertTriangle size={18} color="var(--expense)" />
          </div>
          <div>
            <div className="ff-text" style={{ fontWeight: 700 }}>{title}</div>
            <div className="ff-muted" style={{ fontSize: "0.85rem", marginTop: 4 }}>{message}</div>
          </div>
        </div>
        <div style={{ display: "flex", justifyContent: "flex-end", gap: 8, marginTop: 20 }}>
          <button className="ff-btn ff-btn-ghost" onClick={onCancel}>Cancel</button>
          <button className="ff-btn ff-btn-danger" onClick={onConfirm}>Delete</button>
        </div>
      </div>
    </div>
  );
}

/* --------------------------------- sidebar -------------------------------- */

const NAV_ITEMS = [
  { key: "dashboard", label: "Dashboard", Icon: LayoutDashboard },
  { key: "transactions", label: "Transactions", Icon: Receipt },
  { key: "budgets", label: "Budgets", Icon: PiggyBank },
  { key: "goals", label: "Goals", Icon: Target },
  { key: "analytics", label: "Analytics", Icon: BarChart3 },
  { key: "settings", label: "Settings", Icon: SettingsIcon },
];

function SidebarContent({ page, setPage, closeMobile }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%", padding: "1.25rem 0.9rem" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "0 0.4rem", marginBottom: "1.75rem" }}>
        <div className="ff-icon-wrap" style={{ background: "var(--accent-soft)" }}>
          <Wallet size={18} color="var(--accent)" />
        </div>
        <div>
          <div className="ff-heading ff-text" style={{ fontWeight: 700, fontSize: "1.05rem", lineHeight: 1 }}>FinanceFlow</div>
          <div className="ff-muted" style={{ fontSize: "0.68rem" }}>Take control of your money.</div>
        </div>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
        {NAV_ITEMS.map((item) => (
          <div
            key={item.key}
            className={`ff-nav-item ${page === item.key ? "active" : ""}`}
            onClick={() => { setPage(item.key); closeMobile && closeMobile(); }}
          >
            <item.Icon size={17} />
            {item.label}
          </div>
        ))}
      </div>
      <div style={{ marginTop: "auto" }}>
        <div className="ff-surface-2" style={{ borderRadius: 12, padding: "0.9rem" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <Sparkles size={14} color="var(--accent)" />
            <span className="ff-text" style={{ fontSize: "0.78rem", fontWeight: 700 }}>About this project</span>
          </div>
          <p className="ff-muted" style={{ fontSize: "0.72rem", marginTop: 6, lineHeight: 1.5 }}>
            A portfolio build showcasing React patterns, state management, data visualization and product-level UX decisions.
          </p>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------- top bar --------------------------------- */

function TopBar({ title, subtitle, onOpenMenu, onAdd, notifications, theme, setTheme }) {
  const [showNotif, setShowNotif] = useState(false);
  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, marginBottom: "1.5rem", flexWrap: "wrap" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <button
          className="ff-btn ff-btn-ghost ff-sidebar-desktop-hide"
          style={{ padding: "0.5rem", display: "none" }}
          onClick={onOpenMenu}
        >
          <Menu size={18} />
        </button>
        <div className="ff-btn ff-btn-ghost" style={{ padding: "0.5rem", cursor: "pointer" }} onClick={onOpenMenu} data-mobile-menu>
          <Menu size={18} />
        </div>
        <div>
          <div className="ff-heading ff-text" style={{ fontSize: "1.35rem", fontWeight: 700 }}>{title}</div>
          {subtitle && <div className="ff-muted" style={{ fontSize: "0.85rem", marginTop: 2 }}>{subtitle}</div>}
        </div>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        {onAdd && (
          <button className="ff-btn ff-btn-primary" onClick={onAdd}>
            <Plus size={16} /> Add transaction
          </button>
        )}
        <div style={{ position: "relative" }}>
          <button className="ff-btn ff-btn-ghost" style={{ padding: "0.55rem", position: "relative" }} onClick={() => setShowNotif((s) => !s)}>
            <Bell size={17} />
            {notifications.length > 0 && (
              <span style={{ position: "absolute", top: 4, right: 4, width: 7, height: 7, borderRadius: "50%", background: "var(--expense)" }} />
            )}
          </button>
          {showNotif && (
            <div className="ff-card ff-fade-in" style={{ position: "absolute", right: 0, top: "115%", width: 280, padding: "0.75rem", zIndex: 30 }}>
              <div className="ff-text" style={{ fontWeight: 700, fontSize: "0.85rem", marginBottom: 8 }}>Notifications</div>
              {notifications.length === 0 ? (
                <div className="ff-muted" style={{ fontSize: "0.8rem" }}>You're all caught up.</div>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  {notifications.map((n, i) => (
                    <div key={i} style={{ display: "flex", gap: 8, alignItems: "flex-start", fontSize: "0.8rem" }}>
                      <AlertTriangle size={14} color="var(--warning)" style={{ marginTop: 2, flexShrink: 0 }} />
                      <span className="ff-text">{n}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
        <div
          className="ff-icon-wrap ff-num"
          style={{ background: "var(--accent)", color: "#06231C", fontWeight: 700, fontSize: "0.8rem" }}
          title="Roberto Almeida"
        >
          RA
        </div>
      </div>
    </div>
  );
}

/* -------------------------------- dashboard -------------------------------- */

function bucketTransactions(transactions, period) {
  const now = new Date();
  if (period === "7d" || period === "30d") {
    const days = period === "7d" ? 7 : 30;
    const buckets = [];
    for (let i = days - 1; i >= 0; i--) {
      const d = daysAgoDate(i);
      buckets.push({ label: fmtDateShort(d), income: 0, expense: 0, key: d.toDateString() });
    }
    transactions.forEach((t) => {
      const diff = Math.floor((now - t.date) / 86400000);
      if (diff >= 0 && diff < days) {
        const b = buckets.find((b) => b.key === t.date.toDateString());
        if (b) b[t.type] += t.amount;
      }
    });
    return buckets;
  }
  const months = period === "6m" ? 6 : 12;
  const buckets = [];
  for (let i = months - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    buckets.push({ label: d.toLocaleDateString("en-US", { month: "short" }), income: 0, expense: 0, key: monthKey(d) });
  }
  transactions.forEach((t) => {
    const k = monthKey(t.date);
    const b = buckets.find((b) => b.key === k);
    if (b) b[t.type] += t.amount;
  });
  return buckets;
}

function periodWindowDays(period) {
  return { "7d": 7, "30d": 30, "6m": 182, "1y": 365 }[period];
}

function DashboardPage({ transactions, budgets, goals, period, setPeriod, isLoading }) {
  const now = new Date();
  const winDays = periodWindowDays(period);

  const inWindow = (t, offset = 0) => {
    const diff = Math.floor((now - t.date) / 86400000) - offset * winDays;
    return diff >= 0 && diff < winDays;
  };

  const current = transactions.filter((t) => inWindow(t, 0));
  const previous = transactions.filter((t) => inWindow(t, 1));

  const sum = (list, type) => list.filter((t) => t.type === type).reduce((s, t) => s + t.amount, 0);

  const income = sum(current, "income");
  const expense = sum(current, "expense");
  const prevIncome = sum(previous, "income");
  const prevExpense = sum(previous, "expense");

  const pctChange = (curr, prev) => (prev === 0 ? (curr > 0 ? 100 : 0) : ((curr - prev) / prev) * 100);

  const totalBalance =
    STARTING_BALANCE +
    transactions.filter((t) => t.type === "income").reduce((s, t) => s + t.amount, 0) -
    transactions.filter((t) => t.type === "expense").reduce((s, t) => s + t.amount, 0);

  const savingsRate = income === 0 ? 0 : ((income - expense) / income) * 100;
  const prevSavingsRate = prevIncome === 0 ? 0 : ((prevIncome - prevExpense) / prevIncome) * 100;

  const chartData = useMemo(() => bucketTransactions(transactions, period), [transactions, period]);

  const monthExpenses = transactions.filter((t) => t.type === "expense" && sameMonth(t.date, now));
  const categoryTotals = EXPENSE_CATEGORIES.map((c) => ({
    name: c.name,
    value: monthExpenses.filter((t) => t.category === c.name).reduce((s, t) => s + t.amount, 0),
    color: c.color,
  })).filter((c) => c.value > 0);
  const totalMonthExpense = categoryTotals.reduce((s, c) => s + c.value, 0);
  const [activeCat, setActiveCat] = useState(null);

  const recent = transactions.slice(0, 6);

  const insights = useMemo(() => buildInsights(transactions, goals), [transactions, goals]);

  if (isLoading) {
    return (
      <div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 16, marginBottom: 20 }}>
          {[0, 1, 2, 3].map((i) => <div key={i} className="ff-skeleton" style={{ height: 118 }} />)}
        </div>
        <div className="ff-skeleton" style={{ height: 320, marginBottom: 20 }} />
        <div className="ff-skeleton" style={{ height: 240 }} />
      </div>
    );
  }

  return (
    <div className="ff-fade-in">
      <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 16 }}>
        <Segmented
          value={period}
          onChange={setPeriod}
          options={[
            { value: "7d", label: "7D" },
            { value: "30d", label: "30D" },
            { value: "6m", label: "6M" },
            { value: "1y", label: "1Y" },
          ]}
        />
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))", gap: 16, marginBottom: 20 }}>
        <StatCard label="Total Balance" value={fmtBRL(totalBalance)} Icon={Wallet} iconColor="var(--accent)" description="Across all accounts" />
        <StatCard
          label="Income" value={fmtBRL(income)} Icon={TrendingUp} iconColor="var(--income)"
          delta={pctChange(income, prevIncome)} deltaGood={pctChange(income, prevIncome) >= 0} description="vs previous period"
        />
        <StatCard
          label="Expenses" value={fmtBRL(expense)} Icon={TrendingDown} iconColor="var(--expense)"
          delta={pctChange(expense, prevExpense)} deltaGood={pctChange(expense, prevExpense) <= 0} description="vs previous period"
        />
        <StatCard
          label="Savings Rate" value={`${savingsRate.toFixed(1)}%`} Icon={PiggyBank} iconColor="#A66CFF"
          delta={savingsRate - prevSavingsRate} deltaGood={savingsRate - prevSavingsRate >= 0} description="vs previous period"
        />
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1.6fr 1fr", gap: 16, marginBottom: 20 }} className="ff-dashboard-grid">
        <div className="ff-card" style={{ padding: "1.25rem" }}>
          <div className="ff-text" style={{ fontWeight: 700, marginBottom: 4 }}>Income vs Expenses</div>
          <div className="ff-muted" style={{ fontSize: "0.8rem", marginBottom: 16 }}>Cash flow over the selected period</div>
          <ResponsiveContainer width="100%" height={260}>
            <AreaChart data={chartData} margin={{ left: -18, right: 8 }}>
              <defs>
                <linearGradient id="incomeGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--income)" stopOpacity={0.25} />
                  <stop offset="100%" stopColor="var(--income)" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="expenseGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--expense)" stopOpacity={0.2} />
                  <stop offset="100%" stopColor="var(--expense)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
              <XAxis dataKey="label" tick={{ fontSize: 11, fill: "var(--text-muted)" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: "var(--text-muted)" }} axisLine={false} tickLine={false} width={48} tickFormatter={fmtAxis} />
              <Tooltip
                contentStyle={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 10, fontSize: 12 }}
                formatter={(v) => fmtBRL(v)}
              />
              <Area type="monotone" dataKey="income" stroke="var(--income)" fill="url(#incomeGrad)" strokeWidth={2} name="Income" />
              <Area type="monotone" dataKey="expense" stroke="var(--expense)" fill="url(#expenseGrad)" strokeWidth={2} name="Expenses" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="ff-card" style={{ padding: "1.25rem" }}>
          <div className="ff-text" style={{ fontWeight: 700, marginBottom: 4 }}>Spending by Category</div>
          <div className="ff-muted" style={{ fontSize: "0.8rem", marginBottom: 8 }}>This month</div>
          {categoryTotals.length === 0 ? (
            <EmptyState icon={PiggyBank} title="No expenses yet" subtitle="Add a transaction to see your breakdown." />
          ) : (
            <>
              <ResponsiveContainer width="100%" height={190}>
                <PieChart>
                  <Pie
                    data={categoryTotals} dataKey="value" nameKey="name" innerRadius={55} outerRadius={80} paddingAngle={2}
                    onClick={(d) => setActiveCat(d.name === activeCat ? null : d.name)}
                  >
                    {categoryTotals.map((c, i) => (
                      <Cell key={i} fill={c.color} stroke="var(--surface)" strokeWidth={2} cursor="pointer" opacity={activeCat && activeCat !== c.name ? 0.35 : 1} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 10, fontSize: 12 }} formatter={(v) => fmtBRL(v)} />
                </PieChart>
              </ResponsiveContainer>
              <div style={{ display: "flex", flexDirection: "column", gap: 6, marginTop: 8, maxHeight: 120, overflowY: "auto" }} className="ff-scrollbar">
                {categoryTotals.map((c) => (
                  <div
                    key={c.name} onClick={() => setActiveCat(c.name === activeCat ? null : c.name)}
                    style={{ display: "flex", alignItems: "center", justifyContent: "space-between", cursor: "pointer", padding: "3px 4px", borderRadius: 6, background: activeCat === c.name ? "var(--surface-2)" : "transparent" }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: "0.78rem" }}>
                      <span style={{ width: 8, height: 8, borderRadius: "50%", background: c.color }} />
                      <span className="ff-text">{c.name}</span>
                    </div>
                    <span className="ff-num ff-muted" style={{ fontSize: "0.75rem" }}>
                      {fmtBRL(c.value)} · {((c.value / totalMonthExpense) * 100).toFixed(0)}%
                    </span>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1.6fr 1fr", gap: 16 }} className="ff-dashboard-grid">
        <div className="ff-card" style={{ padding: "1.25rem" }}>
          <div className="ff-text" style={{ fontWeight: 700, marginBottom: 12 }}>Recent Transactions</div>
          {recent.length === 0 ? (
            <EmptyState icon={Receipt} title="No transactions yet" subtitle="Start tracking your finances by adding your first transaction." />
          ) : (
            <div style={{ display: "flex", flexDirection: "column" }}>
              {recent.map((t) => {
                const cat = catMeta(t.category);
                return (
                  <div key={t.id} className="ff-table-row" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0.6rem 0.3rem", borderRadius: 10 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 10, minWidth: 0 }}>
                      <div className="ff-icon-wrap" style={{ background: `${cat.color}1A` }}>
                        <cat.Icon size={16} color={cat.color} />
                      </div>
                      <div style={{ minWidth: 0 }}>
                        <div className="ff-text" style={{ fontSize: "0.85rem", fontWeight: 600, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{t.description}</div>
                        <div className="ff-muted" style={{ fontSize: "0.72rem" }}>{t.category} · {fmtDateShort(t.date)}</div>
                      </div>
                    </div>
                    <div className="ff-num" style={{ fontWeight: 700, fontSize: "0.85rem", color: t.type === "income" ? "var(--income)" : "var(--expense)", whiteSpace: "nowrap" }}>
                      {t.type === "income" ? "+" : "-"}{fmtBRL(t.amount)}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="ff-card" style={{ padding: "1.25rem" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
            <Sparkles size={16} color="var(--accent)" />
            <div className="ff-text" style={{ fontWeight: 700 }}>Financial Insights</div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {insights.map((ins, i) => (
              <div key={i} className="ff-surface-2" style={{ borderRadius: 10, padding: "0.65rem 0.8rem", fontSize: "0.8rem", lineHeight: 1.45 }}>
                {ins}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function buildInsights(transactions, goals) {
  const now = new Date();
  const prev = prevMonthDate(now);
  const insights = [];

  const thisMonthExpenses = transactions.filter((t) => t.type === "expense" && sameMonth(t.date, now));
  const lastMonthExpenses = transactions.filter((t) => t.type === "expense" && sameMonth(t.date, prev));
  const thisMonthIncome = transactions.filter((t) => t.type === "income" && sameMonth(t.date, now)).reduce((s, t) => s + t.amount, 0);
  const thisMonthExpenseTotal = thisMonthExpenses.reduce((s, t) => s + t.amount, 0);

  // biggest category change
  let biggestChange = null;
  EXPENSE_CATEGORIES.forEach((c) => {
    const cur = thisMonthExpenses.filter((t) => t.category === c.name).reduce((s, t) => s + t.amount, 0);
    const prv = lastMonthExpenses.filter((t) => t.category === c.name).reduce((s, t) => s + t.amount, 0);
    if (prv > 0 && cur > 0) {
      const pct = ((cur - prv) / prv) * 100;
      if (!biggestChange || Math.abs(pct) > Math.abs(biggestChange.pct)) biggestChange = { name: c.name, pct };
    }
  });
  if (biggestChange) {
    insights.push(
      biggestChange.pct >= 0
        ? `Your ${biggestChange.name.toLowerCase()} expenses increased ${biggestChange.pct.toFixed(0)}% this month.`
        : `You spent ${Math.abs(biggestChange.pct).toFixed(0)}% less on ${biggestChange.name.toLowerCase()} than last month.`
    );
  }

  // highest category
  const byCategory = EXPENSE_CATEGORIES.map((c) => ({
    name: c.name, value: thisMonthExpenses.filter((t) => t.category === c.name).reduce((s, t) => s + t.amount, 0),
  })).sort((a, b) => b.value - a.value);
  if (byCategory[0] && byCategory[0].value > 0) {
    insights.push(`${byCategory[0].name} is your highest expense category this month at ${fmtBRL(byCategory[0].value)}.`);
  }

  // savings rate
  if (thisMonthIncome > 0) {
    const rate = ((thisMonthIncome - thisMonthExpenseTotal) / thisMonthIncome) * 100;
    insights.push(`You're currently saving ${rate.toFixed(0)}% of your monthly income.`);
  }

  // goal projection
  const last3MonthsNet = [0, 1, 2].map((i) => {
    const ref = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const inc = transactions.filter((t) => t.type === "income" && sameMonth(t.date, ref)).reduce((s, t) => s + t.amount, 0);
    const exp = transactions.filter((t) => t.type === "expense" && sameMonth(t.date, ref)).reduce((s, t) => s + t.amount, 0);
    return inc - exp;
  });
  const avgMonthlyNet = last3MonthsNet.reduce((s, v) => s + v, 0) / last3MonthsNet.length;
  const targetGoal = goals[0];
  if (targetGoal && avgMonthlyNet > 0) {
    const remaining = targetGoal.target - targetGoal.current;
    if (remaining > 0) {
      const months = Math.ceil(remaining / avgMonthlyNet);
      insights.push(`At your current saving rate, you'll reach your ${targetGoal.name} goal in approximately ${months} month${months === 1 ? "" : "s"}.`);
    }
  }

  if (insights.length === 0) insights.push("Add a few transactions and we'll start surfacing insights about your spending.");
  return insights.slice(0, 4);
}

/* ------------------------------- transactions ------------------------------ */

function TransactionModal({ initial, onClose, onSave }) {
  const isEdit = !!initial;
  const [type, setType] = useState(initial?.type || "expense");
  const [description, setDescription] = useState(initial?.description || "");
  const [amount, setAmount] = useState(initial?.amount?.toString() || "");
  const [category, setCategory] = useState(initial?.category || "");
  const [date, setDate] = useState(initial ? initial.date.toISOString().slice(0, 10) : new Date().toISOString().slice(0, 10));
  const [method, setMethod] = useState(initial?.method || PAYMENT_METHODS[0].name);
  const [note, setNote] = useState(initial?.note || "");
  const [errors, setErrors] = useState({});

  const categories = type === "income" ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

  useEffect(() => {
    if (!categories.find((c) => c.name === category)) setCategory("");
  }, [type]); // eslint-disable-line

  function validate() {
    const errs = {};
    if (!description || description.trim().length < 2) errs.description = "Please enter a description with at least 2 characters.";
    const amt = parseFloat(amount.replace(",", "."));
    if (!amount || isNaN(amt) || amt <= 0) errs.amount = "Please enter an amount greater than zero.";
    if (!category) errs.category = "Please choose a category.";
    if (!date) errs.date = "Please choose a date.";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  }

  function handleSubmit() {
    if (!validate()) return;
    onSave({
      id: initial?.id || `t-${Date.now()}`,
      type, description: description.trim(), amount: parseFloat(amount.replace(",", ".")),
      category, date: new Date(date + "T09:00:00"), method, note,
    });
  }

  return (
    <div className="ff-modal-overlay" onClick={onClose}>
      <div className="ff-card ff-fade-in ff-scrollbar" style={{ padding: "1.5rem", maxWidth: 460, width: "100%", maxHeight: "90vh", overflowY: "auto" }} onClick={(e) => e.stopPropagation()}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
          <div className="ff-text" style={{ fontWeight: 700, fontSize: "1.05rem" }}>{isEdit ? "Edit Transaction" : "Add Transaction"}</div>
          <button className="ff-btn ff-btn-ghost" style={{ padding: "0.4rem" }} onClick={onClose}><X size={16} /></button>
        </div>

        <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
          {["expense", "income"].map((tp) => (
            <button
              key={tp}
              className="ff-btn"
              style={{
                flex: 1,
                background: type === tp ? (tp === "income" ? "var(--accent-soft)" : "var(--expense-soft)") : "var(--surface-2)",
                color: type === tp ? (tp === "income" ? "var(--income)" : "var(--expense)") : "var(--text-muted)",
              }}
              onClick={() => setType(tp)}
            >
              {tp === "income" ? <TrendingUp size={15} /> : <TrendingDown size={15} />}
              {tp === "income" ? "Income" : "Expense"}
            </button>
          ))}
        </div>

        <div style={{ marginBottom: 12 }}>
          <label className="ff-label">Description</label>
          <input className="ff-input" placeholder="e.g. Grocery shopping" value={description} onChange={(e) => setDescription(e.target.value)} />
          {errors.description && <div className="ff-error">{errors.description}</div>}
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 12 }}>
          <div>
            <label className="ff-label">Amount (R$)</label>
            <input className="ff-input" placeholder="0,00" value={amount} onChange={(e) => setAmount(e.target.value)} inputMode="decimal" />
            {errors.amount && <div className="ff-error">{errors.amount}</div>}
          </div>
          <div>
            <label className="ff-label">Date</label>
            <input type="date" className="ff-input" value={date} onChange={(e) => setDate(e.target.value)} />
            {errors.date && <div className="ff-error">{errors.date}</div>}
          </div>
        </div>

        <div style={{ marginBottom: 12 }}>
          <label className="ff-label">Category</label>
          <select className="ff-select" value={category} onChange={(e) => setCategory(e.target.value)}>
            <option value="">Select a category</option>
            {categories.map((c) => <option key={c.name} value={c.name}>{c.name}</option>)}
          </select>
          {errors.category && <div className="ff-error">{errors.category}</div>}
        </div>

        <div style={{ marginBottom: 12 }}>
          <label className="ff-label">Payment Method</label>
          <select className="ff-select" value={method} onChange={(e) => setMethod(e.target.value)}>
            {PAYMENT_METHODS.map((m) => <option key={m.name} value={m.name}>{m.name}</option>)}
          </select>
        </div>

        <div style={{ marginBottom: 20 }}>
          <label className="ff-label">Note (optional)</label>
          <textarea className="ff-input" rows={2} placeholder="Add a note..." value={note} onChange={(e) => setNote(e.target.value)} style={{ resize: "vertical" }} />
        </div>

        <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
          <button className="ff-btn ff-btn-ghost" onClick={onClose}>Cancel</button>
          <button className="ff-btn ff-btn-primary" onClick={handleSubmit}>{isEdit ? "Save changes" : "Add transaction"}</button>
        </div>
      </div>
    </div>
  );
}

function TransactionsPage({ transactions, onEdit, onDelete }) {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [type, setType] = useState("all");
  const [methodFilter, setMethodFilter] = useState("all");
  const [periodFilter, setPeriodFilter] = useState("all");
  const [sortField, setSortField] = useState("date");
  const [sortDir, setSortDir] = useState("desc");
  const [page, setPage] = useState(1);
  const pageSize = 8;

  const filtered = useMemo(() => {
    const now = new Date();
    let list = transactions.filter((t) => {
      if (search && !t.description.toLowerCase().includes(search.toLowerCase())) return false;
      if (category !== "all" && t.category !== category) return false;
      if (type !== "all" && t.type !== type) return false;
      if (methodFilter !== "all" && t.method !== methodFilter) return false;
      if (periodFilter !== "all") {
        const days = { "7d": 7, "30d": 30, "90d": 90 }[periodFilter];
        const diff = Math.floor((now - t.date) / 86400000);
        if (diff < 0 || diff >= days) return false;
      }
      return true;
    });
    list.sort((a, b) => {
      let res = 0;
      if (sortField === "date") res = a.date - b.date;
      else res = a.amount - b.amount;
      return sortDir === "asc" ? res : -res;
    });
    return list;
  }, [transactions, search, category, type, methodFilter, periodFilter, sortField, sortDir]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const pageItems = filtered.slice((page - 1) * pageSize, page * pageSize);

  useEffect(() => { setPage(1); }, [search, category, type, methodFilter, periodFilter]);

  function toggleSort(field) {
    if (sortField === field) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else { setSortField(field); setSortDir("desc"); }
  }

  const [deleteTarget, setDeleteTarget] = useState(null);

  return (
    <div className="ff-fade-in">
      <div className="ff-card" style={{ padding: "1rem 1.25rem", marginBottom: 16 }}>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
          <div style={{ position: "relative", flex: "1 1 220px", minWidth: 200 }}>
            <Search size={15} className="ff-muted" style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)" }} />
            <input className="ff-input" style={{ paddingLeft: 34 }} placeholder="Search transactions..." value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <select className="ff-select" style={{ width: "auto" }} value={type} onChange={(e) => setType(e.target.value)}>
            <option value="all">All types</option>
            <option value="income">Income</option>
            <option value="expense">Expense</option>
          </select>
          <select className="ff-select" style={{ width: "auto" }} value={category} onChange={(e) => setCategory(e.target.value)}>
            <option value="all">All categories</option>
            {ALL_CATEGORIES.map((c) => <option key={c.name} value={c.name}>{c.name}</option>)}
          </select>
          <select className="ff-select" style={{ width: "auto" }} value={methodFilter} onChange={(e) => setMethodFilter(e.target.value)}>
            <option value="all">All methods</option>
            {PAYMENT_METHODS.map((m) => <option key={m.name} value={m.name}>{m.name}</option>)}
          </select>
          <select className="ff-select" style={{ width: "auto" }} value={periodFilter} onChange={(e) => setPeriodFilter(e.target.value)}>
            <option value="all">All time</option>
            <option value="7d">Last 7 days</option>
            <option value="30d">Last 30 days</option>
            <option value="90d">Last 90 days</option>
          </select>
        </div>
      </div>

      <div className="ff-card" style={{ overflow: "hidden" }}>
        <div style={{ display: "grid", gridTemplateColumns: "1.8fr 1fr 0.9fr 0.9fr 0.9fr auto", gap: 8, padding: "0.7rem 1.25rem", fontSize: "0.72rem", fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.03em" }} className="ff-border-b ff-transactions-head">
          <span>Description</span>
          <span>Category</span>
          <span style={{ cursor: "pointer", display: "flex", alignItems: "center", gap: 4 }} onClick={() => toggleSort("date")}>Date <ArrowUpDown size={11} /></span>
          <span>Method</span>
          <span style={{ cursor: "pointer", display: "flex", alignItems: "center", gap: 4, justifyContent: "flex-end" }} onClick={() => toggleSort("amount")}>Amount <ArrowUpDown size={11} /></span>
          <span />
        </div>

        {pageItems.length === 0 ? (
          <EmptyState icon={Search} title="No transactions found" subtitle="Try adjusting your search or filters." />
        ) : (
          pageItems.map((t) => {
            const cat = catMeta(t.category);
            const method = methodMeta(t.method);
            return (
              <div key={t.id} className="ff-table-row ff-border-b ff-transactions-row" style={{ display: "grid", gridTemplateColumns: "1.8fr 1fr 0.9fr 0.9fr 0.9fr auto", gap: 8, padding: "0.75rem 1.25rem", alignItems: "center" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10, minWidth: 0 }}>
                  <div className="ff-icon-wrap" style={{ background: `${cat.color}1A`, width: 32, height: 32 }}>
                    <cat.Icon size={15} color={cat.color} />
                  </div>
                  <span className="ff-text" style={{ fontSize: "0.85rem", fontWeight: 600, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{t.description}</span>
                </div>
                <span className="ff-muted" style={{ fontSize: "0.8rem" }}>{t.category}</span>
                <span className="ff-muted" style={{ fontSize: "0.8rem" }}>{fmtDateShort(t.date)}</span>
                <span className="ff-muted" style={{ fontSize: "0.8rem", display: "flex", alignItems: "center", gap: 5 }}><method.Icon size={13} />{t.method}</span>
                <span className="ff-num" style={{ fontWeight: 700, fontSize: "0.85rem", textAlign: "right", color: t.type === "income" ? "var(--income)" : "var(--expense)" }}>
                  {t.type === "income" ? "+" : "-"}{fmtBRL(t.amount)}
                </span>
                <div style={{ display: "flex", gap: 4, justifyContent: "flex-end" }}>
                  <button className="ff-btn ff-btn-ghost" style={{ padding: "0.4rem" }} onClick={() => onEdit(t)}><Pencil size={13} /></button>
                  <button className="ff-btn ff-btn-ghost" style={{ padding: "0.4rem" }} onClick={() => setDeleteTarget(t)}><Trash2 size={13} color="var(--expense)" /></button>
                </div>
              </div>
            );
          })
        )}

        {filtered.length > 0 && (
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "0.85rem 1.25rem" }}>
            <span className="ff-muted" style={{ fontSize: "0.78rem" }}>
              Showing {(page - 1) * pageSize + 1}–{Math.min(page * pageSize, filtered.length)} of {filtered.length}
            </span>
            <div style={{ display: "flex", gap: 6 }}>
              <button className="ff-btn ff-btn-ghost" style={{ padding: "0.4rem" }} disabled={page === 1} onClick={() => setPage((p) => p - 1)}><ChevronLeft size={15} /></button>
              <button className="ff-btn ff-btn-ghost" style={{ padding: "0.4rem" }} disabled={page === totalPages} onClick={() => setPage((p) => p + 1)}><ChevronRight size={15} /></button>
            </div>
          </div>
        )}
      </div>

      {deleteTarget && (
        <ConfirmDialog
          title="Delete transaction?"
          message={`This will permanently remove "${deleteTarget.description}" from your records.`}
          onCancel={() => setDeleteTarget(null)}
          onConfirm={() => { onDelete(deleteTarget.id); setDeleteTarget(null); }}
        />
      )}
    </div>
  );
}

/* --------------------------------- budgets --------------------------------- */

function BudgetsPage({ transactions, budgets }) {
  const now = new Date();
  const rows = budgets.map((b) => {
    const cat = catMeta(b.category);
    const spent = transactions.filter((t) => t.type === "expense" && t.category === b.category && sameMonth(t.date, now)).reduce((s, t) => s + t.amount, 0);
    const pct = Math.min(100, (spent / b.limit) * 100);
    return { ...b, cat, spent, pct };
  });

  return (
    <div className="ff-fade-in">
      <div className="ff-muted" style={{ marginBottom: 16, fontSize: "0.85rem" }}>Monthly budget by category — resets at the start of each month.</div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 16 }}>
        {rows.map((r) => {
          const isWarning = r.pct >= 90 && r.pct < 100;
          const isOver = r.pct >= 100;
          return (
            <div key={r.category} className="ff-card" style={{ padding: "1.25rem" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 14 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <div className="ff-icon-wrap" style={{ background: `${r.cat.color}1A` }}>
                    <r.cat.Icon size={17} color={r.cat.color} />
                  </div>
                  <div className="ff-text" style={{ fontWeight: 700, fontSize: "0.9rem" }}>{r.category}</div>
                </div>
                <span className="ff-num ff-muted" style={{ fontSize: "0.85rem" }}>{r.pct.toFixed(0)}%</span>
              </div>
              <div className="ff-progress-track" style={{ marginBottom: 10 }}>
                <div className="ff-progress-fill" style={{ width: `${r.pct}%`, background: isOver ? "var(--expense)" : isWarning ? "var(--warning)" : r.cat.color }} />
              </div>
              <div className="ff-num" style={{ fontSize: "0.85rem", fontWeight: 600 }}>
                <span className="ff-text">{fmtBRL(r.spent)}</span> <span className="ff-muted" style={{ fontWeight: 500 }}>/ {fmtBRL(r.limit)}</span>
              </div>
              {(isWarning || isOver) && (
                <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 10, padding: "0.5rem 0.65rem", borderRadius: 8, background: isOver ? "var(--expense-soft)" : "var(--warning-soft)" }}>
                  <AlertTriangle size={13} color={isOver ? "var(--expense)" : "var(--warning)"} />
                  <span style={{ fontSize: "0.75rem", fontWeight: 600, color: isOver ? "var(--expense)" : "var(--warning)" }}>
                    {isOver ? `You've gone over your ${r.category} budget.` : `You're close to your ${r.category} budget.`}
                  </span>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ---------------------------------- goals ---------------------------------- */

function GoalModal({ initial, onClose, onSave }) {
  const isEdit = !!initial;
  const [name, setName] = useState(initial?.name || "");
  const [description, setDescription] = useState(initial?.description || "");
  const [target, setTarget] = useState(initial?.target?.toString() || "");
  const [current, setCurrent] = useState(initial?.current?.toString() || "");
  const [deadline, setDeadline] = useState(initial ? initial.deadline.toISOString().slice(0, 10) : "");
  const [errors, setErrors] = useState({});

  function validate() {
    const errs = {};
    if (!name || name.trim().length < 2) errs.name = "Please enter a goal name.";
    const t = parseFloat(target);
    if (!target || isNaN(t) || t <= 0) errs.target = "Please enter a target amount greater than zero.";
    const c = parseFloat(current || "0");
    if (isNaN(c) || c < 0) errs.current = "Please enter a valid current amount.";
    if (!deadline) errs.deadline = "Please choose a target date.";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  }

  function handleSubmit() {
    if (!validate()) return;
    onSave({
      id: initial?.id || `goal-${Date.now()}`,
      name: name.trim(), description: description.trim(),
      target: parseFloat(target), current: parseFloat(current || "0"),
      deadline: new Date(deadline + "T09:00:00"),
    });
  }

  return (
    <div className="ff-modal-overlay" onClick={onClose}>
      <div className="ff-card ff-fade-in" style={{ padding: "1.5rem", maxWidth: 420, width: "100%" }} onClick={(e) => e.stopPropagation()}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
          <div className="ff-text" style={{ fontWeight: 700, fontSize: "1.05rem" }}>{isEdit ? "Edit Goal" : "New Goal"}</div>
          <button className="ff-btn ff-btn-ghost" style={{ padding: "0.4rem" }} onClick={onClose}><X size={16} /></button>
        </div>
        <div style={{ marginBottom: 12 }}>
          <label className="ff-label">Goal name</label>
          <input className="ff-input" placeholder="e.g. Emergency Fund" value={name} onChange={(e) => setName(e.target.value)} />
          {errors.name && <div className="ff-error">{errors.name}</div>}
        </div>
        <div style={{ marginBottom: 12 }}>
          <label className="ff-label">Description</label>
          <textarea className="ff-input" rows={2} placeholder="What is this goal for?" value={description} onChange={(e) => setDescription(e.target.value)} style={{ resize: "vertical" }} />
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 12 }}>
          <div>
            <label className="ff-label">Target (R$)</label>
            <input className="ff-input" placeholder="0,00" value={target} onChange={(e) => setTarget(e.target.value)} inputMode="decimal" />
            {errors.target && <div className="ff-error">{errors.target}</div>}
          </div>
          <div>
            <label className="ff-label">Current (R$)</label>
            <input className="ff-input" placeholder="0,00" value={current} onChange={(e) => setCurrent(e.target.value)} inputMode="decimal" />
            {errors.current && <div className="ff-error">{errors.current}</div>}
          </div>
        </div>
        <div style={{ marginBottom: 20 }}>
          <label className="ff-label">Target date</label>
          <input type="date" className="ff-input" value={deadline} onChange={(e) => setDeadline(e.target.value)} />
          {errors.deadline && <div className="ff-error">{errors.deadline}</div>}
        </div>
        <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
          <button className="ff-btn ff-btn-ghost" onClick={onClose}>Cancel</button>
          <button className="ff-btn ff-btn-primary" onClick={handleSubmit}>{isEdit ? "Save changes" : "Create goal"}</button>
        </div>
      </div>
    </div>
  );
}

function GoalsPage({ goals, onAdd, onEdit, onDelete }) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  return (
    <div className="ff-fade-in">
      <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 16 }}>
        <button className="ff-btn ff-btn-primary" onClick={() => { setEditing(null); setModalOpen(true); }}>
          <Plus size={16} /> New goal
        </button>
      </div>

      {goals.length === 0 ? (
        <div className="ff-card"><EmptyState icon={Target} title="No goals yet" subtitle="Create a goal to start tracking your progress toward it." /></div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 16 }}>
          {goals.map((g) => {
            const pct = Math.min(100, (g.current / g.target) * 100);
            const monthsLeft = Math.max(0, Math.round((g.deadline - new Date()) / (30 * 86400000)));
            return (
              <div key={g.id} className="ff-card" style={{ padding: "1.25rem" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 6 }}>
                  <div className="ff-icon-wrap" style={{ background: "var(--accent-soft)" }}><Target size={17} color="var(--accent)" /></div>
                  <div style={{ display: "flex", gap: 4 }}>
                    <button className="ff-btn ff-btn-ghost" style={{ padding: "0.4rem" }} onClick={() => { setEditing(g); setModalOpen(true); }}><Pencil size={13} /></button>
                    <button className="ff-btn ff-btn-ghost" style={{ padding: "0.4rem" }} onClick={() => setDeleteTarget(g)}><Trash2 size={13} color="var(--expense)" /></button>
                  </div>
                </div>
                <div className="ff-text" style={{ fontWeight: 700, fontSize: "1rem", marginTop: 8 }}>{g.name}</div>
                <div className="ff-muted" style={{ fontSize: "0.8rem", marginTop: 4, marginBottom: 14, lineHeight: 1.4 }}>{g.description}</div>
                <div className="ff-progress-track" style={{ marginBottom: 8 }}>
                  <div className="ff-progress-fill" style={{ width: `${pct}%`, background: "var(--accent)" }} />
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
                  <span className="ff-num ff-text" style={{ fontWeight: 700, fontSize: "0.9rem" }}>{fmtBRL(g.current)}</span>
                  <span className="ff-num ff-muted" style={{ fontSize: "0.8rem" }}>of {fmtBRL(g.target)}</span>
                </div>
                <div className="ff-border-t" style={{ marginTop: 12, paddingTop: 10, display: "flex", justifyContent: "space-between", fontSize: "0.75rem" }}>
                  <span className="ff-muted">{pct.toFixed(0)}% complete</span>
                  <span className="ff-muted">{monthsLeft > 0 ? `~${monthsLeft} mo left` : "Due"}</span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {modalOpen && (
        <GoalModal
          initial={editing}
          onClose={() => setModalOpen(false)}
          onSave={(g) => { editing ? onEdit(g) : onAdd(g); setModalOpen(false); }}
        />
      )}
      {deleteTarget && (
        <ConfirmDialog
          title="Delete goal?"
          message={`This will permanently remove "${deleteTarget.name}".`}
          onCancel={() => setDeleteTarget(null)}
          onConfirm={() => { onDelete(deleteTarget.id); setDeleteTarget(null); }}
        />
      )}
    </div>
  );
}

/* -------------------------------- analytics -------------------------------- */

function AnalyticsPage({ transactions }) {
  const now = new Date();

  const netWorthData = useMemo(() => {
    const sorted = [...transactions].sort((a, b) => a.date - b.date);
    let running = STARTING_BALANCE;
    const months = [];
    for (let i = 5; i >= 0; i--) {
      const ref = new Date(now.getFullYear(), now.getMonth() - i, 1);
      months.push({ key: monthKey(ref), label: ref.toLocaleDateString("en-US", { month: "short" }) });
    }
    const results = [];
    months.forEach((m) => {
      sorted.forEach((t) => {
        if (monthKey(t.date) === m.key) running += t.type === "income" ? t.amount : -t.amount;
      });
      results.push({ label: m.label, value: Math.round(running) });
    });
    return results;
  }, [transactions]);

  const monthlyComparison = useMemo(() => {
    const months = [];
    for (let i = 5; i >= 0; i--) {
      const ref = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const income = transactions.filter((t) => t.type === "income" && sameMonth(t.date, ref)).reduce((s, t) => s + t.amount, 0);
      const expense = transactions.filter((t) => t.type === "expense" && sameMonth(t.date, ref)).reduce((s, t) => s + t.amount, 0);
      months.push({ label: ref.toLocaleDateString("en-US", { month: "short" }), income, expense });
    }
    return months;
  }, [transactions]);

  const topExpenses = [...transactions].filter((t) => t.type === "expense").sort((a, b) => b.amount - a.amount).slice(0, 5);

  const allExpenses = transactions.filter((t) => t.type === "expense");
  const avgExpense = allExpenses.length ? allExpenses.reduce((s, t) => s + t.amount, 0) / allExpenses.length : 0;

  const thisMonthIncome = transactions.filter((t) => t.type === "income" && sameMonth(t.date, now)).reduce((s, t) => s + t.amount, 0);
  const thisMonthExpense = transactions.filter((t) => t.type === "expense" && sameMonth(t.date, now)).reduce((s, t) => s + t.amount, 0);
  const savingsRate = thisMonthIncome === 0 ? 0 : ((thisMonthIncome - thisMonthExpense) / thisMonthIncome) * 100;

  const avgMonthlyNet = monthlyComparison.reduce((s, m) => s + (m.income - m.expense), 0) / monthlyComparison.length;
  const projectedBalance = (netWorthData[netWorthData.length - 1]?.value || STARTING_BALANCE) + avgMonthlyNet * 6;

  return (
    <div className="ff-fade-in">
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 16, marginBottom: 20 }}>
        <StatCard label="Savings Rate (This Month)" value={`${savingsRate.toFixed(1)}%`} Icon={PiggyBank} iconColor="#A66CFF" description="Of monthly income" />
        <StatCard label="Average Expense" value={fmtBRL(avgExpense)} Icon={Receipt} iconColor="var(--expense)" description="Per transaction" />
        <StatCard label="Avg. Monthly Net" value={fmtBRL(avgMonthlyNet)} Icon={TrendingUp} iconColor="var(--income)" description="Last 6 months" />
        <StatCard label="6-Month Projection" value={fmtBRL(projectedBalance)} Icon={LineChartIcon} iconColor="var(--accent)" description="Estimated balance" />
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: 16, marginBottom: 16 }}>
        <div className="ff-card" style={{ padding: "1.25rem" }}>
          <div className="ff-text" style={{ fontWeight: 700, marginBottom: 4 }}>Net Worth Evolution</div>
          <div className="ff-muted" style={{ fontSize: "0.8rem", marginBottom: 16 }}>Estimated balance over the last 6 months</div>
          <ResponsiveContainer width="100%" height={240}>
            <LineChart data={netWorthData} margin={{ left: -12, right: 8 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
              <XAxis dataKey="label" tick={{ fontSize: 11, fill: "var(--text-muted)" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: "var(--text-muted)" }} axisLine={false} tickLine={false} width={48} tickFormatter={fmtAxis} />
              <Tooltip contentStyle={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 10, fontSize: 12 }} formatter={(v) => fmtBRL(v)} />
              <Line type="monotone" dataKey="value" stroke="var(--accent)" strokeWidth={2.5} dot={{ r: 3, fill: "var(--accent)" }} name="Balance" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1.4fr 1fr", gap: 16 }} className="ff-dashboard-grid">
        <div className="ff-card" style={{ padding: "1.25rem" }}>
          <div className="ff-text" style={{ fontWeight: 700, marginBottom: 4 }}>Monthly Comparison</div>
          <div className="ff-muted" style={{ fontSize: "0.8rem", marginBottom: 16 }}>Income vs Expenses by month</div>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={monthlyComparison} margin={{ left: -18, right: 8 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
              <XAxis dataKey="label" tick={{ fontSize: 11, fill: "var(--text-muted)" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: "var(--text-muted)" }} axisLine={false} tickLine={false} width={48} tickFormatter={fmtAxis} />
              <Tooltip contentStyle={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 10, fontSize: 12 }} formatter={(v) => fmtBRL(v)} />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Bar dataKey="income" fill="var(--income)" radius={[4, 4, 0, 0]} name="Income" />
              <Bar dataKey="expense" fill="var(--expense)" radius={[4, 4, 0, 0]} name="Expenses" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="ff-card" style={{ padding: "1.25rem" }}>
          <div className="ff-text" style={{ fontWeight: 700, marginBottom: 12 }}>Top Expenses</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            {topExpenses.map((t, i) => {
              const cat = catMeta(t.category);
              return (
                <div key={t.id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0.5rem 0.2rem" }} className="ff-border-b">
                  <div style={{ display: "flex", alignItems: "center", gap: 8, minWidth: 0 }}>
                    <span className="ff-muted ff-num" style={{ fontSize: "0.75rem", width: 14 }}>{i + 1}</span>
                    <div className="ff-icon-wrap" style={{ background: `${cat.color}1A`, width: 28, height: 28 }}><cat.Icon size={13} color={cat.color} /></div>
                    <span className="ff-text" style={{ fontSize: "0.8rem", fontWeight: 600, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{t.description}</span>
                  </div>
                  <span className="ff-num" style={{ fontWeight: 700, fontSize: "0.8rem", color: "var(--expense)" }}>{fmtBRL(t.amount)}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------- settings -------------------------------- */

function SettingsPage({ theme, setTheme }) {
  const [budgetAlerts, setBudgetAlerts] = useState(true);
  const [goalReminders, setGoalReminders] = useState(true);
  const [weeklySummary, setWeeklySummary] = useState(false);

  return (
    <div className="ff-fade-in" style={{ display: "flex", flexDirection: "column", gap: 16, maxWidth: 640 }}>
      <div className="ff-card" style={{ padding: "1.25rem" }}>
        <div className="ff-text" style={{ fontWeight: 700, marginBottom: 14 }}>Profile</div>
        <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 16 }}>
          <div className="ff-icon-wrap ff-num" style={{ width: 56, height: 56, borderRadius: 16, background: "var(--accent)", color: "#06231C", fontWeight: 700, fontSize: "1.2rem" }}>RA</div>
          <div>
            <div className="ff-text" style={{ fontWeight: 700 }}>Roberto Almeida</div>
            <div className="ff-muted" style={{ fontSize: "0.82rem" }}>roberto.almeida@email.com</div>
          </div>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <div>
            <label className="ff-label">Full name</label>
            <input className="ff-input" defaultValue="Roberto Almeida" />
          </div>
          <div>
            <label className="ff-label">Email</label>
            <input className="ff-input" defaultValue="roberto.almeida@email.com" />
          </div>
        </div>
      </div>

      <div className="ff-card" style={{ padding: "1.25rem" }}>
        <div className="ff-text" style={{ fontWeight: 700, marginBottom: 14 }}>Appearance</div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div>
            <div className="ff-text" style={{ fontSize: "0.88rem", fontWeight: 600 }}>Theme</div>
            <div className="ff-muted" style={{ fontSize: "0.78rem" }}>Choose how FinanceFlow looks on this device</div>
          </div>
          <Segmented
            value={theme}
            onChange={setTheme}
            options={[
              { value: "light", label: "Light" },
              { value: "dark", label: "Dark" },
              { value: "system", label: "System" },
            ]}
          />
        </div>
      </div>

      <div className="ff-card" style={{ padding: "1.25rem" }}>
        <div className="ff-text" style={{ fontWeight: 700, marginBottom: 14 }}>Preferences</div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div>
            <div className="ff-text" style={{ fontSize: "0.88rem", fontWeight: 600 }}>Currency</div>
            <div className="ff-muted" style={{ fontSize: "0.78rem" }}>Used across the whole app</div>
          </div>
          <select className="ff-select" style={{ width: "auto" }} defaultValue="BRL">
            <option value="BRL">BRL — Brazilian Real</option>
          </select>
        </div>
      </div>

      <div className="ff-card" style={{ padding: "1.25rem" }}>
        <div className="ff-text" style={{ fontWeight: 700, marginBottom: 14 }}>Notifications</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          {[
            { label: "Budget alerts", desc: "Get notified when you're close to a budget limit", val: budgetAlerts, set: setBudgetAlerts },
            { label: "Goal reminders", desc: "Periodic reminders about your active goals", val: goalReminders, set: setGoalReminders },
            { label: "Weekly summary", desc: "A recap of your spending every Monday", val: weeklySummary, set: setWeeklySummary },
          ].map((row) => (
            <div key={row.label} style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div>
                <div className="ff-text" style={{ fontSize: "0.85rem", fontWeight: 600 }}>{row.label}</div>
                <div className="ff-muted" style={{ fontSize: "0.78rem" }}>{row.desc}</div>
              </div>
              <Switch on={row.val} onToggle={() => row.set((v) => !v)} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ---------------------------------- app ------------------------------------ */

export default function FinanceFlowApp() {
  const [page, setPage] = useState("dashboard");
  const [transactions, setTransactions] = useState(buildSeed());
  const [budgets] = useState(SEED_BUDGETS);
  const [goals, setGoals] = useState(SEED_GOALS);
  const [period, setPeriod] = useState("30d");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState(null);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [toasts, setToasts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const [themePref, setThemePref] = useState("system");
  const [systemDark, setSystemDark] = useState(true);

  useEffect(() => {
    const t = setTimeout(() => setIsLoading(false), 650);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    try {
      const mq = window.matchMedia("(prefers-color-scheme: dark)");
      setSystemDark(mq.matches);
      const handler = (e) => setSystemDark(e.matches);
      mq.addEventListener ? mq.addEventListener("change", handler) : mq.addListener(handler);
      return () => (mq.removeEventListener ? mq.removeEventListener("change", handler) : mq.removeListener(handler));
    } catch (e) { /* no-op */ }
  }, []);

  const isDark = themePref === "system" ? systemDark : themePref === "dark";

  function pushToast(message, tone = "success") {
    const id = Date.now();
    setToasts((t) => [...t, { id, message, tone }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 2800);
  }

  function handleSaveTransaction(tx) {
    setTransactions((prev) => {
      const exists = prev.find((p) => p.id === tx.id);
      const next = exists ? prev.map((p) => (p.id === tx.id ? tx : p)) : [tx, ...prev];
      return [...next].sort((a, b) => b.date - a.date);
    });
    pushToast(editingTransaction ? "Transaction updated" : "Transaction added");
    setModalOpen(false);
    setEditingTransaction(null);
  }

  function handleDeleteTransaction(id) {
    setTransactions((prev) => prev.filter((t) => t.id !== id));
    pushToast("Transaction deleted", "danger");
  }

  function handleAddGoal(g) {
    setGoals((prev) => [...prev, g]);
    pushToast("Goal created");
  }
  function handleEditGoal(g) {
    setGoals((prev) => prev.map((p) => (p.id === g.id ? g : p)));
    pushToast("Goal updated");
  }
  function handleDeleteGoal(id) {
    setGoals((prev) => prev.filter((g) => g.id !== id));
    pushToast("Goal deleted", "danger");
  }

  const now = new Date();
  const budgetNotifications = budgets
    .map((b) => {
      const spent = transactions.filter((t) => t.type === "expense" && t.category === b.category && sameMonth(t.date, now)).reduce((s, t) => s + t.amount, 0);
      const pct = (spent / b.limit) * 100;
      if (pct >= 100) return `You've gone over your ${b.category} budget.`;
      if (pct >= 90) return `You're close to your ${b.category} budget.`;
      return null;
    })
    .filter(Boolean);

  const pageMeta = {
    dashboard: { title: `${new Date().getHours() < 12 ? "Good morning" : new Date().getHours() < 18 ? "Good afternoon" : "Good evening"}, Roberto.`, subtitle: "Here's your financial overview." },
    transactions: { title: "Transactions", subtitle: "Search, filter and manage every transaction." },
    budgets: { title: "Budgets", subtitle: "Track your monthly spending limits by category." },
    goals: { title: "Goals", subtitle: "Set targets and watch your progress grow." },
    analytics: { title: "Analytics", subtitle: "A deeper look at your financial trends." },
    settings: { title: "Settings", subtitle: "Manage your profile and preferences." },
  }[page];

  return (
    <div className={`ff-root ${isDark ? "dark" : "light"} ff-scrollbar`}>
      <style>{STYLES}</style>
      <style>{`
        .ff-layout { display: flex; min-height: 100vh; }
        .ff-sidebar { width: 240px; flex-shrink: 0; }
        .ff-main { flex: 1; min-width: 0; padding: 1.5rem clamp(1rem, 3vw, 2.5rem); }
        [data-mobile-menu] { display: none; }
        @media (max-width: 860px) {
          .ff-sidebar { display: none; }
          [data-mobile-menu] { display: inline-flex !important; }
          .ff-dashboard-grid { grid-template-columns: 1fr !important; }
          .ff-transactions-head { display: none !important; }
          .ff-transactions-row { grid-template-columns: 1fr auto !important; }
          .ff-transactions-row > span:not(:first-child):not(:last-child) { display: none !important; }
        }
        .ff-mobile-drawer {
          position: fixed; top: 0; left: 0; bottom: 0; width: 260px; z-index: 60;
          transform: translateX(-100%); transition: transform .2s ease;
        }
        .ff-mobile-drawer.open { transform: translateX(0); }
        .ff-mobile-backdrop { position: fixed; inset: 0; background: rgba(0,0,0,0.5); z-index: 55; }
      `}</style>

      <div className="ff-layout">
        <div className="ff-sidebar">
          <SidebarContent page={page} setPage={setPage} />
        </div>

        {mobileNavOpen && (
          <div className="ff-mobile-backdrop" onClick={() => setMobileNavOpen(false)}>
            <div className={`ff-mobile-drawer open ff-sidebar`} onClick={(e) => e.stopPropagation()}>
              <SidebarContent page={page} setPage={setPage} closeMobile={() => setMobileNavOpen(false)} />
            </div>
          </div>
        )}

        <div className="ff-main">
          <TopBar
            title={pageMeta.title}
            subtitle={pageMeta.subtitle}
            onOpenMenu={() => setMobileNavOpen(true)}
            onAdd={() => { setEditingTransaction(null); setModalOpen(true); }}
            notifications={budgetNotifications}
            theme={isDark ? "dark" : "light"}
            setTheme={setThemePref}
          />

          {page === "dashboard" && (
            <DashboardPage transactions={transactions} budgets={budgets} goals={goals} period={period} setPeriod={setPeriod} isLoading={isLoading} />
          )}
          {page === "transactions" && (
            <TransactionsPage
              transactions={transactions}
              onEdit={(t) => { setEditingTransaction(t); setModalOpen(true); }}
              onDelete={handleDeleteTransaction}
            />
          )}
          {page === "budgets" && <BudgetsPage transactions={transactions} budgets={budgets} />}
          {page === "goals" && <GoalsPage goals={goals} onAdd={handleAddGoal} onEdit={handleEditGoal} onDelete={handleDeleteGoal} />}
          {page === "analytics" && <AnalyticsPage transactions={transactions} />}
          {page === "settings" && <SettingsPage theme={themePref} setTheme={setThemePref} />}
        </div>
      </div>

      {modalOpen && (
        <TransactionModal
          initial={editingTransaction}
          onClose={() => { setModalOpen(false); setEditingTransaction(null); }}
          onSave={handleSaveTransaction}
        />
      )}

      <div style={{ position: "fixed", bottom: 20, right: 20, display: "flex", flexDirection: "column", gap: 8, zIndex: 100 }}>
        {toasts.map((t) => (
          <div key={t.id} className="ff-toast ff-fade-in">
            <div className="ff-icon-wrap" style={{ width: 24, height: 24, borderRadius: 7, background: t.tone === "danger" ? "var(--expense-soft)" : "var(--accent-soft)" }}>
              {t.tone === "danger" ? <Trash2 size={12} color="var(--expense)" /> : <Check size={12} color="var(--accent)" />}
            </div>
            <span className="ff-text">{t.message}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
