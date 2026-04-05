import React from "react";
import { motion } from "framer-motion";
import { PlusCircle, Lock } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useStore } from "../store/useStore";
import TransactionTable from "../components/transactions/TransactionTable";

const Transactions: React.FC = () => {
  const { role } = useStore();
  const navigate = useNavigate();

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="flex flex-col gap-5 h-full"
    >
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-foreground">Transactions</h2>
          <p className="text-sm text-muted-foreground">
            Manage and review all your financial activity
          </p>
        </div>
        {role === "admin" ? (
          <button
            id="add-transaction-btn"
            onClick={() => navigate("/add-expense")}
            className="flex items-center gap-2 rounded-lg bg-primary p-2 sm:px-4 sm:py-2 text-sm font-semibold text-primary-foreground shadow-lg shadow-primary/20 hover:bg-primary/90 transition-colors"
          >
            <PlusCircle className="h-5 w-5" />
            <span className="hidden sm:inline">Add Transaction</span>
          </button>
        ) : (
          <div className="flex items-center gap-2 rounded-lg bg-muted px-4 py-2 text-sm text-muted-foreground">
            <Lock className="h-4 w-4" />
            Read-only mode
          </div>
        )}
      </div>

      <TransactionTable />
    </motion.div>
  );
};

export default Transactions;
