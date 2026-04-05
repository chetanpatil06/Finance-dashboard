import React from "react";
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Legend,
} from "recharts";
import { useStore } from "../../../store/useStore";
import { formatCurrency } from "../../../utils";

interface TrendChartProps {
  data: { month: string; income: number; expenses: number; balance: number }[];
}

const TrendChart: React.FC<TrendChartProps> = ({ data }) => {
  const { currency } = useStore();
  const fmt = (v: number) => formatCurrency(v, currency);

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (!active || !payload?.length) return null;
    return (
      <div className="rounded-xl border border-border bg-card p-3 shadow-xl min-w-[160px]">
        <p className="mb-2 text-xs font-bold text-foreground">{label}</p>
        {payload.map((e: any) => (
          <div key={e.dataKey} className="flex items-center gap-2 text-xs mb-1">
            <span className="h-2 w-2 rounded-full flex-shrink-0" style={{ backgroundColor: e.color }} />
            <span className="text-muted-foreground capitalize">{e.dataKey}:</span>
            <span className="font-semibold tabular-nums ml-auto" style={{ color: e.color }}>
              {fmt(e.value)}
            </span>
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="glass-card rounded-xl p-5">
      <h3 className="mb-4 text-base font-semibold text-foreground">12-Month Trend</h3>
      <ResponsiveContainer width="100%" height={260}>
        <AreaChart data={data} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
          <defs>
            <linearGradient id="incomeGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%"  stopColor="#10B981" stopOpacity={0.25} />
              <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="expensesGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%"  stopColor="#F43F5E" stopOpacity={0.25} />
              <stop offset="95%" stopColor="#F43F5E" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="currentColor" opacity={0.06} vertical={false} />
          <XAxis dataKey="month" tick={{ fill: "currentColor", fontSize: 11, opacity: 0.5 }} axisLine={false} tickLine={false} />
          <YAxis
            tick={{ fill: "currentColor", fontSize: 11, opacity: 0.5 }}
            axisLine={false} tickLine={false} width={44}
            tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`}
          />
          <Tooltip content={<CustomTooltip />} />
          <Legend
            verticalAlign="top" align="right" iconType="circle" iconSize={8}
            wrapperStyle={{ fontSize: "11px", paddingBottom: "20px" }}
            formatter={(value) => <span className="text-muted-foreground font-medium capitalize">{value}</span>}
          />
          <Area type="monotone" dataKey="income"   stroke="#10B981" strokeWidth={2} fill="url(#incomeGrad)"   animationDuration={1200} />
          <Area type="monotone" dataKey="expenses" stroke="#F43F5E" strokeWidth={2} fill="url(#expensesGrad)" animationDuration={1200} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
};

export default TrendChart;
