import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Handshake } from "lucide-react";
import { useStore } from "../../../store/useStore";
import { APICalls } from "../../../apis/APICalls";
import type { LedgerEntry, LedgerType } from "../../../types";

interface LedgerModalProps {
  isOpen: boolean;
  onClose: () => void;
  editEntry?: LedgerEntry;
}

const inputCls =
  "w-full rounded-lg border border-border bg-input px-3 py-2.5 text-sm text-foreground " +
  "placeholder:text-muted-foreground/60 focus:outline-none focus:ring-2 focus:ring-primary/30 " +
  "focus:border-primary/50 transition-all duration-150";

const emptyForm = (): Omit<LedgerEntry, "id"> => ({
  type: "lend",
  personName: "",
  personPhone: "",
  amount: 0,
  reason: "",
  date: new Date().toISOString().split("T")[0],
  expectedReturnDate: "",
  isSettled: false,
  settledDate: "",
  notes: "",
});

const LedgerModal: React.FC<LedgerModalProps> = ({ isOpen, onClose, editEntry }) => {
  const { role } = useStore();
  const [form, setForm] = useState(emptyForm());
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (isOpen) {
      setForm(
        editEntry
          ? {
              type: editEntry.type,
              personName: editEntry.personName,
              personPhone: editEntry.personPhone ?? "",
              amount: editEntry.amount,
              reason: editEntry.reason,
              date: editEntry.date,
              expectedReturnDate: editEntry.expectedReturnDate ?? "",
              isSettled: editEntry.isSettled,
              settledDate: editEntry.settledDate ?? "",
              notes: editEntry.notes ?? "",
            }
          : emptyForm()
      );
      setErrors({});
    }
  }, [isOpen, editEntry]);

  const set = <K extends keyof typeof form>(key: K, value: (typeof form)[K]) =>
    setForm((f) => ({ ...f, [key]: value }));

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!form.personName.trim()) errs.personName = "Person name is required";
    if (!form.amount || form.amount <= 0) errs.amount = "Enter a valid amount";
    if (!form.reason.trim()) errs.reason = "Reason is required";
    if (!form.date) errs.date = "Date is required";
    return errs;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }

    const payload: Omit<LedgerEntry, "id"> = {
      type: form.type,
      personName: form.personName.trim(),
      personPhone: form.personPhone?.trim() || undefined,
      amount: Number(form.amount),
      reason: form.reason.trim(),
      date: form.date,
      expectedReturnDate: form.expectedReturnDate || undefined,
      isSettled: form.isSettled,
      settledDate: form.settledDate || undefined,
      notes: form.notes?.trim() || undefined,
    };

    if (editEntry) {
      const res = await APICalls.updateLedgerEntry(editEntry.id, payload);
      if (!res.success) { alert(res.error); return; }
    } else {
      const res = await APICalls.addLedgerEntry(payload);
      if (!res.success) { alert(res.error); return; }
    }
    onClose();
  };

  const isLend = form.type === "lend";

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm"
          />
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 16 }}
              transition={{ type: "spring", damping: 28, stiffness: 320 }}
              className="w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-2xl overflow-y-auto max-h-[90vh]"
            >
            {/* Header */}
            <div className="mb-5 flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-base font-bold text-foreground">
                <Handshake className="h-4 w-4 text-primary" />
                {editEntry ? "Edit Entry" : "Add Ledger Entry"}
              </h2>
              <button onClick={onClose} className="rounded-lg p-1.5 text-muted-foreground hover:bg-accent hover:text-foreground transition-colors">
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Type toggle */}
              <div className="flex overflow-hidden rounded-xl border border-border">
                {(["lend", "borrow"] as LedgerType[]).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => set("type", t)}
                    className={`flex-1 py-2.5 text-sm font-semibold transition-all ${
                      form.type === t
                        ? t === "lend"
                          ? "bg-emerald-500 text-white"
                          : "bg-rose-500 text-white"
                        : "bg-card text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {t === "lend" ? "I Lent (They Owe Me)" : "I Borrowed (I Owe Them)"}
                  </button>
                ))}
              </div>

              <p className="text-xs text-muted-foreground -mt-1 px-1">
                {isLend
                  ? "You gave money to someone — they need to return it."
                  : "Someone gave you money — you need to return it."}
              </p>

              {/* Person name + phone */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    Person Name <span className="text-destructive">*</span>
                  </label>
                  <input
                    type="text"
                    value={form.personName}
                    onChange={(e) => set("personName", e.target.value)}
                    placeholder="Full name"
                    className={inputCls}
                    autoFocus
                  />
                  {errors.personName && <p className="mt-1 text-xs text-destructive">{errors.personName}</p>}
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    Phone (optional)
                  </label>
                  <input
                    type="tel"
                    value={form.personPhone}
                    onChange={(e) => set("personPhone", e.target.value)}
                    placeholder="+1 234 567 8900"
                    className={inputCls}
                  />
                </div>
              </div>

              {/* Amount + Date */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    Amount <span className="text-destructive">*</span>
                  </label>
                  <input
                    type="number"
                    min="0.01"
                    step="0.01"
                    value={form.amount || ""}
                    onChange={(e) => set("amount", parseFloat(e.target.value) || 0)}
                    placeholder="0.00"
                    className={inputCls}
                  />
                  {errors.amount && <p className="mt-1 text-xs text-destructive">{errors.amount}</p>}
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    Date Given/Taken <span className="text-destructive">*</span>
                  </label>
                  <input
                    type="date"
                    value={form.date}
                    onChange={(e) => set("date", e.target.value)}
                    className={`${inputCls} [color-scheme:light] dark:[color-scheme:dark]`}
                  />
                  {errors.date && <p className="mt-1 text-xs text-destructive">{errors.date}</p>}
                </div>
              </div>

              {/* Reason */}
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Reason <span className="text-destructive">*</span>
                </label>
                <input
                  type="text"
                  value={form.reason}
                  onChange={(e) => set("reason", e.target.value)}
                  placeholder="e.g. Emergency medical, Rent advance, Vacation trip"
                  className={inputCls}
                />
                {errors.reason && <p className="mt-1 text-xs text-destructive">{errors.reason}</p>}
              </div>

              {/* Expected return date */}
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Expected Return Date (optional)
                </label>
                <input
                  type="date"
                  value={form.expectedReturnDate}
                  onChange={(e) => set("expectedReturnDate", e.target.value)}
                  className={`${inputCls} [color-scheme:light] dark:[color-scheme:dark]`}
                />
              </div>

              {/* Notes */}
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Notes (optional)
                </label>
                <textarea
                  value={form.notes}
                  onChange={(e) => set("notes", e.target.value)}
                  placeholder="Any additional notes…"
                  rows={2}
                  className={`${inputCls} resize-none`}
                />
              </div>

              <button
                type="submit"
                className="mt-1 w-full rounded-xl bg-primary py-3 text-sm font-semibold text-white shadow-md shadow-primary/20 hover:bg-primary/90 active:scale-[0.98] transition-all"
              >
                {editEntry ? "Save Changes" : "Add Entry"}
              </button>
            </form>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
};

export default LedgerModal;
