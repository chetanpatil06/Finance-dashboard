import React from "react";
import { motion } from "framer-motion";
import { useStore, budgetKey } from "../store/useStore";
import SummaryCards from "../components/dashboard/SummaryCards";
import TrendChart from "../components/dashboard/TrendChart";
import BreakdownChart from "../components/dashboard/BreakdownChart";
import DailyInsightChart from "../components/dashboard/DailyInsightChart";
import {
  filterByMonth,
  getMonthlyIncome,
  getMonthlyExpenses,
  getMonthlyBalance,
  getDailyAvgSpend,
  getMonthlyBreakdown,
} from "../utils/calculations/monthly";
import { getYearlyMonthlyData } from "../utils/calculations/yearly";
import { formatCurrency, formatDate } from "../utils";
import { ArrowUp, ArrowDown, ReceiptText } from "lucide-react";

const MONTHS = [
  "January","February","March","April","May","June",
  "July","August","September","October","November","December",
];

const Dashboard: React.FC = () => {
  const { transactions, selectedYear, selectedMonth, currency, monthlyBudgets } = useStore();

  // ── Monthly-scoped data (STRICTLY this month only) ──────────────────────
  const income = React.useMemo(
    () => getMonthlyIncome(transactions, selectedYear, selectedMonth),
    [transactions, selectedYear, selectedMonth]
  );
  const expenses = React.useMemo(
    () => getMonthlyExpenses(transactions, selectedYear, selectedMonth),
    [transactions, selectedYear, selectedMonth]
  );
  const balance = React.useMemo(
    () => getMonthlyBalance(transactions, selectedYear, selectedMonth),
    [transactions, selectedYear, selectedMonth]
  );

  // Daily avg uses days elapsed, not full month length
  const dailyAvgSpend = React.useMemo(
    () => getDailyAvgSpend(transactions, selectedYear, selectedMonth),
    [transactions, selectedYear, selectedMonth]
  );

  const breakdown = React.useMemo(
    () => getMonthlyBreakdown(transactions, selectedYear, selectedMonth),
    [transactions, selectedYear, selectedMonth]
  );

  const budget = monthlyBudgets[budgetKey(selectedYear, selectedMonth)];

  // ── Trend chart uses yearly monthly aggregates (read-only, not filtered) ─
  const monthlyData = React.useMemo(
    () => getYearlyMonthlyData(transactions, selectedYear),
    [transactions, selectedYear]
  );

  // ── Daily insight chart (month-scoped via filterByMonth) ─────────────────
  const dailyInsightData = React.useMemo(() => {
    const daysInMonth = new Date(selectedYear, selectedMonth + 1, 0).getDate();
    const monthTxns = filterByMonth(transactions, selectedYear, selectedMonth).filter(
      (t) => t.type === "expense"
    );
    const categories = Array.from(new Set(monthTxns.map((e) => e.category)));
    return Array.from({ length: daysInMonth }, (_, i) => {
      const day = i + 1;
      const obj: Record<string, number> = { day };
      categories.forEach((cat) => { obj[cat] = 0; });
      monthTxns
        .filter((e) => new Date(e.date).getDate() === day)
        .forEach((e) => { obj[e.category] = (obj[e.category] || 0) + e.amount; });
      return obj;
    });
  }, [transactions, selectedMonth, selectedYear]);

  // ── Recent 6 transactions for this month ────────────────────────────────
  const recent = React.useMemo(
    () =>
      filterByMonth(transactions, selectedYear, selectedMonth)
        .slice()
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
        .slice(0, 6),
    [transactions, selectedYear, selectedMonth]
  );

  const fmt = (v: number) => formatCurrency(v, currency);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
      className="space-y-6"
    >
      {/* Header */}
      <div className="flex flex-col gap-1">
        <h2 className="text-xl font-bold tracking-tight text-foreground">
          {MONTHS[selectedMonth]} {selectedYear}
        </h2>
        <p className="text-sm text-muted-foreground">Financial summary for the selected period</p>
      </div>

      {/* Row 1 — Summary cards (monthly figures only) */}
      <SummaryCards
        balance={balance}
        income={income}
        expenses={expenses}
        monthlyAvgBalance={dailyAvgSpend}
        selectedYear={selectedYear}
        currency={currency}
        budget={budget}
      />

      {/* Row 2 — Daily spending insights (full width) */}
      <DailyInsightChart
        data={dailyInsightData}
        title={`${MONTHS[selectedMonth]} Daily Spending`}
      />

      {/* Row 3 — Trend (yearly context) + Breakdown (monthly) */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <TrendChart data={monthlyData} />
        </div>
        <div className="lg:col-span-2">
          <BreakdownChart data={breakdown} />
        </div>
      </div>

      {/* Row 4 — Recent Transactions */}
      <div className="glass-card rounded-xl">
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <div className="flex items-center gap-2">
            <ReceiptText className="h-4 w-4 text-muted-foreground" />
            <h3 className="text-sm font-semibold text-foreground">Recent Transactions</h3>
          </div>
          <span className="text-xs text-muted-foreground">{recent.length} this period</span>
        </div>

        {recent.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <ReceiptText className="mb-3 h-10 w-10 text-muted-foreground/30" />
            <p className="text-sm text-muted-foreground">
              No transactions for {MONTHS[selectedMonth]} {selectedYear}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-border/60">
            {recent.map((tx) => (
              <div
                key={tx.id}
                className="flex items-center justify-between px-5 py-3 hover:bg-accent/50 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full ${
                      tx.type === "income"
                        ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                        : "bg-rose-500/10 text-rose-600 dark:text-rose-400"
                    }`}
                  >
                    {tx.type === "income" ? (
                      <ArrowUp className="h-3.5 w-3.5" />
                    ) : (
                      <ArrowDown className="h-3.5 w-3.5" />
                    )}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-foreground leading-tight">
                      {tx.description}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {tx.category} · {formatDate(tx.date)}
                    </p>
                  </div>
                </div>
                <span
                  className={`text-sm font-semibold tabular-nums ${
                    tx.type === "income"
                      ? "text-emerald-600 dark:text-emerald-400"
                      : "text-rose-600 dark:text-rose-400"
                  }`}
                >
                  {tx.type === "income" ? "+" : "−"}{fmt(tx.amount)}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </motion.div>
  );
};

export default Dashboard;
