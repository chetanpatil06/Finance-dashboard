import React, { useRef, useCallback } from "react";
import { useVirtualizer } from "@tanstack/react-virtual";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search, ArrowUpDown, Trash2, Edit2, ArrowUp, ArrowDown,
  Filter, X, Download,
} from "lucide-react";
import { useStore } from "../../../store/useStore";
import { APICalls } from "../../../apis/APICalls";
import type { Transaction, Category, TransactionType } from "../../../types";
import { formatCurrency, formatDate, exportToCSV, exportToJSON } from "../../../utils";
import commonData from "../../../data/common.json";
import TransactionModal from "../TransactionModal";
import { useWindowSize } from "../../../hooks/useWindowSize"; // Assuming we might need this or use CSS

const categories = commonData.categories as Category[];
const categoryColors = commonData.categoryColors as Record<string, string>;

const inputCls =
  "rounded-lg border border-border bg-input px-3 py-2 text-sm text-foreground " +
  "placeholder:text-muted-foreground/60 focus:outline-none focus:ring-2 focus:ring-primary/30 " +
  "focus:border-primary/50 transition-all duration-150";

const ROW_HEIGHT = 52; // px — used by virtualizer

const TransactionTable: React.FC = () => {
  const {
    transactions, filters, role,
    selectedYear, selectedMonth, currency,
    setSearchQuery, setFilterType, setFilterCategory,
    setSortBy, setSortOrder, resetFilters,
  } = useStore();

  const [editTx, setEditTx] = React.useState<Transaction | undefined>();
  const [modalOpen, setModalOpen] = React.useState(false);
  const [exportMenuOpen, setExportMenuOpen] = React.useState(false);

  // Debounced search
  const [searchInput, setSearchInput] = React.useState(filters.searchQuery);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const handleSearch = (v: string) => {
    setSearchInput(v);
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => setSearchQuery(v), 300);
  };

  // Period-filtered base (month + year)
  const periodTransactions = React.useMemo(
    () =>
      transactions.filter((t) => {
        const d = new Date(t.date);
        return d.getFullYear() === selectedYear && d.getMonth() === selectedMonth;
      }),
    [transactions, selectedYear, selectedMonth]
  );

  // Apply additional filters + sort
  const filtered = React.useMemo(() => {
    return periodTransactions
      .filter((t) => {
        if (filters.type !== "all" && t.type !== filters.type) return false;
        if (filters.category !== "all" && t.category !== filters.category) return false;
        if (filters.searchQuery) {
          const q = filters.searchQuery.toLowerCase();
          if (!t.description.toLowerCase().includes(q) && !t.category.toLowerCase().includes(q))
            return false;
        }
        return true;
      })
      .sort((a, b) => {
        const mult = filters.sortOrder === "asc" ? 1 : -1;
        if (filters.sortBy === "amount") return (a.amount - b.amount) * mult;
        return (new Date(a.date).getTime() - new Date(b.date).getTime()) * mult;
      });
  }, [periodTransactions, filters]);

  const hasActiveFilters =
    filters.type !== "all" || filters.category !== "all" || filters.searchQuery !== "";

  const toggleSort = (field: "date" | "amount") => {
    if (filters.sortBy === field) setSortOrder(filters.sortOrder === "asc" ? "desc" : "asc");
    else { setSortBy(field); setSortOrder("desc"); }
  };

  const sortIcon = (field: "date" | "amount") =>
    filters.sortBy === field ? (filters.sortOrder === "asc" ? " ↑" : " ↓") : "";

  // ── Virtualization ─────────────────────────────────────────────────────
  const parentRef = useRef<HTMLDivElement>(null);
  const rowVirtualizer = useVirtualizer({
    count: filtered.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => ROW_HEIGHT,
    overscan: 8,
  });

  // ── Export ─────────────────────────────────────────────────────────────
  const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const periodLabel = `${MONTHS[selectedMonth]}-${selectedYear}`;
  const handleExportCSV = useCallback(() => {
    exportToCSV(filtered, `transactions-${periodLabel}`);
    setExportMenuOpen(false);
  }, [filtered, periodLabel]);
  const handleExportJSON = useCallback(() => {
    exportToJSON(filtered, `transactions-${periodLabel}`);
    setExportMenuOpen(false);
  }, [filtered, periodLabel]);

  return (
    <>
      <TransactionModal
        isOpen={modalOpen}
        onClose={() => { setModalOpen(false); setEditTx(undefined); }}
        editTransaction={editTx}
      />

      <div className="flex flex-col gap-4 flex-1 min-h-0">
        {/* ── Controls ───────────────────────────────────────────────── */}
        <div className="flex flex-col md:flex-row flex-wrap gap-2">
          {/* Search */}
          <div className="relative min-w-[180px] flex-[2]">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground/60" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => handleSearch(e.target.value)}
              placeholder="Search transactions…"
              className={`${inputCls} pl-9 w-full`}
            />
          </div>

          <div className="flex flex-1 gap-2 min-w-fit">
            {/* Type filter */}
            <select
              value={filters.type}
              onChange={(e) => setFilterType(e.target.value as TransactionType | "all")}
              className={`${inputCls} flex-1`}
            >
              <option value="all">All Types</option>
              <option value="income">Income</option>
              <option value="expense">Expense</option>
            </select>

            {/* Category filter */}
            <select
              value={filters.category}
              onChange={(e) => setFilterCategory(e.target.value as Category | "all")}
              className={`${inputCls} flex-1`}
            >
              <option value="all">Categories</option>
              {categories.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          {/* Actions Group: Sort (Date, Amt), Clear, Export */}
          <div className="flex w-full md:w-auto items-center gap-2 md:ml-auto">
            {/* Sort: Date */}
            <button
              onClick={() => toggleSort("date")}
              className={[
                "flex items-center justify-center gap-1.5 rounded-lg border px-3 py-2 text-sm font-medium transition-colors flex-1 md:flex-none",
                filters.sortBy === "date"
                  ? "border-primary/40 bg-primary/10 text-primary"
                  : "border-border bg-input text-muted-foreground hover:text-foreground",
              ].join(" ")}
            >
              <ArrowUpDown className="h-3.5 w-3.5" />
              <span className="truncate">Date{sortIcon("date")}</span>
            </button>

            {/* Sort: Amount */}
            <button
              onClick={() => toggleSort("amount")}
              className={[
                "flex items-center justify-center gap-1.5 rounded-lg border px-3 py-2 text-sm font-medium transition-colors flex-1 md:flex-none",
                filters.sortBy === "amount"
                  ? "border-primary/40 bg-primary/10 text-primary"
                  : "border-border bg-input text-muted-foreground hover:text-foreground",
              ].join(" ")}
            >
              <ArrowUpDown className="h-3.5 w-3.5" />
              <span className="truncate">Amt{sortIcon("amount")}</span>
            </button>

            {/* Export */}
            <div className="relative flex-1 md:flex-none">
              <button
                onClick={() => setExportMenuOpen((v) => !v)}
                className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-border bg-input px-3 py-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
                title="Export Data"
              >
                <Download className="h-3.5 w-3.5" />
                <span className="truncate">Export</span>
              </button>
              <AnimatePresence>
                {exportMenuOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    className="absolute right-0 top-full z-20 mt-1 min-w-[130px] overflow-hidden rounded-xl border border-border bg-card shadow-lg"
                  >
                    <button
                      onClick={handleExportCSV}
                      className="flex w-full items-center gap-2 px-4 py-2.5 text-sm hover:bg-accent transition-colors"
                    >
                      Export CSV
                    </button>
                    <button
                      onClick={handleExportJSON}
                      className="flex w-full items-center gap-2 px-4 py-2.5 text-sm hover:bg-accent transition-colors"
                    >
                      Export JSON
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Clear Filter (Icon-only on mobile if needed to save space) */}
            {hasActiveFilters && (
              <button
                onClick={() => { resetFilters(); setSearchInput(""); }}
                className="flex items-center justify-center h-[38px] w-[38px] md:h-auto md:w-auto md:px-3 md:py-2 rounded-lg border border-destructive/30 bg-destructive/10 text-sm font-medium text-destructive hover:bg-destructive/20 transition-colors"
                title="Clear Filters"
              >
                <X className="h-3.5 w-3.5" />
                <span className="hidden md:inline ml-1.5">Clear</span>
              </button>
            )}
          </div>
        </div>

        {/* Count */}
        <p className="text-xs text-muted-foreground">
          Showing{" "}
          <span className="font-semibold text-foreground">{filtered.length}</span>{" "}
          of{" "}
          <span className="font-semibold text-foreground">{periodTransactions.length}</span>{" "}
          transactions
        </p>

        {/* ── Table / Empty ──────────────────────────────────────────── */}
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border py-16 text-center">
            <Filter className="mb-3 h-9 w-9 text-muted-foreground/30" />
            <p className="text-sm font-medium text-muted-foreground">No transactions match your filters</p>
            <button onClick={() => { resetFilters(); setSearchInput(""); }} className="mt-3 text-xs text-primary hover:underline">
              Clear filters
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-border">
            <div className="min-w-[700px]">
              {/* Sticky header */}
              <table className="w-full text-sm table-fixed">
                <thead>
                  <tr className="border-b border-border bg-accent/60">
                    <th className="w-[150px] px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Date</th>
                    <th className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Description</th>
                    <th className="w-[150px] px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Category</th>
                    <th className="w-[150px] px-4 py-3 text-right text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Amount</th>
                    {role === "admin" && (
                      <th className="w-[100px] px-4 py-3 text-right text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Actions</th>
                    )}
                  </tr>
                </thead>
              </table>

              {/* Virtualized body */}
              <div
                ref={parentRef}
                className="overflow-y-auto"
              >
                <div style={{ height: rowVirtualizer.getTotalSize(), position: "relative" }}>
                  {rowVirtualizer.getVirtualItems().map((virtualRow) => {
                    const tx = filtered[virtualRow.index];
                    return (
                      <div
                        key={tx.id}
                        style={{
                          position: "absolute",
                          top: virtualRow.start,
                          left: 0,
                          right: 0,
                          height: ROW_HEIGHT,
                        }}
                        className="flex items-center border-b border-border/50 hover:bg-accent/40 transition-colors group"
                      >
                        {/* Date */}
                        <div className="w-[150px] flex-shrink-0 px-4 text-[11px] text-muted-foreground whitespace-nowrap">
                          {formatDate(tx.date)}
                        </div>
                        {/* Description */}
                        <div className="flex-1 min-w-0 px-4 font-medium text-foreground truncate">
                          {tx.description}
                        </div>
                        {/* Category */}
                        <div className="w-[150px] flex-shrink-0 px-4">
                          <span
                            className="inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-semibold"
                            style={{
                              backgroundColor: `${categoryColors[tx.category] ?? "#94a3b8"}22`,
                              color: categoryColors[tx.category] ?? "#94a3b8",
                            }}
                          >
                            {tx.category}
                          </span>
                        </div>
                        {/* Amount */}
                        <div className="w-[150px] flex-shrink-0 px-4 text-right">
                          <span
                            className={`inline-flex items-center justify-end gap-0.5 font-semibold tabular-nums text-[11px] ${tx.type === "income"
                              ? "text-emerald-600 dark:text-emerald-400"
                              : "text-rose-600 dark:text-rose-400"
                              }`}
                          >
                            {tx.type === "income" ? <ArrowUp className="h-3 w-3" /> : <ArrowDown className="h-3 w-3" />}
                            {formatCurrency(tx.amount, currency)}
                          </span>
                        </div>
                        {/* Actions */}
                        {role === "admin" && (
                          <div className="w-[100px] flex-shrink-0 px-4 flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 sm:opacity-100 transition-opacity">
                            <button
                              onClick={() => { setEditTx(tx); setModalOpen(true); }}
                              className="rounded-md p-1.5 text-muted-foreground hover:bg-primary/10 hover:text-primary transition-colors"
                              title="Edit"
                            >
                              <Edit2 className="h-3.5 w-3.5" />
                            </button>
                            <button
                              onClick={async () => {
                                if (window.confirm("Are you sure you want to delete this transaction?")) {
                                  const res = await APICalls.deleteTransaction(tx.id);
                                  if (!res.success) alert(res.error);
                                }
                              }}
                              className="rounded-md p-1.5 text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-colors"
                              title="Delete"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
};

export default TransactionTable;
