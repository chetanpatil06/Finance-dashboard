import React, { useState } from "react";
import { motion } from "framer-motion";
import { useStore } from "../store/useStore";
import {
  getAnnualIncome,
  getAnnualExpenses,
  getAnnualSavings,
  getSavingsRate,
  getMonthlyAvgSpend,
  getYearlyBreakdown,
  getHighestYearlyCategory,
  getYearlyMonthlyData,
  filterByYear,
} from "../utils/calculations/yearly";
import { exportYearlyCSV, exportYearlyJSON, formatCurrency } from "../utils";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  Legend, Cell, PieChart, Pie, LabelList,
} from "recharts";
import {
  TrendingUp, Target, PiggyBank, AlertCircle, Award, Download, ChevronDown,
} from "lucide-react";

const cardVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: (i: number) => ({ opacity: 1, y: 0, transition: { delay: i * 0.1 } }),
};

const InsightCard: React.FC<{
  icon: React.ElementType;
  label: string;
  value: string;
  subtext?: string;
  colorClass: string;
  bgClass: string;
  index: number;
}> = ({ icon: Icon, label, value, subtext, colorClass, bgClass, index }) => (
  <motion.div
    custom={index}
    initial="hidden"
    animate="visible"
    variants={cardVariants}
    className="glass-card rounded-xl p-5 hover:border-primary/30 transition-colors"
  >
    <div className="flex items-start gap-4">
      <div className={`flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl ${bgClass}`}>
        <Icon className={`h-5 w-5 ${colorClass}`} />
      </div>
      <div>
        <p className="text-sm text-muted-foreground">{label}</p>
        <p className={`text-xl font-bold ${colorClass}`}>{value}</p>
        {subtext && <p className="mt-0.5 text-xs text-muted-foreground">{subtext}</p>}
      </div>
    </div>
  </motion.div>
);

const Insights: React.FC = () => {
  const { transactions, selectedYear, currency } = useStore();
  const [exportOpen, setExportOpen] = useState(false);
  const fmt = (v: number) => formatCurrency(v, currency);

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="rounded-xl border border-border bg-card p-3 shadow-xl text-xs">
          <p className="mb-1 font-semibold text-foreground">{label}</p>
          {payload.map((p: any) => (
            <div key={p.dataKey} className="flex items-center gap-2">
              <span className="inline-block h-2 w-2 rounded-full" style={{ backgroundColor: p.color }} />
              <span className="text-muted-foreground capitalize">{p.dataKey}:</span>
              <span className="font-semibold" style={{ color: p.color }}>{fmt(p.value)}</span>
            </div>
          ))}
        </div>
      );
    }
    return null;
  };

  // ── All yearly computations derived from base transactions (never from UI state) ──
  const {
    income,
    expenses,
    savings,
    savingsRate,
    avgMonthlySpend,
    highestCategory,
    monthlyData,
    breakdown,
  } = React.useMemo(() => ({
    income: getAnnualIncome(transactions, selectedYear),
    expenses: getAnnualExpenses(transactions, selectedYear),
    savings: getAnnualSavings(transactions, selectedYear),
    savingsRate: getSavingsRate(transactions, selectedYear),
    avgMonthlySpend: getMonthlyAvgSpend(transactions, selectedYear),
    highestCategory: getHighestYearlyCategory(transactions, selectedYear),
    monthlyData: getYearlyMonthlyData(transactions, selectedYear),
    breakdown: getYearlyBreakdown(transactions, selectedYear),
  }), [transactions, selectedYear]);

  const handleExportCSV = () => {
    exportYearlyCSV(
      selectedYear,
      { annualIncome: income, annualExpenses: expenses, annualSavings: savings, savingsRate },
      breakdown,
      monthlyData
    );
    setExportOpen(false);
  };

  const handleExportJSON = () => {
    exportYearlyJSON(
      selectedYear,
      { annualIncome: income, annualExpenses: expenses, annualSavings: savings, savingsRate },
      breakdown,
      monthlyData
    );
    setExportOpen(false);
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-bold text-foreground">Financial Insights ({selectedYear})</h2>
          <p className="text-sm text-muted-foreground">
            Yearly aggregations — full {selectedYear} dataset
          </p>
        </div>

        {/* CA-grade export dropdown */}
        <div className="relative">
          <button
            onClick={() => setExportOpen((v) => !v)}
            className="flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-xs font-bold text-white shadow-md shadow-primary/20 hover:bg-primary/90 transition-all active:scale-[0.98]"
          >
            <Download className="h-4 w-4" /> Export {selectedYear}
            <ChevronDown className={`h-3.5 w-3.5 transition-transform ${exportOpen ? "rotate-180" : ""}`} />
          </button>
          {exportOpen && (
            <>
              <div className="fixed inset-0 z-10" onClick={() => setExportOpen(false)} />
              <div className="absolute right-0 z-20 mt-2 w-44 rounded-xl border border-border bg-card shadow-xl overflow-hidden">
                <button
                  onClick={handleExportCSV}
                  className="flex w-full items-center gap-2 px-4 py-2.5 text-xs font-medium text-foreground hover:bg-accent transition-colors"
                >
                  <Download className="h-3.5 w-3.5 text-muted-foreground" />
                  Export as CSV
                </button>
                <button
                  onClick={handleExportJSON}
                  className="flex w-full items-center gap-2 px-4 py-2.5 text-xs font-medium text-foreground hover:bg-accent transition-colors"
                >
                  <Download className="h-3.5 w-3.5 text-muted-foreground" />
                  Export as JSON
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      {/* KPI Cards — all yearly */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <InsightCard
          index={0}
          icon={PiggyBank}
          label="Annual Savings"
          value={fmt(savings)}
          subtext={`Net for ${selectedYear}`}
          colorClass="text-violet-400"
          bgClass="bg-violet-500/10"
        />
        <InsightCard
          index={1}
          icon={TrendingUp}
          label="Savings Rate"
          value={`${savingsRate.toFixed(1)}%`}
          subtext="% of annual income retained"
          colorClass={savingsRate >= 20 ? "text-emerald-400" : "text-amber-400"}
          bgClass={savingsRate >= 20 ? "bg-emerald-500/10" : "bg-amber-500/10"}
        />
        <InsightCard
          index={2}
          icon={Award}
          label="Highest Spending"
          value={highestCategory}
          subtext="Top yearly category"
          colorClass="text-rose-400"
          bgClass="bg-rose-500/10"
        />
        <InsightCard
          index={3}
          icon={Target}
          label="Monthly Avg Spend"
          value={fmt(avgMonthlySpend)}
          subtext="Annual expenses ÷ 12"
          colorClass="text-sky-400"
          bgClass="bg-sky-500/10"
        />
      </div>

      {/* Monthly Income vs Expenses Bar Chart */}
      <div className="glass-card rounded-xl p-5">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-base font-semibold text-foreground">Monthly Trends</h3>
          <div className="flex items-center gap-4 text-xs text-muted-foreground mr-2">
            <span className="flex items-center gap-1.5">
              <span className="inline-block h-2.5 w-2.5 rounded-sm bg-emerald-500" /> 
              Income <span className="font-semibold text-emerald-500">{fmt(income)}</span>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="inline-block h-2.5 w-2.5 rounded-sm bg-rose-500" /> 
              Expenses <span className="font-semibold text-rose-500">{fmt(expenses)}</span>
            </span>
          </div>
        </div>
        <ResponsiveContainer width="100%" height={260}>
          <BarChart data={monthlyData} margin={{ top: 5, right: 10, left: 0, bottom: 5 }} barGap={4}>
            <CartesianGrid strokeDasharray="3 3" stroke="currentColor" opacity={0.06} vertical={false} />
            <XAxis
              dataKey="month"
              tick={{ fill: "currentColor", fontSize: 11, opacity: 0.5 }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              tick={{ fill: "currentColor", fontSize: 11, opacity: 0.5 }}
              axisLine={false}
              tickLine={false}
              width={44}
              tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`}
            />
            <Tooltip content={<CustomTooltip />} />
            <Bar dataKey="income" name="Income" fill="#10b981" radius={[4, 4, 0, 0]} />
            <Bar dataKey="expenses" name="Expenses" fill="#f43f5e" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Donut Chart - Category Concentration */}
        <div className="glass-card rounded-xl p-5">
          <h3 className="mb-6 text-base font-semibold text-foreground">Category Concentration</h3>
          <div className="flex flex-col items-center justify-center">
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={breakdown.slice(0, 8).map((item) => ({
                    name: item.category,
                    value: item.amount,
                    color: item.color,
                  }))}
                  cx="50%"
                  cy="50%"
                  innerRadius={70}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="value"
                  animationDuration={1000}
                >
                  {breakdown.slice(0, 8).map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} stroke="transparent" />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
                <Legend
                  iconType="circle"
                  iconSize={8}
                  layout="vertical"
                  verticalAlign="middle"
                  align="right"
                  wrapperStyle={{ fontSize: '10px', paddingLeft: '15px' }}
                  formatter={(value, entry: any) => {
                    const item = breakdown.find(b => b.category === value);
                    return (
                      <span className="text-muted-foreground">
                        {value}: <span className="font-semibold text-foreground">{fmt(item?.amount || 0)}</span>
                      </span>
                    );
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
            <p className="mt-2 text-center text-xs text-muted-foreground italic">
              Relative weight of top 8 categories
            </p>
          </div>
        </div>

        {/* Yearly Category Bar Chart */}
        <div className="glass-card rounded-xl p-5">
          <h3 className="mb-6 text-base font-semibold text-foreground">Yearly Category Breakdown</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart
              layout="vertical"
              data={[...breakdown].sort((a, b) => b.amount - a.amount).slice(0, 8)}
              margin={{ top: 5, right: 60, left: 60, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} opacity={0.06} />
              <XAxis type="number" hide />
              <YAxis
                dataKey="category"
                type="category"
                tick={{ fill: "currentColor", fontSize: 11, opacity: 0.6 }}
                width={80}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="amount" radius={[0, 4, 4, 0]} barSize={20}>
                {[...breakdown].sort((a, b) => b.amount - a.amount).slice(0, 8).map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
                <LabelList
                  dataKey="amount"
                  position="right"
                  formatter={(v: any) => fmt(Number(v) || 0)}
                  style={{ fill: 'currentColor', fontSize: '10px', opacity: 0.6, fontWeight: 500 }}
                  offset={10}
                />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
          <p className="mt-2 text-center text-xs text-muted-foreground italic">
            Top 8 categories by absolute spend
          </p>
        </div>
      </div>

      {/* Top Expense Categories */}
      <div className="glass-card rounded-xl p-5">
        <h3 className="mb-4 text-base font-semibold text-foreground">Top Expense Categories</h3>
        <div className="space-y-3">
          {breakdown.slice(0, 6).map((item) => {
            const pct = expenses > 0 ? (item.amount / expenses) * 100 : 0;
            return (
              <div key={item.category}>
                <div className="mb-1 flex items-center justify-between text-sm">
                  <span className="font-medium text-foreground">{item.category}</span>
                  <span className="font-semibold text-muted-foreground">
                    {fmt(item.amount)}{" "}
                    <span className="text-xs text-muted-foreground/60">({pct.toFixed(1)}%)</span>
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-secondary">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${pct}%` }}
                    transition={{ duration: 0.8, ease: "easeOut" }}
                    className="h-full rounded-full"
                    style={{ backgroundColor: item.color }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </motion.div>
  );
};

export default Insights;
