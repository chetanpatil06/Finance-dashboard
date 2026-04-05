/**
 * Yearly calculation utilities — STRICTLY for Insights (full selected year).
 * All functions derive values from the complete year dataset.
 * Never filter by month here. Never mix with monthly logic.
 */

import type { Transaction } from "../../types";
import commonData from "../../data/common.json";

const MONTH_LABELS = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

/** Filter transactions to a specific year. */
export function filterByYear(transactions: Transaction[], year: number): Transaction[] {
  return transactions.filter((t) => new Date(t.date).getFullYear() === year);
}

/** Annual income — sum of all income transactions in the year. */
export function getAnnualIncome(transactions: Transaction[], year: number): number {
  return filterByYear(transactions, year)
    .filter((t) => t.type === "income")
    .reduce((sum, t) => sum + t.amount, 0);
}

/** Annual expenses — sum of all expense transactions in the year. */
export function getAnnualExpenses(transactions: Transaction[], year: number): number {
  return filterByYear(transactions, year)
    .filter((t) => t.type === "expense")
    .reduce((sum, t) => sum + t.amount, 0);
}

/** Annual savings = income − expenses. */
export function getAnnualSavings(transactions: Transaction[], year: number): number {
  return getAnnualIncome(transactions, year) - getAnnualExpenses(transactions, year);
}

/** Savings rate as a percentage of annual income. */
export function getSavingsRate(transactions: Transaction[], year: number): number {
  const income = getAnnualIncome(transactions, year);
  if (income === 0) return 0;
  return (getAnnualSavings(transactions, year) / income) * 100;
}

/**
 * Monthly average spend = annualExpenses / 12.
 * Always divides by 12 (CA-grade: full-year normalised average),
 * not by the count of active months.
 */
export function getMonthlyAvgSpend(transactions: Transaction[], year: number): number {
  return getAnnualExpenses(transactions, year) / 12;
}

/** Category breakdown for all expense transactions in the year, sorted desc. */
export function getYearlyBreakdown(transactions: Transaction[], year: number) {
  const colors = commonData.categoryColors as Record<string, string>;
  const yearlyExpenses = filterByYear(transactions, year).filter(
    (t) => t.type === "expense"
  );
  const map: Record<string, number> = {};
  yearlyExpenses.forEach((t) => {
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

/** Name of the highest-spend category for the year. */
export function getHighestYearlyCategory(transactions: Transaction[], year: number): string {
  const breakdown = getYearlyBreakdown(transactions, year);
  return breakdown.length > 0 ? breakdown[0].category : "N/A";
}

/**
 * 12-month breakdown for bar/line charts.
 * Returns an entry for every month (even if zero), always from the full year dataset.
 */
export function getYearlyMonthlyData(transactions: Transaction[], year: number) {
  const map = MONTH_LABELS.reduce(
    (acc, m) => { acc[m] = { income: 0, expenses: 0 }; return acc; },
    {} as Record<string, { income: number; expenses: number }>
  );

  filterByYear(transactions, year).forEach((t) => {
    const label = MONTH_LABELS[new Date(t.date).getMonth()];
    if (t.type === "income") map[label].income += t.amount;
    else map[label].expenses += t.amount;
  });

  return MONTH_LABELS.map((m) => ({
    month: m,
    income: map[m].income,
    expenses: map[m].expenses,
    balance: map[m].income - map[m].expenses,
  }));
}
