import type { Transaction, CurrencyCode } from "../types";
import { CURRENCIES } from "../types";
import commonData from "../data/common.json";

// ── Currency formatting ───────────────────────────────────────────────────
export function formatCurrency(amount: number, currency: CurrencyCode = "USD"): string {
  const def = CURRENCIES[currency] ?? CURRENCIES.USD;
  return new Intl.NumberFormat(def.locale, {
    style: "currency",
    currency: def.code,
    minimumFractionDigits: def.code === "JPY" ? 0 : 2,
    maximumFractionDigits: def.code === "JPY" ? 0 : 2,
  }).format(amount);
}

// ── Date formatting ───────────────────────────────────────────────────────
export function formatDate(dateString: string): string {
  return new Date(dateString).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

// ── Aggregation helpers ───────────────────────────────────────────────────
export function getTotalBalance(transactions: Transaction[]): number {
  return transactions.reduce(
    (acc, t) => (t.type === "income" ? acc + t.amount : acc - t.amount),
    0
  );
}

export function getTotalIncome(transactions: Transaction[]): number {
  return transactions.filter((t) => t.type === "income").reduce((a, t) => a + t.amount, 0);
}

export function getTotalExpenses(transactions: Transaction[]): number {
  return transactions.filter((t) => t.type === "expense").reduce((a, t) => a + t.amount, 0);
}

export function getCategoryBreakdown(transactions: Transaction[]) {
  const expenses = transactions.filter((t) => t.type === "expense");
  const map: Record<string, number> = {};
  expenses.forEach((t) => { map[t.category] = (map[t.category] || 0) + t.amount; });
  const colors = commonData.categoryColors as Record<string, string>;
  return Object.entries(map)
    .map(([category, amount]) => ({ category, amount, color: colors[category] ?? "#94a3b8" }))
    .sort((a, b) => b.amount - a.amount);
}

export function getHighestSpendingCategory(transactions: Transaction[]): string {
  const breakdown = getCategoryBreakdown(transactions);
  return breakdown.length > 0 ? breakdown[0].category : "N/A";
}

/** Monthly chart data for a specific year */
export function getMonthlyData(transactions: Transaction[], year: number) {
  const months = [
    "Jan", "Feb", "Mar", "Apr", "May", "Jun",
    "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"
  ];

  const map = months.reduce((acc, m) => {
    acc[m] = { income: 0, expenses: 0 };
    return acc;
  }, {} as Record<string, { income: number; expenses: number }>);

  transactions.forEach((t) => {
    const d = new Date(t.date);
    if (d.getFullYear() !== year) return;
    const monthLabel = months[d.getMonth()];
    if (t.type === "income") map[monthLabel].income += t.amount;
    else map[monthLabel].expenses += t.amount;
  });

  return months.map((m) => ({
    month: m,
    ...map[m],
    balance: map[m].income - map[m].expenses,
  }));
}

/** Daily spending breakdown by category for a given month/year */
export function getDailyInsightData(transactions: Transaction[], month: number, year: number) {
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const expenses = transactions.filter((t) => {
    const d = new Date(t.date);
    return t.type === "expense" && d.getMonth() === month && d.getFullYear() === year;
  });

  const categories = Array.from(new Set(expenses.map((e) => e.category)));

  return Array.from({ length: daysInMonth }, (_, i) => {
    const day = i + 1;
    const obj: Record<string, number> = { day };
    categories.forEach((cat) => { obj[cat] = 0; });
    expenses
      .filter((e) => new Date(e.date).getDate() === day)
      .forEach((e) => { obj[e.category] = (obj[e.category] || 0) + e.amount; });
    return obj;
  });
}

// ── Export helpers ────────────────────────────────────────────────────────

/** Legacy simple CSV export (used by TransactionTable). */
export function exportToCSV(transactions: Transaction[], filename = "transactions") {
  const headers = ["Date", "Description", "Category", "Type", "Amount"];
  const rows = transactions.map((t) => [
    t.date,
    `"${t.description.replace(/"/g, '""')}"`,
    t.category,
    t.type,
    t.amount.toFixed(2),
  ]);
  const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
  downloadBlob(new Blob([csv], { type: "text/csv;charset=utf-8;" }), `${filename}.csv`);
}

/** Legacy simple JSON export (used by TransactionTable). */
export function exportToJSON(transactions: Transaction[], filename = "transactions") {
  const json = JSON.stringify(transactions, null, 2);
  downloadBlob(new Blob([json], { type: "application/json" }), `${filename}.json`);
}

// ── CA-grade Monthly Exports (Dashboard / Transactions) ──────────────────

const FULL_MONTHS = [
  "January","February","March","April","May","June",
  "July","August","September","October","November","December",
];

interface MonthlySummary {
  totalIncome: number;
  totalExpenses: number;
  balance: number;
  dailyAvgSpend: number;
}

/**
 * CA-grade monthly CSV export.
 * Includes summary block + transaction rows — accountant-ready.
 */
export function exportMonthlyCSV(
  transactions: Transaction[],
  year: number,
  month: number,
  summary: MonthlySummary
) {
  const label = `${FULL_MONTHS[month]} ${year}`;
  const rows = [
    `# ${label} – Financial Summary`,
    "Metric,Value",
    `Total Income,${summary.totalIncome.toFixed(2)}`,
    `Total Expenses,${summary.totalExpenses.toFixed(2)}`,
    `Balance,${summary.balance.toFixed(2)}`,
    `Daily Avg Spend,${summary.dailyAvgSpend.toFixed(2)}`,
    "",
    "# Transactions",
    "Date,Type,Category,Description,Amount",
    ...transactions.map((t) =>
      [
        t.date,
        t.type,
        t.category,
        `"${t.description.replace(/"/g, '""')}"`,
        t.amount.toFixed(2),
      ].join(",")
    ),
  ];
  downloadBlob(
    new Blob([rows.join("\n")], { type: "text/csv;charset=utf-8;" }),
    `Verdant_${FULL_MONTHS[month]}_${year}.csv`
  );
}

/**
 * CA-grade monthly JSON export.
 * Structured as: month metadata + summary object + transactions array.
 */
export function exportMonthlyJSON(
  transactions: Transaction[],
  year: number,
  month: number,
  summary: MonthlySummary
) {
  const data = {
    month: FULL_MONTHS[month],
    year,
    summary: {
      totalIncome: summary.totalIncome,
      totalExpenses: summary.totalExpenses,
      balance: summary.balance,
      dailyAvgSpend: parseFloat(summary.dailyAvgSpend.toFixed(2)),
    },
    transactions,
  };
  downloadBlob(
    new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }),
    `Verdant_${FULL_MONTHS[month]}_${year}.json`
  );
}

// ── CA-grade Yearly Exports (Insights) ───────────────────────────────────

interface YearlySummary {
  annualIncome: number;
  annualExpenses: number;
  annualSavings: number;
  savingsRate: number;
}

/**
 * CA-grade yearly CSV export.
 * Three structured sections: Summary, Monthly Trend, Category Breakdown.
 */
export function exportYearlyCSV(
  year: number,
  summary: YearlySummary,
  categoryBreakdown: Array<{ category: string; amount: number }>,
  monthlyTrend: Array<{ month: string; income: number; expenses: number; balance: number }>
) {
  const rows = [
    `# ${year} Annual Financial Report`,
    "",
    "## Summary",
    "Metric,Value",
    `Annual Income,${summary.annualIncome.toFixed(2)}`,
    `Annual Expenses,${summary.annualExpenses.toFixed(2)}`,
    `Annual Savings,${summary.annualSavings.toFixed(2)}`,
    `Savings Rate,${summary.savingsRate.toFixed(2)}%`,
    "",
    "## Monthly Trend",
    "Month,Income,Expenses,Savings",
    ...monthlyTrend.map(
      (m) =>
        `${m.month},${m.income.toFixed(2)},${m.expenses.toFixed(2)},${m.balance.toFixed(2)}`
    ),
    "",
    "## Category Breakdown",
    "Category,Total Spend",
    ...categoryBreakdown.map((c) => `${c.category},${c.amount.toFixed(2)}`),
  ];
  downloadBlob(
    new Blob([rows.join("\n")], { type: "text/csv;charset=utf-8;" }),
    `Verdant_Insights_${year}.csv`
  );
}

/**
 * CA-grade yearly JSON export.
 * Structured as: year + summary + categoryBreakdown + monthlyTrend.
 */
export function exportYearlyJSON(
  year: number,
  summary: YearlySummary,
  categoryBreakdown: Array<{ category: string; amount: number }>,
  monthlyTrend: Array<{ month: string; income: number; expenses: number; balance: number }>
) {
  const data = {
    year,
    summary: {
      annualIncome: summary.annualIncome,
      annualExpenses: summary.annualExpenses,
      annualSavings: summary.annualSavings,
      savingsRate: parseFloat(summary.savingsRate.toFixed(2)),
    },
    categoryBreakdown,
    monthlyTrend,
  };
  downloadBlob(
    new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }),
    `Verdant_Insights_${year}.json`
  );
}

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

// ── Misc ─────────────────────────────────────────────────────────────────
export function cn(...classes: (string | undefined | null | false)[]): string {
  return classes.filter(Boolean).join(" ");
}
