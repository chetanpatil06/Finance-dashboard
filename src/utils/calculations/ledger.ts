/**
 * Ledger calculation utilities — STRICTLY for peer-to-peer borrow/lend tracking.
 * Independent from transactions. Never include in dashboard or insights totals.
 */

import type { LedgerEntry } from "../../types";

/** Total unsettled amount lent out (they owe you). */
export function getTotalLent(entries: LedgerEntry[]): number {
  return entries
    .filter((e) => e.type === "lend" && !e.isSettled)
    .reduce((sum, e) => sum + e.amount, 0);
}

/** Total unsettled amount borrowed (you owe them). */
export function getTotalBorrowed(entries: LedgerEntry[]): number {
  return entries
    .filter((e) => e.type === "borrow" && !e.isSettled)
    .reduce((sum, e) => sum + e.amount, 0);
}

/**
 * Net ledger balance = totalLent − totalBorrowed.
 * Positive → overall net creditor; Negative → net debtor.
 */
export function getLedgerNetBalance(entries: LedgerEntry[]): number {
  return getTotalLent(entries) - getTotalBorrowed(entries);
}

/**
 * Net balance for a specific person across all unsettled entries.
 * Positive → they owe you; Negative → you owe them.
 */
export function getPersonNetBalance(entries: LedgerEntry[], personName: string): number {
  const relevant = entries.filter(
    (e) => e.personName === personName && !e.isSettled
  );
  const lent = relevant
    .filter((e) => e.type === "lend")
    .reduce((sum, e) => sum + e.amount, 0);
  const borrowed = relevant
    .filter((e) => e.type === "borrow")
    .reduce((sum, e) => sum + e.amount, 0);
  return lent - borrowed;
}
