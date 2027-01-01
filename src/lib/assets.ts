import type { AssetSheet, Entry, RateMap } from "../types";
import { netInBase, totalInBase } from "./summary";

export interface Balance {
  /** Sum of the entered assets, in the base currency. */
  opening: number;
  /** Income and expenses logged from `asOf` through today. */
  income: number;
  expense: number;
  /** opening + income - expense. */
  current: number;
  /** True if a rate was missing, so the figures are approximate. */
  missing: boolean;
}

/**
 * Where the money stands today: the entered amounts plus everything logged
 * since. Amounts are as of the *start* of `asOf`, so that day's own entries
 * count; entries dated in the future don't yet. (A sheet set for a coming day
 * already counts that day, or income split off its amounts would look missing.) Only the total moves — entries
 * don't record which account they were paid from.
 */
export function currentBalance(
  sheet: AssetSheet,
  incomes: Entry[],
  expenses: Entry[],
  today: string,
  base: string,
  rates: RateMap
): Balance {
  const until = sheet.asOf > today ? sheet.asOf : today;
  const counts = (e: Entry) => e.date >= sheet.asOf && e.date <= until;
  const opening = totalInBase(sheet.items, base, rates);
  const flow = netInBase(incomes.filter(counts), expenses.filter(counts), base, rates);
  return {
    opening: opening.total,
    income: flow.income,
    expense: flow.expense,
    current: opening.total + flow.net,
    missing: opening.missing || flow.missing,
  };
}
