import React from "react";
import { motion, type Variants } from "framer-motion";
import { TrendingUp, TrendingDown, Wallet, CalendarRange, Target } from "lucide-react";
import { formatCurrency } from "../../../utils";
import type { CurrencyCode } from "../../../types";

interface SummaryCardsProps {
  balance: number;
  income: number;
  expenses: number;
  monthlyAvgBalance: number;
  selectedYear: number;
  currency: CurrencyCode;
  /** Set if user configured a budget for this period */
  budget?: number;
}

const cardVariants: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.07, duration: 0.35, ease: "easeOut" },
  }),
};

type Variant = "emerald" | "rose" | "blue" | "violet" | "auto";

const VARIANTS = {
  emerald: {
    bar: "bg-emerald-500",
    gradient: "from-emerald-500/10",
    iconBg: "bg-emerald-500/10 dark:bg-emerald-500/20",
    iconText: "text-emerald-600 dark:text-emerald-400",
    valueText: "text-emerald-700 dark:text-emerald-400",
  },
  rose: {
    bar: "bg-rose-500",
    gradient: "from-rose-500/10",
    iconBg: "bg-rose-500/10 dark:bg-rose-500/20",
    iconText: "text-rose-600 dark:text-rose-400",
    valueText: "text-rose-700 dark:text-rose-400",
  },
  blue: {
    bar: "bg-blue-500",
    gradient: "from-blue-500/10",
    iconBg: "bg-blue-500/10 dark:bg-blue-500/20",
    iconText: "text-blue-600 dark:text-blue-400",
    valueText: "text-blue-700 dark:text-blue-400",
  },
  violet: {
    bar: "bg-violet-500",
    gradient: "from-violet-500/10",
    iconBg: "bg-violet-500/10 dark:bg-violet-500/20",
    iconText: "text-violet-600 dark:text-violet-400",
    valueText: "text-violet-700 dark:text-violet-400",
  },
};

interface CardProps {
  label: string;
  value: number;
  icon: React.ElementType;
  variant: Variant;
  trend: string;
  forcePositive?: boolean;
  forceNegative?: boolean;
  index: number;
  currency: CurrencyCode;
}

const Card: React.FC<CardProps> = ({
  label, value, icon: Icon, variant, trend, forcePositive, forceNegative, index, currency,
}) => {
  const isPos = forcePositive ? true : forceNegative ? false : value >= 0;
  const resolved = variant === "auto" ? (isPos ? "emerald" : "rose") : variant;
  const c = VARIANTS[resolved as keyof typeof VARIANTS];

  return (
    <motion.div
      custom={index}
      initial="hidden"
      animate="visible"
      variants={cardVariants}
      className="relative overflow-hidden rounded-xl border border-border bg-card shadow-sm hover:shadow-md transition-shadow duration-300"
    >
      <div className={`h-[3px] w-full ${c.bar}`} />
      <div className={`absolute inset-0 top-[3px] bg-gradient-to-br ${c.gradient} to-transparent pointer-events-none`} />

      <div className="relative px-5 pb-5 pt-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
              {label}
            </p>
            <p className={`mt-2 text-2xl font-bold tabular-nums leading-none ${c.valueText}`}>
              {variant === "auto" && value < 0 ? "−" : ""}
              {formatCurrency(Math.abs(value), currency)}
            </p>
            <p className="mt-2 text-xs text-muted-foreground leading-snug">{trend}</p>
          </div>
          <div className={`flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl ${c.iconBg}`}>
            <Icon className={`h-5 w-5 ${c.iconText}`} />
          </div>
        </div>
      </div>
    </motion.div>
  );
};

const SummaryCards: React.FC<SummaryCardsProps> = ({
  balance, income, expenses, monthlyAvgBalance, currency, budget,
}) => {
  const savingsPct = income > 0 ? ((income - expenses) / income) * 100 : 0;

  // If budget is set, "Total Balance" shows remaining budget; otherwise net balance
  const balanceValue = budget !== undefined ? budget - expenses : balance;
  const balanceLabel = budget !== undefined ? "Budget Remaining" : "Total Balance";
  const balanceTrend =
    budget !== undefined
      ? `Budget ${formatCurrency(budget, currency)} · ${expenses > budget ? "Overspent!" : "On track"}`
      : `${savingsPct.toFixed(1)}% of income saved`;

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <Card
        index={0}
        label={balanceLabel}
        value={balanceValue}
        icon={budget !== undefined ? Target : Wallet}
        variant="auto"
        trend={balanceTrend}
        currency={currency}
      />
      <Card
        index={1}
        label="Total Income"
        value={income}
        icon={TrendingUp}
        variant="emerald"
        forcePositive
        trend="All inflows this period"
        currency={currency}
      />
      <Card
        index={2}
        label="Total Expenses"
        value={expenses}
        icon={TrendingDown}
        variant="rose"
        forceNegative
        trend="All outflows this period"
        currency={currency}
      />
      <Card
        index={3}
        label="Daily Avg Spend"
        value={monthlyAvgBalance}
        icon={CalendarRange}
        variant="blue"
        trend="Avg spent per day this month"
        currency={currency}
      />
    </div>
  );
};

export default SummaryCards;
