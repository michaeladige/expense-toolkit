import type { Asset } from "../types";

/** An asset mid-edit: the amount stays text so it can be blank or half-typed. */
export interface AssetDraft {
  id: string;
  name: string;
  amount: string;
  currency: string;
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

/**
 * Drafts back to assets. Untouched rows are dropped; null means a named row has
 * no usable amount, which would otherwise silently understate the balance.
 */
export function fromDrafts(drafts: AssetDraft[], unnamed: string): Asset[] | null {
  const out: Asset[] = [];
  for (const d of drafts) {
    const name = d.name.trim();
    if (!name && !d.amount.trim()) continue;
    const amount = parseFloat(d.amount);
    if (!Number.isFinite(amount)) return null;
    out.push({ id: d.id, name: name || unnamed, amount, currency: d.currency });
  }
  return out;
}
