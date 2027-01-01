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
import type { BackupData } from "./backup";
import {
  DEFAULT_ASSETS,
  DEFAULT_CATEGORIES,
  DEFAULT_INCOME_CATEGORIES,
  DEFAULT_SETTINGS,
  OTHER_EXPENSE_ID,
  OTHER_INCOME_ID,
} from "./constants";

/**
 * Record key -> epoch ms of the user's last change to that record. Kept beside
 * the data rather than inside it, so one map covers entries, single settings
 * and deletions alike:
 *
 * - stamp, record present: last edited then.
 * - stamp, record absent: deleted then (a tombstone).
 * - no stamp: never touched by the user — a seed category, a default setting, or
 *   something the app generated. Loses to any stamped version or tombstone.
 */
export type Stamps = Record<string, number>;

/** Everything two devices need to exchange to agree with each other. */
export interface Snapshot {
  data: BackupData;
  stamps: Stamps;
}

/** Settings that describe this device rather than the user. Never synced. */
const LOCAL_SETTINGS: ReadonlySet<string> = new Set(["notificationsEnabled"]);

/** State of a brand-new install; the baseline for a first set of stamps. */
export const EMPTY_DATA: BackupData = {
  expenses: [],
  categories: DEFAULT_CATEGORIES,
  incomes: [],
  incomeCategories: DEFAULT_INCOME_CATEGORIES,
  budgets: [],
  reports: [],
  recurring: [],
  assets: DEFAULT_ASSETS,
  settings: DEFAULT_SETTINGS,
};

type Records = Map<string, unknown>;

/** Records with their stamps, possibly only some of a device's. */
export interface RecordSet {
  records: Records;
  stamps: Stamps;
}

/** Split the state into independently mergeable records. */
export function toRecords(data: BackupData): Records {
  const out: Records = new Map();
  for (const e of data.expenses) out.set(`expense:${e.id}`, e);
  for (const e of data.incomes) out.set(`income:${e.id}`, e);
  for (const c of data.categories) out.set(`category:${c.id}`, c);
  for (const c of data.incomeCategories) out.set(`incomeCategory:${c.id}`, c);
  // By category, not id: there's one budget per category, and two devices
  // setting the same one independently must not end up with both.
  for (const b of data.budgets) out.set(`budget:${b.categoryId}`, b);
  for (const r of data.reports) out.set(`report:${r.id}`, r);
  for (const r of data.recurring) out.set(`recurring:${r.id}`, r);
  // One record: `asOf` only means something together with its amounts.
  if (data.assets.asOf) out.set("assets:sheet", data.assets);
  for (const [k, v] of Object.entries(data.settings)) {
    if (k === "noSpendDays" || LOCAL_SETTINGS.has(k) || v === undefined) continue;
    out.set(`setting:${k}`, v);
  }
  // Per day, so marks made on two devices add up instead of one list winning.
  for (const d of data.settings.noSpendDays ?? []) out.set(`noSpend:${d}`, true);
  return out;
}

/** Inverse of `toRecords`. `localSettings` supplies the per-device settings. */
export function fromRecords(records: Records, localSettings: Settings): BackupData {
  const pick = <T>(prefix: string): T[] =>
    [...records].filter(([k]) => k.startsWith(`${prefix}:`)).map(([, v]) => v as T);

  const settings: Record<string, unknown> = {
    baseCurrency: DEFAULT_SETTINGS.baseCurrency,
  };
  for (const [k, v] of Object.entries(localSettings)) {
    if (LOCAL_SETTINGS.has(k)) settings[k] = v;
  }
  const noSpendDays: string[] = [];
  for (const [k, v] of records) {
    if (k.startsWith("setting:")) settings[k.slice("setting:".length)] = v;
    if (k.startsWith("noSpend:")) noSpendDays.push(k.slice("noSpend:".length));
  }
  if (noSpendDays.length > 0) settings.noSpendDays = noSpendDays.sort();

  const newestFirst = (a: Expense | Income, b: Expense | Income) =>
    b.createdAt.localeCompare(a.createdAt);
  return {
    expenses: pick<Expense>("expense").sort(newestFirst),
    incomes: pick<Income>("income").sort(newestFirst),
    categories: pick<Category>("category"),
    incomeCategories: pick<Category>("incomeCategory"),
    budgets: pick<Budget>("budget"),
    reports: pick<Report>("report"),
    recurring: pick<RecurringRule>("recurring"),
    assets: (records.get("assets:sheet") as AssetSheet | undefined) ?? DEFAULT_ASSETS,
    settings: settings as unknown as Settings,
  };
}

/** Comparable form of a record, minus what the app maintains by itself. */
function fingerprint(key: string, value: unknown): string {
  if (key.startsWith("recurring:")) {
    return JSON.stringify({ ...(value as RecurringRule), lastApplied: undefined });
  }
  return JSON.stringify(value);
}

/** Records the app creates on its own, identically on every device. */
function isGenerated(key: string): boolean {
  return (
    key.startsWith("report:") ||
    key.startsWith("expense:rec:") ||
    key.startsWith("income:rec:") ||
    key === "setting:reportsSince"
  );
}

/**
 * Stamps after the state went from `prev` to `next`. Diffing the state instead
 * of stamping in each mutator means restore, "Clear all" and a fresh start are
 * covered without special cases: whatever they drop becomes a tombstone.
 *
 * A generated record appearing for the first time gets no stamp. Otherwise a
 * device that was offline would re-create rent the user already corrected or
 * deleted elsewhere, and win simply by having done it later.
 *
 * Returns `stamps` itself when nothing changed.
 */
export function stampChanges(
  prev: BackupData,
  next: BackupData,
  stamps: Stamps,
  now: number
): Stamps {
  const before = toRecords(prev);
  const after = toRecords(next);
  const changed: Stamps = {};
  // Never at or below the stamp being replaced, or an edit made on a device
  // whose clock runs behind would lose to the version it was editing.
  const touch = (key: string) => {
    changed[key] = Math.max(now, (stamps[key] ?? 0) + 1);
  };

  for (const [key, value] of after) {
    const old = before.get(key);
    if (old === value) continue;
    if (old === undefined) {
      if (!isGenerated(key) || stamps[key] !== undefined) touch(key);
    } else if (fingerprint(key, old) !== fingerprint(key, value)) {
      touch(key);
    }
  }
  for (const key of before.keys()) if (!after.has(key)) touch(key);

  return Object.keys(changed).length > 0 ? { ...stamps, ...changed } : stamps;
}

/** JSON with sorted keys, so equal records compare equal on every device. */
function canonical(value: unknown): string {
  return JSON.stringify(value, (_, v: unknown) =>
    typeof v === "object" && v !== null && !Array.isArray(v)
      ? Object.fromEntries(Object.entries(v).sort(([a], [b]) => (a < b ? -1 : 1)))
      : v
  );
}

/** Small non-cryptographic hash (cyrb53), to remember a version cheaply. */
function hash(text: string): string {
  let a = 0xdeadbeef;
  let b = 0x41c6ce57;
  for (let i = 0; i < text.length; i++) {
    const c = text.charCodeAt(i);
    a = Math.imul(a ^ c, 2654435761);
    b = Math.imul(b ^ c, 1597334677);
  }
  a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909);
  b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
  return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36);
}

/**
 * Every record and tombstone with its JSON (null for a tombstone) and a print
 * that changes whenever the value or its stamp does.
 */
export function fingerprints(
  source: Snapshot | RecordSet
): Map<string, { json: string | null; print: string }> {
  const records = "data" in source ? toRecords(source.data) : source.records;
  const out = new Map<string, { json: string | null; print: string }>();
  for (const key of new Set([...records.keys(), ...Object.keys(source.stamps)])) {
    const json = records.has(key) ? canonical(records.get(key)) : null;
    out.set(key, { json, print: hash(`${source.stamps[key] ?? 0}|${json}`) });
  }
  return out;
}

/** Same pick on every device, whichever side it's called from. */
function tieBreak(key: string, a: unknown, b: unknown): unknown {
  if (key.startsWith("report:")) {
    // Two devices wrote the same report; the later one had more to go on.
    const [x, y] = [(a as Report).generatedAt, (b as Report).generatedAt];
    if (x !== y) return x > y ? a : b;
  }
  return canonical(a) <= canonical(b) ? a : b;
}

/** Entries, rules and budgets whose category was deleted on the other device. */
function reattachOrphans(data: BackupData): BackupData {
  const expenseIds = new Set(data.categories.map((c) => c.id));
  const incomeIds = new Set(data.incomeCategories.map((c) => c.id));
  const fix = <T extends { categoryId: string }>(e: T, ids: Set<string>, other: string): T =>
    ids.has(e.categoryId) ? e : { ...e, categoryId: other };
  return {
    ...data,
    expenses: data.expenses.map((e) => fix(e, expenseIds, OTHER_EXPENSE_ID)),
    incomes: data.incomes.map((e) => fix(e, incomeIds, OTHER_INCOME_ID)),
    recurring: data.recurring.map((r) =>
      r.kind === "income"
        ? fix(r, incomeIds, OTHER_INCOME_ID)
        : fix(r, expenseIds, OTHER_EXPENSE_ID)
    ),
    budgets: data.budgets.filter(
      (b) => b.categoryId === "all" || expenseIds.has(b.categoryId)
    ),
  };
}

/**
 * Fold another device's records into the local state, record by record, latest
 * change winning. `remote` may be partial: a record it neither holds nor has a
 * stamp for is left alone. Gives the same records whichever side is `local`,
 * and merging again changes nothing, so devices converge regardless of who
 * syncs first or how often.
 *
 * Returns null when there's nothing to change.
 */
export function mergeRecords(local: Snapshot, remote: RecordSet): Snapshot | null {
  const merged = toRecords(local.data);
  const stamps: Stamps = { ...local.stamps };
  let changed = false;

  for (const key of new Set([...remote.records.keys(), ...Object.keys(remote.stamps)])) {
    const a = merged.get(key);
    const b = remote.records.get(key);
    const at = local.stamps[key] ?? 0;
    const bt = remote.stamps[key] ?? 0;
    let winner: unknown;
    if (at !== bt) winner = at > bt ? a : b;
    else winner = a === undefined ? b : b === undefined ? a : tieBreak(key, a, b);

    if (winner !== undefined && key.startsWith("recurring:")) {
      // Progress, not an edit: keep the furthest whichever version won, so an
      // occurrence one device already wrote isn't written again.
      const applied = [a, b]
        .map((r) => (r as RecurringRule | undefined)?.lastApplied)
        .filter((d): d is string => d !== undefined)
        .sort()
        .pop();
      if (applied) winner = { ...(winner as RecurringRule), lastApplied: applied };
    }

    if (bt > at) {
      stamps[key] = bt;
      changed = true;
    }
    if (canonical(winner) === canonical(a)) continue;
    changed = true;
    if (winner === undefined) merged.delete(key); // the later change was a deletion
    else merged.set(key, winner);
  }

  if (!changed) return null;
  return { data: reattachOrphans(fromRecords(merged, local.data.settings)), stamps };
}
