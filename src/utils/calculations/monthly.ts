/**
 * Monthly calculation utilities — STRICTLY for Dashboard (selected month only).
 * All functions take base transactions from the global store and derive values
 * for the given year+month. Never mix with yearly logic.
 */

import type { Transaction } from "../../types";
import commonData from "../../data/common.json";

/** Filter transactions to a specific month/year. */
export function filterByMonth(
  transactions: Transaction[],
  year: number,
  month: number // 0-indexed
): Transaction[] {
  return transactions.filter((t) => {
    const d = new Date(t.date);
    return d.getFullYear() === year && d.getMonth() === month;
  });
}

/** Total income for the selected month. */
export function getMonthlyIncome(
  transactions: Transaction[],
  year: number,
  month: number
): number {
  return filterByMonth(transactions, year, month)
    .filter((t) => t.type === "income")
    .reduce((sum, t) => sum + t.amount, 0);
}

/** Total expenses for the selected month. */
export function getMonthlyExpenses(
  transactions: Transaction[],
  year: number,
  month: number
): number {
  return filterByMonth(transactions, year, month)
    .filter((t) => t.type === "expense")
    .reduce((sum, t) => sum + t.amount, 0);
}

/** Net balance (income − expenses) for the selected month. */
export function getMonthlyBalance(
  transactions: Transaction[],
  year: number,
  month: number
): number {
  return (
    getMonthlyIncome(transactions, year, month) -
    getMonthlyExpenses(transactions, year, month)
  );
}

/**
 * Daily average spend — divides by days ELAPSED so far this month
 * (not total days in month), giving a real-time burn rate.
 * For past months, uses the full month length.
 */
export function getDailyAvgSpend(
  transactions: Transaction[],
  year: number,
  month: number
): number {
  const expenses = getMonthlyExpenses(transactions, year, month);
  if (expenses === 0) return 0;

  const now = new Date();
  const isCurrentMonth = now.getFullYear() === year && now.getMonth() === month;
  const isFutureMonth =
    year > now.getFullYear() ||
    (year === now.getFullYear() && month > now.getMonth());

  let daysElapsed: number;
  if (isCurrentMonth) {
    daysElapsed = now.getDate(); // days so far this month (1-based)
  } else if (isFutureMonth) {
    daysElapsed = 1;
  } else {
    // Past month — full month length
    daysElapsed = new Date(year, month + 1, 0).getDate();
  }

  return daysElapsed > 0 ? expenses / daysElapsed : 0;
}

/** Category breakdown for expense transactions in the selected month. */
export function getMonthlyBreakdown(
  transactions: Transaction[],
  year: number,
  month: number
) {
  const colors = commonData.categoryColors as Record<string, string>;
  const monthlyExpenses = filterByMonth(transactions, year, month).filter(
    (t) => t.type === "expense"
  );
  const map: Record<string, number> = {};
  monthlyExpenses.forEach((t) => {
    map[t.category] = (map[t.category] || 0) + t.amount;
  });
  return Object.entries(map)
    .map(([category, amount]) => ({
      category,
      amount,
      color: colors[category] ?? "#94a3b8",
    }))
    .sort((a, b) => b.amount - a.amount);
}
