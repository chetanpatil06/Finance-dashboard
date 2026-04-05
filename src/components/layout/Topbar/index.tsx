import React from "react";
import { useLocation } from "react-router-dom";
import { Menu, ChevronLeft, ChevronRight } from "lucide-react";
import { useStore } from "../../../store/useStore";
import { CURRENCIES } from "../../../types";
import type { CurrencyCode } from "../../../types";
import ThemeToggle from "../ThemeToggle";

interface TopbarProps {
  onMenuClick: () => void;
}

const pageTitles: Record<string, string> = {
  "/dashboard": "Dashboard",
  "/transactions": "Transactions",
  "/insights": "Insights",
  "/add-expense": "Add Transaction",
  "/ledger": "Ledger",
};

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

const Topbar: React.FC<TopbarProps> = ({ onMenuClick }) => {
  const { role, selectedMonth, selectedYear, setSelectedMonth, setSelectedYear, currency, setCurrency } =
    useStore();
  const location = useLocation();
  const title = pageTitles[location.pathname] ?? "LeafLedger";

  const isCurrentMonth = React.useMemo(() => {
    const now = new Date();
    return selectedYear === now.getFullYear() && selectedMonth === now.getMonth();
  }, [selectedYear, selectedMonth]);

  const handlePrev = () => {
    if (selectedMonth === 0) { setSelectedMonth(11); setSelectedYear(selectedYear - 1); }
    else setSelectedMonth(selectedMonth - 1);
  };

  const handleNext = () => {
    if (isCurrentMonth) return;
    if (selectedMonth === 11) { setSelectedMonth(0); setSelectedYear(selectedYear + 1); }
    else setSelectedMonth(selectedMonth + 1);
  };

  return (
    <header className="sticky top-0 z-10 flex h-16 items-center justify-between border-b border-border bg-card/80 px-4 backdrop-blur-md lg:px-6">
      {/* Left */}
      <div className="flex items-center gap-3">
        <button
          onClick={onMenuClick}
          className="rounded-lg p-2 text-muted-foreground hover:bg-accent hover:text-foreground lg:hidden"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div className="flex items-center gap-4 lg:gap-6">
          <h1 className="text-lg font-bold tracking-tight text-foreground">{title}</h1>

          {/* Period picker */}
          <div className="flex items-center gap-1">
            <button
              onClick={handlePrev}
              className="rounded-md p-1 text-muted-foreground hover:bg-accent hover:text-foreground transition-colors"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="min-w-[130px] text-center rounded-md bg-accent/50 border border-border/60 px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-foreground select-none">
              {MONTHS[selectedMonth].slice(0, 3)} {selectedYear}
            </span>
            <button
              onClick={handleNext}
              disabled={isCurrentMonth}
              className={`rounded-md p-1 transition-colors ${isCurrentMonth
                ? "cursor-not-allowed text-muted-foreground/30"
                : "text-muted-foreground hover:bg-accent hover:text-foreground"
                }`}
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Right */}
      <div className="flex items-center gap-2 sm:gap-3">
        {/* Currency selector */}
        <select
          value={currency}
          onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
          className="hidden sm:block rounded-lg border border-border bg-input px-2 py-1.5 text-xs font-medium text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 cursor-pointer"
          title="Select currency"
        >
          {Object.values(CURRENCIES).map((c) => (
            <option key={c.code} value={c.code}>
              {c.symbol} {c.code}
            </option>
          ))}
        </select>

        <ThemeToggle />
      </div>
    </header>
  );
};

export default Topbar;
