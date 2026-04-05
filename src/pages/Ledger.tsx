import React, { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  PlusCircle, Handshake, CheckCircle2, Clock, Trash2, Edit2,
  User, Phone, CalendarClock, TrendingUp, TrendingDown, Lock, Scale,
} from "lucide-react";
import { useStore } from "../store/useStore";
import { APICalls } from "../apis/APICalls";
import type { LedgerEntry } from "../types";
import { formatCurrency, formatDate } from "../utils";
import { getTotalLent, getTotalBorrowed, getLedgerNetBalance } from "../utils/calculations/ledger";
import LedgerModal from "../components/ledger/LedgerModal";

type Tab = "lend" | "borrow";

const Ledger: React.FC = () => {
  const { ledgerEntries, role, currency } = useStore();
  const [tab, setTab] = useState<Tab>("lend");
  const [modalOpen, setModalOpen] = useState(false);
  const [editEntry, setEditEntry] = useState<LedgerEntry | undefined>();
  const [showSettled, setShowSettled] = useState(false);

  const entries = useMemo(
    () => ledgerEntries.filter((e) => e.type === tab && (showSettled || !e.isSettled)),
    [ledgerEntries, tab, showSettled]
  );

  const totalLent     = useMemo(() => getTotalLent(ledgerEntries), [ledgerEntries]);
  const totalBorrowed = useMemo(() => getTotalBorrowed(ledgerEntries), [ledgerEntries]);
  const netBalance    = useMemo(() => getLedgerNetBalance(ledgerEntries), [ledgerEntries]);

  const fmt = (v: number) => formatCurrency(v, currency);

  const openAdd = () => { setEditEntry(undefined); setModalOpen(true); };
  const openEdit = (e: LedgerEntry) => { setEditEntry(e); setModalOpen(true); };

  const isOverdue = (entry: LedgerEntry) =>
    !entry.isSettled &&
    entry.expectedReturnDate &&
    new Date(entry.expectedReturnDate) < new Date();

  return (
    <>
      <LedgerModal isOpen={modalOpen} onClose={() => setModalOpen(false)} editEntry={editEntry} />

      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }} className="space-y-6">
        {/* Header */}
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-foreground">Ledger</h2>
            <p className="text-sm text-muted-foreground">Track money you've lent or borrowed</p>
          </div>
          {role === "admin" ? (
            <button
              onClick={openAdd}
              className="flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-white shadow-md shadow-primary/20 hover:bg-primary/90 transition-colors"
            >
              <PlusCircle className="h-4 w-4" />
              Add Entry
            </button>
          ) : (
            <div className="flex items-center gap-2 rounded-lg bg-muted px-4 py-2 text-sm text-muted-foreground">
              <Lock className="h-4 w-4" /> Read-only
            </div>
          )}
        </div>

        {/* Summary cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="glass-card rounded-xl p-5">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/10">
                <TrendingUp className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">They Owe You</p>
                <p className="text-xl font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
                  {fmt(totalLent)}
                </p>
              </div>
            </div>
          </div>
          <div className="glass-card rounded-xl p-5">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-500/10">
                <TrendingDown className="h-5 w-5 text-rose-600 dark:text-rose-400" />
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">You Owe Them</p>
                <p className="text-xl font-bold text-rose-600 dark:text-rose-400 tabular-nums">
                  {fmt(totalBorrowed)}
                </p>
              </div>
            </div>
          </div>
          <div className="glass-card rounded-xl p-5 sm:col-span-2 lg:col-span-1">
            <div className="flex items-center gap-3">
              <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${netBalance >= 0 ? "bg-sky-500/10" : "bg-amber-500/10"}`}>
                <Scale className={`h-5 w-5 ${netBalance >= 0 ? "text-sky-600 dark:text-sky-400" : "text-amber-600 dark:text-amber-400"}`} />
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Net Balance</p>
                <p className={`text-xl font-bold tabular-nums ${netBalance >= 0 ? "text-sky-600 dark:text-sky-400" : "text-amber-600 dark:text-amber-400"}`}>
                  {netBalance >= 0 ? "+" : "−"}{fmt(Math.abs(netBalance))}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 rounded-xl bg-accent p-1">
          {([["lend", "Lent (They Owe Me)"], ["borrow", "Borrowed (I Owe Them)"]] as [Tab, string][]).map(
            ([t, label]) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={[
                  "flex-1 rounded-lg py-2 text-sm font-semibold transition-all",
                  tab === t
                    ? "bg-card text-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground",
                ].join(" ")}
              >
                {label}
              </button>
            )
          )}
        </div>

        {/* Show settled toggle */}
        <div className="flex items-center justify-between">
          <p className="text-xs text-muted-foreground">
            {entries.length} {showSettled ? "" : "active "}
            {tab === "lend" ? "outgoing" : "incoming"} entr{entries.length === 1 ? "y" : "ies"}
          </p>
          <button
            onClick={() => setShowSettled((v) => !v)}
            className="text-xs text-primary hover:underline"
          >
            {showSettled ? "Hide settled" : "Show settled"}
          </button>
        </div>

        {/* Entries */}
        {entries.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border py-16 text-center">
            <Handshake className="mb-3 h-10 w-10 text-muted-foreground/30" />
            <p className="text-sm font-medium text-muted-foreground">
              No {tab === "lend" ? "lent" : "borrowed"} entries yet
            </p>
            {role === "admin" && (
              <button onClick={openAdd} className="mt-3 text-xs text-primary hover:underline">
                Add your first entry
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            <AnimatePresence initial={false}>
              {entries.map((entry) => {
                const overdue = isOverdue(entry);
                return (
                  <motion.div
                    key={entry.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, x: 16 }}
                    className={[
                      "glass-card rounded-xl p-4 transition-colors",
                      entry.isSettled ? "opacity-60" : "",
                      overdue ? "border-rose-500/30" : "",
                    ].join(" ")}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-start gap-3 flex-1 min-w-0">
                        {/* Avatar */}
                        <div
                          className={`flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl text-sm font-bold text-white ${
                            tab === "lend" ? "bg-emerald-500" : "bg-rose-500"
                          }`}
                        >
                          {entry.personName.charAt(0).toUpperCase()}
                        </div>

                        {/* Info */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <p className="font-semibold text-foreground">{entry.personName}</p>
                            {entry.isSettled ? (
                              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10px] font-bold uppercase text-emerald-600 dark:text-emerald-400">
                                <CheckCircle2 className="h-3 w-3" /> Settled
                              </span>
                            ) : overdue ? (
                              <span className="inline-flex items-center gap-1 rounded-full bg-rose-500/10 px-2 py-0.5 text-[10px] font-bold uppercase text-rose-600 dark:text-rose-400">
                                <Clock className="h-3 w-3" /> Overdue
                              </span>
                            ) : null}
                          </div>

                          <p className="mt-0.5 text-sm text-muted-foreground truncate">{entry.reason}</p>

                          <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
                            {entry.personPhone && (
                              <span className="flex items-center gap-1">
                                <Phone className="h-3 w-3" /> {entry.personPhone}
                              </span>
                            )}
                            <span className="flex items-center gap-1">
                              <User className="h-3 w-3" /> {formatDate(entry.date)}
                            </span>
                            {entry.expectedReturnDate && (
                              <span className={`flex items-center gap-1 ${overdue ? "text-rose-500" : ""}`}>
                                <CalendarClock className="h-3 w-3" />
                                Due {formatDate(entry.expectedReturnDate)}
                              </span>
                            )}
                          </div>

                          {entry.notes && (
                            <p className="mt-1.5 text-xs text-muted-foreground/80 italic">"{entry.notes}"</p>
                          )}
                        </div>
                      </div>

                      {/* Right: amount + actions */}
                      <div className="flex flex-col items-end gap-2 flex-shrink-0">
                        <p
                          className={`text-lg font-bold tabular-nums ${
                            tab === "lend"
                              ? "text-emerald-600 dark:text-emerald-400"
                              : "text-rose-600 dark:text-rose-400"
                          }`}
                        >
                          {fmt(entry.amount)}
                        </p>

                        {role === "admin" && !entry.isSettled && (
                          <div className="flex items-center gap-1">
                            <button
                              onClick={async () => {
                                const res = await APICalls.settleLedgerEntry(entry.id);
                                if (!res.success) alert(res.error);
                              }}
                              title="Mark as settled"
                              className="rounded-md px-2 py-1 text-xs font-medium bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/20 transition-colors"
                            >
                              Settle
                            </button>
                            <button
                              onClick={() => openEdit(entry)}
                              className="rounded-md p-1.5 text-muted-foreground hover:bg-primary/10 hover:text-primary transition-colors"
                              title="Edit"
                            >
                              <Edit2 className="h-3.5 w-3.5" />
                            </button>
                            <button
                              onClick={async () => {
                                if (window.confirm("Delete this entry?")) {
                                  const res = await APICalls.deleteLedgerEntry(entry.id);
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
                        {role === "admin" && entry.isSettled && (
                          <button
                            onClick={async () => {
                              if (window.confirm("Delete this entry?")) {
                                const res = await APICalls.deleteLedgerEntry(entry.id);
                                if (!res.success) alert(res.error);
                              }
                            }}
                            className="rounded-md p-1.5 text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-colors"
                            title="Delete"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        )}
      </motion.div>
    </>
  );
};

export default Ledger;
