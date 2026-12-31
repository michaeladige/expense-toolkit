import type { Asset } from "../types";
import type { BackupData } from "./backup";
import { fromISODate, toISODate } from "./dates";

/** What to do with everything dated before the fresh start. */
export type HistoryMode = "keep" | "clear";

/** Days before the end of a month from which "start over" means the next one. */
const LATE_IN_MONTH = 25;

/** The 1st of this month — or of the next one, when this one is almost over. */
export function defaultStartDate(now: Date): string {
  const shift = now.getDate() >= LATE_IN_MONTH ? 1 : 0;
  return toISODate(new Date(now.getFullYear(), now.getMonth() + shift, 1));
}

function dayBefore(iso: string): string {
  const d = fromISODate(iso);
  d.setDate(d.getDate() - 1);
  return toISODate(d);
}

function later(a: string | undefined, b: string): string {
  return a && a > b ? a : b;
}

export interface FreshStartOptions {
  /** Local "YYYY-MM-DD" — the first day of the new beginning. */
  start: string;
  history: HistoryMode;
  assets: Asset[];
}

/**
 * The full app state after starting over from `start`. Categories, budgets,
 * recurring rules and preferences always survive; that's the difference from
 * "Clear all". The report and catch-up watermarks move up to the day before, so
 * the abandoned gap neither nags nor turns into a batch of hollow reports.
 */
export function applyFreshStart(
  data: BackupData,
  { start, history, assets }: FreshStartOptions
): BackupData {
  const eve = dayBefore(start);
  const next: BackupData = {
    ...data,
    recurring: data.recurring.map((r) => ({
      ...r,
      startDate: later(r.startDate, start),
    })),
    assets: { asOf: start, items: assets },
    settings: {
      ...data.settings,
      freshStart: start,
      reportsSince: later(data.settings.reportsSince, eve),
      catchUpSkippedThrough: later(data.settings.catchUpSkippedThrough, eve),
    },
  };
  if (history === "keep") return next;
  return {
    ...next,
    expenses: data.expenses.filter((e) => e.date >= start),
    incomes: data.incomes.filter((e) => e.date >= start),
    reports: data.reports.filter((r) => r.endDate >= start),
    settings: {
      ...next.settings,
      noSpendDays: data.settings.noSpendDays?.filter((d) => d >= start),
    },
  };
}

/**
 * The dates an average for the month `viewedMonth` ("YYYY-MM") may draw on.
 * After a fresh start, spending from before it no longer sets the target — but
 * browsing back to an older month still grades it against its own history.
 */
export function baselineStart(
  freshStart: string | undefined,
  viewedMonth: string
): string {
  return freshStart && viewedMonth >= freshStart.slice(0, 7) ? freshStart : "";
}
