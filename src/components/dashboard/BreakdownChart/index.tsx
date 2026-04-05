import React from "react";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from "recharts";
import { useStore } from "../../../store/useStore";
import { formatCurrency } from "../../../utils";

interface BreakdownItem { category: string; amount: number; color: string; }

const BreakdownChart: React.FC<{ data: BreakdownItem[] }> = ({ data }) => {
  const { currency } = useStore();
  const fmt = (v: number) => formatCurrency(v, currency);

  const CustomTooltip = ({ active, payload }: any) => {
    if (!active || !payload?.length) return null;
    const d = payload[0];
    const total = data.reduce((s, i) => s + i.amount, 0);
    const pct = total > 0 ? ((d.value / total) * 100).toFixed(1) : "0";
    return (
      <div className="rounded-xl border border-border bg-card p-3 shadow-xl">
        <p className="text-xs font-bold mb-1" style={{ color: d.payload.color }}>{d.name}</p>
        <p className="text-sm font-semibold text-foreground tabular-nums">{fmt(d.value)}</p>
        <p className="text-xs text-muted-foreground">{pct}% of expenses</p>
      </div>
    );
  };

  const chartData = data.length > 0 ? data : [{ category: "No Data", amount: 0.1, color: "#cbd5e1" }];

  return (
    <div className="glass-card rounded-xl p-5">
      <h3 className="mb-4 text-base font-semibold text-foreground">Spending by Category</h3>
      <ResponsiveContainer width="100%" height={260}>
        <PieChart>
          <Pie
            data={chartData}
            cx="50%"
            cy="50%"
            innerRadius={60}
            outerRadius={90}
            paddingAngle={2}
            dataKey="amount"
            nameKey="category"
            animationDuration={800}
          >
            {chartData.map((entry, i) => (
              <Cell key={`cell-${i}`} fill={entry.color} stroke="transparent" />
            ))}
          </Pie>
          <Tooltip content={<CustomTooltip />} />
          <Legend
            iconType="circle"
            iconSize={8}
            wrapperStyle={{ fontSize: "11px", paddingTop: "8px" }}
            formatter={(value) => <span className="text-muted-foreground">{value}</span>}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
};

export default BreakdownChart;
