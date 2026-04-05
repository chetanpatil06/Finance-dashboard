import React, { useState, useEffect } from "react";
import { HelpCircle, FileText, Calendar, Wallet, RefreshCcw } from "lucide-react";
import type { Transaction, Category, TransactionType } from "../../../types";
import data from "../../../data/common.json";

const categories = data.categories as Category[];
const tData = data.forms.transaction;

interface TransactionFormProps {
  initialData?: Partial<Transaction>;
  onSubmit: (payload: Omit<Transaction, "id">) => void;
  submitLabel?: string;
  role: "admin" | "viewer";
  currency: string;
}

const inputCls =
  "w-full rounded-xl border border-border bg-input px-4 py-2.5 text-sm text-foreground " +
  "placeholder:text-muted-foreground/60 outline-none " +
  "focus:ring-2 focus:ring-primary/30 focus:border-primary/50 transition-all duration-150";

const TransactionForm: React.FC<TransactionFormProps> = ({
  initialData,
  onSubmit,
  submitLabel,
  role,
  currency,
}) => {
  const [form, setForm] = useState({
    description: initialData?.description ?? "",
    customName: initialData?.category === "Other" ? (initialData?.description ?? "") : "",
    amount: initialData?.amount?.toString() ?? "",
    category: (initialData?.category as Category) ?? ("Food & Dining" as Category),
    type: initialData?.type ?? ("expense" as TransactionType),
    date: initialData?.date?.split("T")[0] ?? new Date().toISOString().split("T")[0],
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const isOther = form.category === "Other";

  useEffect(() => {
    if (initialData) {
      const isOtherCat = initialData.category === "Other";
      setForm({
        description: isOtherCat ? "" : (initialData.description ?? ""),
        amount: initialData.amount?.toString() ?? "",
        category: (initialData.category as Category) ?? "Food & Dining",
        type: initialData.type ?? "expense",
        date: initialData.date?.split("T")[0] ?? new Date().toISOString().split("T")[0],
        customName: isOtherCat ? (initialData.description ?? "") : "",
      });
    }
  }, [initialData]);

  const handleCategoryChange = (newCat: Category) => {
    setForm((f) => {
      const nowOther = newCat === "Other";
      const wasOther = f.category === "Other";
      return {
        ...f,
        category: newCat,
        customName: nowOther && !wasOther ? f.description : f.customName,
        description: !nowOther && wasOther ? f.customName : f.description,
      };
    });
  };

  const handleSubmit = React.useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    const desc = isOther ? form.customName : form.description;

    if (!desc.trim()) {
      errs[isOther ? "customName" : "description"] = isOther ? tData.errors.customDesc : tData.errors.desc;
    }
    if (!form.amount || isNaN(Number(form.amount)) || Number(form.amount) <= 0) {
      errs.amount = tData.errors.amount;
    }
    if (!form.date) {
      errs.date = tData.errors.date;
    }

    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }

    setIsSubmitting(true);
    // Simulate brief network delay for UX transition
    await new Promise(resolve => setTimeout(resolve, 400));
    
    try {
      await onSubmit({
        description: desc.trim(),
        amount: parseFloat(form.amount),
        category: form.category,
        type: form.type,
        date: new Date(form.date).toISOString(),
      });
    } finally {
      setIsSubmitting(false);
    }
  }, [isOther, form, onSubmit]);

  const isDisabled = role !== "admin";

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* Type Toggle */}
      <div className="flex overflow-hidden rounded-xl border border-border">
        {(["income", "expense"] as TransactionType[]).map((t) => (
          <button
            key={t}
            type="button"
            disabled={isDisabled}
            onClick={() => setForm((f) => ({ ...f, type: t }))}
            className={`flex-1 py-2.5 text-sm font-semibold transition-all ${
              form.type === t
                ? t === "income"
                  ? "bg-emerald-500 text-white"
                  : "bg-rose-500 text-white"
                : "bg-card text-muted-foreground hover:text-foreground"
            } ${isDisabled ? "opacity-50 cursor-not-allowed" : ""}`}
          >
            {t === "income" ? tData.type.income : tData.type.expense}
          </button>
        ))}
      </div>

      {/* Amount + Date */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            <span className="flex h-3.5 w-3.5 items-center justify-center font-bold">{currency}</span> Amount
          </label>
          <input
            type="number"
            step="0.01"
            min="0.01"
            required
            disabled={isDisabled}
            placeholder={tData.placeholders.amount}
            value={form.amount}
            onChange={(e) => setForm((f) => ({ ...f, amount: e.target.value }))}
            className={inputCls}
          />
          {errors.amount && <p className="text-[10px] text-destructive font-medium">{errors.amount}</p>}
        </div>
        <div className="space-y-1.5">
          <label className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            <Calendar className="h-3.5 w-3.5" /> Date
          </label>
          <input
            type="date"
            required
            disabled={isDisabled}
            value={form.date}
            onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))}
            className={`${inputCls} [color-scheme:light] dark:[color-scheme:dark]`}
          />
          {errors.date && <p className="text-[10px] text-destructive font-medium">{errors.date}</p>}
        </div>
      </div>

      {/* Description / Expenditure Name */}
      <div className="space-y-1.5">
        <label className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          {isOther ? <HelpCircle className="h-3.5 w-3.5" /> : <FileText className="h-3.5 w-3.5" />}
          {isOther ? "Expenditure Name" : "Description"}
        </label>
        <input
          type="text"
          required
          disabled={isDisabled}
          placeholder={isOther ? tData.placeholders.customDesc : tData.placeholders.desc}
          value={isOther ? form.customName : form.description}
          onChange={(e) =>
            isOther
              ? setForm((f) => ({ ...f, customName: e.target.value }))
              : setForm((f) => ({ ...f, description: e.target.value }))
          }
          className={inputCls}
        />
        {errors.description && <p className="text-[10px] text-destructive font-medium">{errors.description}</p>}
        {errors.customName && <p className="text-[10px] text-destructive font-medium">{errors.customName}</p>}
      </div>

      {/* Category */}
      <div className="space-y-1.5">
        <label className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          <Wallet className="h-3.5 w-3.5" /> Category
        </label>
        <select
          disabled={isDisabled}
          value={form.category}
          onChange={(e) => handleCategoryChange(e.target.value as Category)}
          className={inputCls}
        >
          {categories.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      <button
        type="submit"
        disabled={isDisabled || isSubmitting}
        className="w-full flex items-center justify-center gap-2 rounded-xl bg-primary py-3 text-sm font-bold text-white shadow-md shadow-primary/20 hover:bg-primary/90 active:scale-[0.98] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {isSubmitting ? (
          <>
            <RefreshCcw className="h-4 w-4 animate-spin" />
            {initialData?.id ? "Updating..." : "Processing..."}
          </>
        ) : (
          submitLabel ?? (initialData?.id ? tData.save : tData.add)
        )}
      </button>

      {isDisabled && (
        <p className="text-center text-[10px] text-muted-foreground italic">
          Switch to Admin role to add or edit data.
        </p>
      )}
    </form>
  );
};

export default TransactionForm;
