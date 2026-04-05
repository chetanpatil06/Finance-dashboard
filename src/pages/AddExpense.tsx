import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft, PlusCircle, AlertCircle, Wallet, CheckCircle2,
} from "lucide-react";
import { useStore, budgetKey } from "../store/useStore";
import { APICalls } from "../apis/APICalls";
import { formatCurrency } from "../utils";
import TransactionForm from "../components/common/TransactionForm";
import data from "../data/common.json";

const tData = data.forms.transaction;
const bData = data.forms.budget;
const topData = data.topbar;

type FormTab = "transaction" | "budget";

const AddExpense: React.FC = () => {
  const navigate = useNavigate();
  const { 
    role, selectedMonth, selectedYear, 
    monthlyBudgets, currency 
  } = useStore();

  const [activeTab, setActiveTab] = useState<FormTab>("transaction");

  // ── Transaction form ──────────────────────────────────────────────────
  const handleTxSubmit = async (payload: any) => {
    const res = await APICalls.createTransaction(payload);
    if (!res.success) {
      alert(res.error);
      return;
    }
    navigate("/transactions");
  };

  // ── Budget form ──────────────────────────────────────────────────────
  const bKey = budgetKey(selectedYear, selectedMonth);
  const existingBudget = monthlyBudgets[bKey];
  const [budgetAmount, setBudgetAmount] = useState(existingBudget?.toString() ?? "");
  const [budgetSaved, setBudgetSaved] = useState(false);

  const now = new Date();
  const isCurrentMonth = now.getFullYear() === selectedYear && now.getMonth() === selectedMonth;

  const handleBudgetSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isCurrentMonth) return;
    const val = parseFloat(budgetAmount);
    if (!val || val <= 0) return;
    
    const res = await APICalls.setMonthlyBudget(selectedYear, selectedMonth, val);
    if (res.success) {
      setBudgetSaved(true);
      setTimeout(() => setBudgetSaved(false), 2500);
    } else {
      alert(res.error);
    }
  };

  const handleBudgetClear = async () => {
    if (!isCurrentMonth) return;
    const res = await APICalls.clearMonthlyBudget(selectedYear, selectedMonth);
    if (res.success) {
      setBudgetAmount("");
    } else {
      alert(res.error);
    }
  };

  const fmt = (v: number) => formatCurrency(v, currency);

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="mx-auto max-w-2xl"
    >
      <button
        onClick={() => navigate(-1)}
        className="mb-6 flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        Back
      </button>

      {/* Tab switcher */}
      <div className="mb-6 flex gap-1 rounded-xl bg-accent p-1">
        <button
          onClick={() => setActiveTab("transaction")}
          className={[
            "flex-1 flex items-center justify-center gap-2 rounded-lg py-2.5 text-sm font-semibold transition-all",
            activeTab === "transaction" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground",
          ].join(" ")}
        >
          <PlusCircle className="h-4 w-4" />
          {bData.addTab}
        </button>
        <button
          onClick={() => setActiveTab("budget")}
          className={[
            "flex-1 flex items-center justify-center gap-2 rounded-lg py-2.5 text-sm font-semibold transition-all",
            activeTab === "budget" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground",
          ].join(" ")}
        >
          <Wallet className="h-4 w-4" />
          {bData.tab}
          {existingBudget && (
            <span className="ml-1 rounded-full bg-primary/15 px-2 py-0.5 text-[10px] font-bold text-primary">
              {fmt(existingBudget)}
            </span>
          )}
        </button>
      </div>

      <AnimatePresence mode="wait">
        {activeTab === "transaction" ? (
          <motion.div
            key="transaction"
            initial={{ opacity: 0, x: -16 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 16 }}
            transition={{ duration: 0.2 }}
            className="glass-card rounded-2xl p-7 shadow-sm"
          >
            <div className="mb-6 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <PlusCircle className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-foreground">{tData.add}</h2>
                <p className="text-sm text-muted-foreground">Record income or expense</p>
              </div>
            </div>

            <TransactionForm
              onSubmit={handleTxSubmit}
              role={role}
              currency={currency}
            />
          </motion.div>
        ) : (
          <motion.div
            key="budget"
            initial={{ opacity: 0, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -16 }}
            transition={{ duration: 0.2 }}
            className="glass-card rounded-2xl p-7 shadow-sm"
          >
            <div className="mb-6 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400">
                <Wallet className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-foreground">{bData.title}</h2>
                <p className="text-sm text-muted-foreground">
                  {isCurrentMonth 
                    ? `${bData.setLimit} ${topData.months[selectedMonth]} ${selectedYear}`
                    : `${bData.budgetingFor} ${topData.months[selectedMonth]} ${selectedYear}`}
                </p>
              </div>
            </div>

            {!isCurrentMonth && (
              <div className="mb-6 rounded-xl border border-blue-500/30 bg-blue-500/10 p-4 flex gap-3 items-start">
                <AlertCircle className="h-5 w-5 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p className="text-sm font-semibold text-blue-700 dark:text-blue-300">{bData.viewOnly}</p>
                  <p className="text-xs text-blue-600/80 dark:text-blue-400/80 leading-relaxed">
                    {bData.viewOnlyDesc}
                  </p>
                </div>
              </div>
            )}

            {existingBudget && (
              <div className={`mb-5 flex items-center justify-between rounded-xl border p-4 ${
                isCurrentMonth 
                  ? "border-emerald-500/20 bg-emerald-500/5" 
                  : "border-border bg-accent/30"
              }`}>
                <div>
                  <p className={`text-xs font-semibold uppercase tracking-wide ${
                    isCurrentMonth ? "text-emerald-600 dark:text-emerald-400" : "text-muted-foreground"
                  }`}>
                    {isCurrentMonth ? bData.currentBudget : bData.budgetSet}
                  </p>
                  <p className={`text-2xl font-bold tabular-nums ${
                    isCurrentMonth ? "text-emerald-600 dark:text-emerald-400" : "text-foreground"
                  }`}>
                    {fmt(existingBudget)}
                  </p>
                </div>
                {isCurrentMonth && (
                  <button onClick={handleBudgetClear} className="text-xs text-destructive hover:underline">{bData.clear}</button>
                )}
              </div>
            )}

            <form onSubmit={handleBudgetSave} className="space-y-5">
              <div className="space-y-1.5 opacity-100 disabled:opacity-50 transition-opacity">
                <label className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  <span className="flex h-3.5 w-3.5 items-center justify-center font-bold">{currency}</span> {bData.amountLabel}
                </label>
                <input
                  type="number" step="0.01" min="1" required
                  placeholder={isCurrentMonth ? bData.placeholder : bData.noBudgetSet}
                  value={budgetAmount}
                  onChange={(e) => setBudgetAmount(e.target.value)}
                  disabled={!isCurrentMonth}
                  className={[
                    "w-full rounded-xl border border-border bg-input px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/60 outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary/50 transition-all duration-150",
                    !isCurrentMonth && "bg-accent/30 cursor-not-allowed opacity-50 grayscale"
                  ].join(" ")}
                  autoFocus={isCurrentMonth}
                />
                <p className="text-xs text-muted-foreground">
                  {isCurrentMonth ? bData.descCurrent : bData.descHistorical}
                </p>
              </div>

              <AnimatePresence>
                {budgetSaved && (
                  <motion.div
                    initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                    className="flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-sm text-emerald-600 dark:text-emerald-400"
                  >
                    <CheckCircle2 className="h-4 w-4" /> {bData.saveSuccess}
                  </motion.div>
                )}
              </AnimatePresence>

              {isCurrentMonth && (
                <button type="submit" className="w-full rounded-xl bg-primary py-3 text-sm font-bold text-white shadow-md shadow-primary/20 hover:bg-primary/90 active:scale-[0.98] transition-all">
                  {existingBudget ? bData.update : bData.set}
                </button>
              )}
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default AddExpense;
