import React from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { useStore } from "../../../store/useStore";
import { formatCurrency } from "../../../utils";

// Vibrant, distinct palette — overrides category-based colors for max visibility
const VIBRANT_COLORS: Record<string, string> = {
  "Food & Dining":  "#F59E0B",
  "Housing & Rent": "#6366F1",
  "Transportation": "#3B82F6",
  "Healthcare":     "#EC4899",
  "Entertainment":  "#8B5CF6",
  "Shopping":       "#EF4444",
  "Utilities":      "#14B8A6",
  "Education":      "#06B6D4",
  "Travel":         "#F97316",
  "Investments":    "#10B981",
  "Salary":         "#22C55E",
  "Freelance":      "#A855F7",
  "Other":          "#94A3B8",
};

const FALLBACK_PALETTE = [
  "#F59E0B","#6366F1","#3B82F6","#EC4899","#8B5CF6",
  "#EF4444","#14B8A6","#06B6D4","#F97316","#10B981",
  "#A855F7","#22C55E","#94A3B8",
];

function getColor(cat: string, idx: number): string {
  return VIBRANT_COLORS[cat] ?? FALLBACK_PALETTE[idx % FALLBACK_PALETTE.length];
}

interface DailyInsightChartProps {
  data: any[];
  title: string;
}

const DailyInsightChart: React.FC<DailyInsightChartProps> = ({ data, title }) => {
  const { currency } = useStore();
  const fmt = (v: number) => formatCurrency(v, currency);

  const categories = React.useMemo(() => {
    const keys = new Set<string>();
    data.forEach((item) => {
      Object.keys(item).forEach((k) => { if (k !== "day" && item[k] > 0) keys.add(k); });
    });
    const found = Array.from(keys);
    return found.length > 0 ? found : ["Expenses"];
  }, [data]);

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (!active || !payload?.length) return null;
    const sorted = [...payload].filter((e) => e.value >= 0).sort((a, b) => b.value - a.value);
    // Even if 0, show the day
    return (
      <div className="rounded-xl border border-border bg-card/95 p-3 shadow-xl backdrop-blur-sm min-w-[160px]">
        <p className="mb-2 text-xs font-bold text-foreground">Day {label}</p>
        <div className="space-y-1.5">
          {sorted.length > 0 ? (
            sorted.map((e) => (
              <div key={e.dataKey} className="flex items-center justify-between gap-4 text-xs">
                <div className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full flex-shrink-0" style={{ backgroundColor: e.color }} />
                  <span className="text-muted-foreground truncate max-w-[100px]">{e.name}</span>
                </div>
                <span className="font-bold tabular-nums" style={{ color: e.color }}>{fmt(e.value)}</span>
              </div>
            ))
          ) : (
            <p className="text-[10px] text-muted-foreground italic">No expenses</p>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="glass-card rounded-xl p-5">
      <div className="mb-5">
        <h3 className="text-base font-bold tracking-tight text-foreground">{title}</h3>
        <p className="text-xs text-muted-foreground mt-0.5">Daily spending breakdown by category</p>
      </div>

      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={data} margin={{ top: 5, right: 16, left: 0, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="currentColor" opacity={0.06} vertical={false} />
          <XAxis
            dataKey="day"
            tick={{ fill: "currentColor", fontSize: 11, opacity: 0.5 }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tick={{ fill: "currentColor", fontSize: 11, opacity: 0.5 }}
            axisLine={false}
            tickLine={false}
            tickFormatter={(v) => `${v}`}
            width={40}
          />
          <Tooltip content={<CustomTooltip />} cursor={{ stroke: "currentColor", strokeWidth: 1, opacity: 0.1 }} />
          <Legend
            verticalAlign="top"
            align="right"
            iconType="circle"
            iconSize={8}
            wrapperStyle={{ fontSize: "11px", paddingBottom: "20px" }}
            formatter={(value) => (
              <span className="font-medium" style={{ color: getColor(value, 0) }}>{value}</span>
            )}
          />
          {categories.map((cat, idx) => (
            <Line
              key={cat}
              type="monotone"
              dataKey={cat}
              name={cat}
              stroke={getColor(cat, idx)}
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 4, strokeWidth: 0, fill: getColor(cat, idx) }}
              animationDuration={1200}
              connectNulls
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};

export default DailyInsightChart;
