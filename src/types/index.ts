export type TransactionType = "income" | "expense";

export type Category =
  | "Food & Dining"
  | "Housing & Rent"
  | "Transportation"
  | "Healthcare"
  | "Entertainment"
  | "Shopping"
  | "Utilities"
  | "Education"
  | "Travel"
  | "Investments"
  | "Salary"
  | "Freelance"
  | "Other";

export interface Transaction {
  id: string;
  date: string;
  description: string;
  category: Category;
  type: TransactionType;
  amount: number;
}

export interface ChartDataPoint {
  month: string;
  income: number;
  expenses: number;
  balance: number;
}

export interface CategoryBreakdown {
  category: Category;
  amount: number;
  color: string;
}

export type UserRole = "admin" | "viewer";
export type Theme = "light" | "dark" | "system";

export interface FilterState {
  type: TransactionType | "all";
  category: Category | "all";
  searchQuery: string;
  sortBy: "date" | "amount";
  sortOrder: "asc" | "desc";
}

// ── Currency ──────────────────────────────────────────────────────────
export type CurrencyCode = "USD" | "EUR" | "GBP" | "INR" | "JPY" | "CAD" | "AUD";

export interface CurrencyDef {
  code: CurrencyCode;
  symbol: string;
  label: string;
  locale: string;
}

export const CURRENCIES: Record<CurrencyCode, CurrencyDef> = {
  USD: { code: "USD", symbol: "$",  label: "US Dollar",        locale: "en-US" },
  EUR: { code: "EUR", symbol: "€",  label: "Euro",             locale: "de-DE" },
  GBP: { code: "GBP", symbol: "£",  label: "British Pound",    locale: "en-GB" },
  INR: { code: "INR", symbol: "₹",  label: "Indian Rupee",     locale: "en-IN" },
  JPY: { code: "JPY", symbol: "¥",  label: "Japanese Yen",     locale: "ja-JP" },
  CAD: { code: "CAD", symbol: "C$", label: "Canadian Dollar",  locale: "en-CA" },
  AUD: { code: "AUD", symbol: "A$", label: "Australian Dollar",locale: "en-AU" },
};

// ── Monthly Budget ─────────────────────────────────────────────────────
// Key format: "YYYY-M" (e.g. "2026-3" for March 2026)
export type MonthlyBudgets = Record<string, number>;

// ── Ledger (Borrow / Lend) ─────────────────────────────────────────────
export type LedgerType = "borrow" | "lend";

export interface LedgerEntry {
  id: string;
  /** "borrow" = someone lent YOU money (you owe them)
   *  "lend"   = you lent THEM money (they owe you)   */
  type: LedgerType;
  personName: string;
  personPhone?: string;
  amount: number;
  reason: string;
  /** Date money was given / received */
  date: string;
  expectedReturnDate?: string;
  isSettled: boolean;
  settledDate?: string;
  notes?: string;
}
