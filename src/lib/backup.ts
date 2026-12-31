import type {
  AssetSheet,
  Budget,
  Category,
  Expense,
  Income,
  RecurringRule,
  Report,
  Settings,
} from "../types";
import { DEFAULT_ASSETS } from "./constants";
import { todayISO } from "./dates";

const APP_ID = "expense-toolkit";
const VERSION = 1;

export interface BackupData {
  expenses: Expense[];
  categories: Category[];
  incomes: Income[];
  incomeCategories: Category[];
  budgets: Budget[];
  reports: Report[];
  recurring: RecurringRule[];
  assets: AssetSheet;
  settings: Settings;
}

export interface BackupFile {
  app: typeof APP_ID;
  version: typeof VERSION;
  exportedAt: string;
  data: BackupData;
}

/** Full-state snapshot for backup. Deliberately excludes the FX-rate cache —
 *  it's refetchable and keyed to a base currency, not user data. */
export function buildBackup(data: BackupData): BackupFile {
  return {
    app: APP_ID,
    version: VERSION,
    exportedAt: new Date().toISOString(),
    data,
  };
}

/** Save a full backup to the user's device. */
export function downloadBackup(data: BackupData): void {
  const blob = new Blob([JSON.stringify(buildBackup(data), null, 2)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `expense-toolkit-backup-${todayISO()}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

/** Parse failures as codes, translated at the UI boundary. */
export type BackupErrorCode =
  | "json"
  | "notBackup"
  | "version"
  | "missingData"
  | "malformed"
  | "malformedTx"
  | "malformedCat";

export interface ParsedBackup {
  data: BackupData | null;
  error?: BackupErrorCode;
}

function isEntryLike(v: unknown): v is { amount: unknown; date: unknown; categoryId: unknown } {
  return (
    typeof v === "object" &&
    v !== null &&
    "amount" in v &&
    "date" in v &&
    "categoryId" in v
  );
}

function isCategoryLike(v: unknown): v is { id: unknown; name: unknown } {
  return typeof v === "object" && v !== null && "id" in v && "name" in v;
}

function isAssetSheet(v: unknown): v is AssetSheet {
  if (typeof v !== "object" || v === null) return false;
  const { asOf, items } = v as Record<string, unknown>;
  return (
    typeof asOf === "string" &&
    Array.isArray(items) &&
    items.every(
      (a) =>
        typeof a === "object" &&
        a !== null &&
        typeof a.name === "string" &&
        typeof a.currency === "string" &&
        Number.isFinite(a.amount)
    )
  );
}

/**
 * Parse and validate a backup file. Never throws — malformed input surfaces as
 * an error string so the caller can show it without losing current state.
 */
export function parseBackup(text: string): ParsedBackup {
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    return { data: null, error: "json" };
  }

  if (
    typeof parsed !== "object" ||
    parsed === null ||
    (parsed as Record<string, unknown>).app !== APP_ID
  ) {
    return { data: null, error: "notBackup" };
  }
  if ((parsed as Record<string, unknown>).version !== VERSION) {
    return { data: null, error: "version" };
  }

  const data = (parsed as Record<string, unknown>).data;
  if (typeof data !== "object" || data === null) {
    return { data: null, error: "missingData" };
  }
  const d = data as Record<string, unknown>;

  const expenses = d.expenses;
  const categories = d.categories;
  const incomes = d.incomes;
  const incomeCategories = d.incomeCategories;
  const budgets = d.budgets;
  const reports = d.reports;
  // Backups written before recurring rules existed won't have this key —
  // treat it as empty rather than rejecting an otherwise-valid backup.
  const recurring = d.recurring ?? [];
  // Same for assets.
  const assets = d.assets ?? DEFAULT_ASSETS;
  const settings = d.settings;

  if (
    !Array.isArray(expenses) ||
    !Array.isArray(categories) ||
    !Array.isArray(incomes) ||
    !Array.isArray(incomeCategories) ||
    !Array.isArray(budgets) ||
    !Array.isArray(reports) ||
    !Array.isArray(recurring) ||
    !isAssetSheet(assets) ||
    typeof settings !== "object" ||
    settings === null
  ) {
    return { data: null, error: "malformed" };
  }

  if (!expenses.every(isEntryLike) || !incomes.every(isEntryLike)) {
    return { data: null, error: "malformedTx" };
  }
  if (!categories.every(isCategoryLike) || !incomeCategories.every(isCategoryLike)) {
    return { data: null, error: "malformedCat" };
  }

  return {
    data: {
      expenses: expenses as Expense[],
      categories: categories as Category[],
      incomes: incomes as Income[],
      incomeCategories: incomeCategories as Category[],
      budgets: budgets as Budget[],
      reports: reports as Report[],
      recurring: recurring as RecurringRule[],
      assets,
      settings: settings as Settings,
    },
  };
}
