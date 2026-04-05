import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, PlusCircle, Edit2 } from "lucide-react";
import { useStore } from "../../../store/useStore";
import type { Transaction } from "../../../types";
import TransactionForm from "../../common/TransactionForm";
import data from "../../../data/common.json";
import { APICalls } from "../../../apis/APICalls";

const tData = data.forms.transaction;

interface TransactionModalProps {
  isOpen: boolean;
  onClose: () => void;
  editTransaction?: Transaction;
}

const TransactionModal: React.FC<TransactionModalProps> = ({
  isOpen,
  onClose,
  editTransaction,
}) => {
  const { role, currency } = useStore();

  const handleSubmit = async (payload: Omit<Transaction, "id">) => {
    if (editTransaction) {
      const res = await APICalls.updateTransaction(editTransaction.id, payload);
      if (!res.success) { alert(res.error); return; }
    } else {
      const res = await APICalls.createTransaction(payload);
      if (!res.success) { alert(res.error); return; }
    }
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm"
          />

          {/* Modal */}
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
                {editTransaction ? (
                  <Edit2 className="h-4 w-4 text-primary" />
                ) : (
                  <PlusCircle className="h-4 w-4 text-primary" />
                )}
                {editTransaction ? tData.edit : tData.add}
              </h2>
              <button
                onClick={onClose}
                className="rounded-lg p-1.5 text-muted-foreground hover:bg-accent hover:text-foreground transition-colors"
                title="Close"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <TransactionForm
              initialData={editTransaction}
              onSubmit={handleSubmit}
              role={role}
              currency={currency}
            />
          </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
};

export default TransactionModal;
