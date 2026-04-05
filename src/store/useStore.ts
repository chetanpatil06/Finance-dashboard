import { create } from "zustand";
import { persist } from "zustand/middleware";
import type {
  Transaction,
  UserRole,
  FilterState,
  Category,
  TransactionType,
  Theme,
  CurrencyCode,
  MonthlyBudgets,
  LedgerEntry,
} from "../types";
import commonData from "../data/common.json";

const baseTransactions: Transaction[] = (commonData.transactions as any[]).map(
  (t) => ({ ...t, category: t.category as Category, type: t.type as TransactionType })
);

// Duplicate Jan-2024 data into Mar-2026 for demo richness
const march2026Transactions = baseTransactions
  .filter((t) => t.date.startsWith("2024-01"))
  .map((t) => ({
    ...t,
    id: `m26-${t.id}`,
    date: t.date.replace("2024-01", "2026-03"),
  }));

const initialTransactions = [...baseTransactions, ...march2026Transactions];

// ── Store shape ──────────────────────────────────────────────────────────
interface StoreState {
  transactions: Transaction[];
  role: UserRole;
  filters: FilterState;
  theme: Theme;
  currency: CurrencyCode;
  selectedYear: number;
  selectedMonth: number; // 0-11
  monthlyBudgets: MonthlyBudgets;
  ledgerEntries: LedgerEntry[];

  // Transaction actions
  addTransaction: (t: Omit<Transaction, "id">) => void;
  updateTransaction: (id: string, t: Partial<Omit<Transaction, "id">>) => void;
  deleteTransaction: (id: string) => void;

  // Filter actions
  setFilterType: (type: TransactionType | "all") => void;
  setFilterCategory: (category: Category | "all") => void;
  setSearchQuery: (query: string) => void;
  setSortBy: (sortBy: "date" | "amount") => void;
  setSortOrder: (sortOrder: "asc" | "desc") => void;
  resetFilters: () => void;

  // UI / prefs
  setRole: (role: UserRole) => void;
  setTheme: (theme: Theme) => void;
  setCurrency: (currency: CurrencyCode) => void;
  setSelectedYear: (year: number) => void;
  setSelectedMonth: (month: number) => void;

  // Monthly budget
  setMonthlyBudget: (year: number, month: number, amount: number) => void;
  clearMonthlyBudget: (year: number, month: number) => void;

  // Ledger (borrow / lend)
  addLedgerEntry: (entry: Omit<LedgerEntry, "id">) => void;
  updateLedgerEntry: (id: string, entry: Partial<Omit<LedgerEntry, "id">>) => void;
  deleteLedgerEntry: (id: string) => void;
  settleLedgerEntry: (id: string) => void;
}

const defaultFilters: FilterState = {
  type: "all",
  category: "all",
  searchQuery: "",
  sortBy: "date",
  sortOrder: "desc",
};

const applyTheme = (theme: Theme) => {
  if (typeof window === "undefined") return;
  const root = window.document.documentElement;
  root.classList.remove("light", "dark");
  const effective =
    theme === "system"
      ? window.matchMedia("(prefers-color-scheme: dark)").matches
        ? "dark"
        : "light"
      : theme;
  root.classList.add(effective);
};

/** Budget key: "YYYY-M" (month is 0-based integer → matches selectedMonth) */
export const budgetKey = (year: number, month: number) => `${year}-${month}`;

export const useStore = create<StoreState>()(
  persist(
    (set) => ({
      transactions: initialTransactions,
      role: "admin",
      filters: defaultFilters,
      theme: "system",
      currency: "USD",
      selectedYear: new Date().getFullYear(),
      selectedMonth: new Date().getMonth(),
      monthlyBudgets: {},
      ledgerEntries: [],

      // ── Transactions ─────────────────────────────────────────────────
      addTransaction: (transaction) =>
        set((s) => ({
          transactions: [{ ...transaction, id: `t${Date.now()}` }, ...s.transactions],
        })),

      updateTransaction: (id, transaction) =>
        set((s) => ({
          transactions: s.transactions.map((t) => (t.id === id ? { ...t, ...transaction } : t)),
        })),

      deleteTransaction: (id) =>
        set((s) => ({ transactions: s.transactions.filter((t) => t.id !== id) })),

      // ── Filters ──────────────────────────────────────────────────────
      setFilterType: (type) => set((s) => ({ filters: { ...s.filters, type } })),
      setFilterCategory: (category) => set((s) => ({ filters: { ...s.filters, category } })),
      setSearchQuery: (searchQuery) => set((s) => ({ filters: { ...s.filters, searchQuery } })),
      setSortBy: (sortBy) => set((s) => ({ filters: { ...s.filters, sortBy } })),
      setSortOrder: (sortOrder) => set((s) => ({ filters: { ...s.filters, sortOrder } })),
      resetFilters: () => set({ filters: defaultFilters }),

      // ── UI prefs ─────────────────────────────────────────────────────
      setRole: (role) => set({ role }),
      setTheme: (theme) => { applyTheme(theme); set({ theme }); },
      setCurrency: (currency) => set({ currency }),
      setSelectedYear: (selectedYear) => set({ selectedYear }),
      setSelectedMonth: (selectedMonth) => set({ selectedMonth }),

      // ── Budget ───────────────────────────────────────────────────────
      setMonthlyBudget: (year, month, amount) =>
        set((s) => ({
          monthlyBudgets: { ...s.monthlyBudgets, [budgetKey(year, month)]: amount },
        })),

      clearMonthlyBudget: (year, month) =>
        set((s) => {
          const next = { ...s.monthlyBudgets };
          delete next[budgetKey(year, month)];
          return { monthlyBudgets: next };
        }),

      // ── Ledger ───────────────────────────────────────────────────────
      addLedgerEntry: (entry) =>
        set((s) => ({
          ledgerEntries: [{ ...entry, id: `le${Date.now()}` }, ...s.ledgerEntries],
        })),

      updateLedgerEntry: (id, entry) =>
        set((s) => ({
          ledgerEntries: s.ledgerEntries.map((e) => (e.id === id ? { ...e, ...entry } : e)),
        })),

      deleteLedgerEntry: (id) =>
        set((s) => ({ ledgerEntries: s.ledgerEntries.filter((e) => e.id !== id) })),

      settleLedgerEntry: (id) =>
        set((s) => ({
          ledgerEntries: s.ledgerEntries.map((e) =>
            e.id === id
              ? { ...e, isSettled: true, settledDate: new Date().toISOString().split("T")[0] }
              : e
          ),
        })),
    }),
    {
      name: "verdant-storage-v2",
      onRehydrateStorage: () => (state) => {
        if (state) {
          applyTheme(state.theme);
          // Seed March 2026 demo data if missing
          const hasMarch2026 = state.transactions?.some((t) => t.id.startsWith("m26-"));
          if (!hasMarch2026 && state.transactions) {
            state.transactions = [...state.transactions, ...march2026Transactions];
          }
        }
      },
      partialize: (s) => ({
        transactions: s.transactions,
        role: s.role,
        theme: s.theme,
        currency: s.currency,
        selectedYear: s.selectedYear,
        selectedMonth: s.selectedMonth,
        monthlyBudgets: s.monthlyBudgets,
        ledgerEntries: s.ledgerEntries,
      }),
    }
  )
);
