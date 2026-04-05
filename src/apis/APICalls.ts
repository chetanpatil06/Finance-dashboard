import { useStore } from "../store/useStore";
import type { Transaction, LedgerEntry } from "../types";

/**
 * Standard API Response Wrapper
 */
export interface StandardApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

/**
 * LeafLedger API Facade
 * 
 * This module centralizes all data interactions for the application.
 * Currently, it wraps the Zustand store actions to simulate a backend,
 * but can be easily swapped for Axios/Fetch calls in the future.
 */
export const APICalls = {
  // ── Transactions ─────────────────────────────────────────────────
  
  /**
   * Fetch all transactions from the local store.
   */
  getTransactions: async (): Promise<StandardApiResponse<Transaction[]>> => {
    try {
      const { transactions } = useStore.getState();
      return { success: true, data: transactions };
    } catch (err) {
      return { success: false, error: "Failed to fetch transactions" };
    }
  },

  /**
   * Create a new transaction.
   */
  createTransaction: async (payload: Omit<Transaction, "id">): Promise<StandardApiResponse<void>> => {
    try {
      const { addTransaction, role } = useStore.getState();
      if (role !== "admin") throw new Error("Unauthorized: Admin role required.");
      
      addTransaction(payload);
      return { success: true, message: "Transaction created successfully" };
    } catch (err: any) {
      return { success: false, error: err.message || "Failed to create transaction" };
    }
  },

  /**
   * Update an existing transaction.
   */
  updateTransaction: async (id: string, payload: Partial<Omit<Transaction, "id">>): Promise<StandardApiResponse<void>> => {
    try {
      const { updateTransaction, role } = useStore.getState();
      if (role !== "admin") throw new Error("Unauthorized: Admin role required.");

      updateTransaction(id, payload);
      return { success: true, message: "Transaction updated successfully" };
    } catch (err: any) {
      return { success: false, error: err.message || "Failed to update transaction" };
    }
  },

  /**
   * Delete a transaction.
   */
  deleteTransaction: async (id: string): Promise<StandardApiResponse<void>> => {
    try {
      const { deleteTransaction, role } = useStore.getState();
      if (role !== "admin") throw new Error("Unauthorized: Admin role required.");

      deleteTransaction(id);
      return { success: true, message: "Transaction deleted successfully" };
    } catch (err: any) {
      return { success: false, error: err.message || "Failed to delete transaction" };
    }
  },

  // ── Monthly Budget ───────────────────────────────────────────────────────

  /**
   * Set or update a monthly budget limit.
   */
  setMonthlyBudget: async (year: number, month: number, amount: number): Promise<StandardApiResponse<void>> => {
    try {
      const { setMonthlyBudget } = useStore.getState();
      setMonthlyBudget(year, month, amount);
      return { success: true, message: "Budget updated successfully" };
    } catch (err) {
      return { success: false, error: "Failed to set budget" };
    }
  },

  /**
   * Remove a budget for a given month.
   */
  clearMonthlyBudget: async (year: number, month: number): Promise<StandardApiResponse<void>> => {
    try {
      const { clearMonthlyBudget } = useStore.getState();
      clearMonthlyBudget(year, month);
      return { success: true, message: "Budget cleared successfully" };
    } catch (err) {
      return { success: false, error: "Failed to clear budget" };
    }
  },

  // ── Ledger (Borrow / Lend) ───────────────────────────────────────────────────────

  /**
   * Add a new entry to the ledger.
   */
  addLedgerEntry: async (payload: Omit<LedgerEntry, "id">): Promise<StandardApiResponse<void>> => {
    try {
      const { addLedgerEntry, role } = useStore.getState();
      if (role !== "admin") throw new Error("Unauthorized: Admin role required.");

      addLedgerEntry(payload);
      return { success: true, message: "Ledger entry added" };
    } catch (err: any) {
      return { success: false, error: err.message || "Failed to add ledger entry" };
    }
  },

  /**
   * Update an existing ledger entry.
   */
  updateLedgerEntry: async (id: string, payload: Partial<Omit<LedgerEntry, "id">>): Promise<StandardApiResponse<void>> => {
    try {
      const { updateLedgerEntry, role } = useStore.getState();
      if (role !== "admin") throw new Error("Unauthorized: Admin role required.");

      updateLedgerEntry(id, payload);
      return { success: true, message: "Ledger entry updated" };
    } catch (err: any) {
      return { success: false, error: err.message || "Failed to update ledger entry" };
    }
  },

  /**
   * Settle a ledger entry.
   */
  settleLedgerEntry: async (id: string): Promise<StandardApiResponse<void>> => {
    try {
      const { settleLedgerEntry, role } = useStore.getState();
      if (role !== "admin") throw new Error("Unauthorized: Admin role required.");

      settleLedgerEntry(id);
      return { success: true, message: "Ledger entry settled" };
    } catch (err: any) {
      return { success: false, error: err.message || "Failed to settle ledger entry" };
    }
  },

  /**
   * Delete a ledger entry.
   */
  deleteLedgerEntry: async (id: string): Promise<StandardApiResponse<void>> => {
    try {
      const { deleteLedgerEntry, role } = useStore.getState();
      if (role !== "admin") throw new Error("Unauthorized: Admin role required.");

      deleteLedgerEntry(id);
      return { success: true, message: "Ledger entry deleted" };
    } catch (err: any) {
      return { success: false, error: err.message || "Failed to delete ledger entry" };
    }
  },
};
