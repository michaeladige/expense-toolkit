import type { Asset, Income } from "../types";

/** An asset mid-edit: the amount stays text so it can be blank or half-typed. */
export interface AssetDraft {
  id: string;
  name: string;
  amount: string;
  currency: string;
  /** Part of the amount to log as income; absent until asked for. */
  income?: { amount: string; categoryId: string };
}

export function emptyDraft(currency: string): AssetDraft {
  const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  return { id, name: "", amount: "", currency };
}

/** Existing assets as drafts, or one blank row to fill in. */
export function toDrafts(items: Asset[], currency: string): AssetDraft[] {
  if (items.length === 0) return [emptyDraft(currency)];
  return items.map((a) => ({ ...a, amount: String(a.amount) }));
}

/** A starting income ready for the store, which adds the id. */
export type IncomeDraft = Omit<Income, "id" | "createdAt">;

export type DraftError = "amount" | "income";

/** How a draft's amount divides, or null while the income part isn't usable. */
export function splitDraft(d: AssetDraft): { rest: number; income: number } | null {
  const amount = parseFloat(d.amount);
  const income = parseFloat(d.income?.amount ?? "");
  if (!Number.isFinite(amount) || !(income > 0) || income > amount) return null;
  // Rounded, or 0.3 - 0.1 would show as 0.19999999999999998 when edited next.
  return { rest: Number((amount - income).toFixed(8)), income };
}

/**
 * Drafts back to assets, plus the parts to log as income on `date`. Those parts
 * come off the asset: the balance adds income dated from the sheet's date on, so
 * leaving them in would count the money twice.
 *
 * Untouched rows are dropped. A named row without a usable amount is an error,
 * as it would otherwise silently understate the balance.
 */
export function fromDrafts(
  drafts: AssetDraft[],
  unnamed: string,
  date: string
): { items: Asset[]; incomes: IncomeDraft[] } | { error: DraftError } {
  const items: Asset[] = [];
  const incomes: IncomeDraft[] = [];
  for (const d of drafts) {
    const name = d.name.trim();
    const wantsIncome = !!d.income?.amount.trim();
    if (!name && !d.amount.trim() && !wantsIncome) continue;
    let amount = parseFloat(d.amount);
    if (!Number.isFinite(amount)) return { error: "amount" };
    if (d.income && wantsIncome) {
      const split = splitDraft(d);
      if (!split) return { error: "income" };
      amount = split.rest;
      incomes.push({
        amount: split.income,
        currency: d.currency,
        categoryId: d.income.categoryId,
        date,
        note: name || undefined,
      });
    }
    items.push({ id: d.id, name: name || unnamed, amount, currency: d.currency });
  }
  return { items, incomes };
}
