import type { Asset } from "../types";
import { CURRENCIES } from "../lib/constants";
import { useI18n } from "../lib/i18n/I18nContext";
import { emptyDraft, type AssetDraft } from "./assetDraft";
import styles from "./AssetEditor.module.css";

interface Props {
  drafts: AssetDraft[];
  defaultCurrency: Asset["currency"];
  onChange: (drafts: AssetDraft[]) => void;
}

/** Editable list of accounts, shared by the balance card and the fresh start. */
export function AssetEditor({ drafts, defaultCurrency, onChange }: Props) {
  const { t } = useI18n();
  const patch = (id: string, data: Partial<AssetDraft>) =>
    onChange(drafts.map((d) => (d.id === id ? { ...d, ...data } : d)));

  return (
    <div className={styles.wrap}>
      {drafts.map((d) => (
        <div key={d.id} className={styles.row}>
          <input
            className={`input ${styles.name}`}
            placeholder={t("assets.namePlaceholder")}
            aria-label={t("assets.name")}
            value={d.name}
            onChange={(e) => patch(d.id, { name: e.target.value })}
          />
          <input
            className={`input ${styles.amount}`}
            type="number"
            inputMode="decimal"
            step="any"
            placeholder="0.00"
            aria-label={t("assets.amount")}
            value={d.amount}
            onChange={(e) => patch(d.id, { amount: e.target.value })}
          />
          <select
            className={`select ${styles.currency}`}
            aria-label={t("assets.currency")}
            value={d.currency}
            onChange={(e) => patch(d.id, { currency: e.target.value })}
          >
            {CURRENCIES.map((c) => (
              <option key={c.code} value={c.code}>
                {c.code}
              </option>
            ))}
          </select>
          <button
            type="button"
            className="btn btn-ghost btn-icon btn-danger"
            aria-label={t("assets.remove", { name: d.name || t("assets.unnamed") })}
            onClick={() => onChange(drafts.filter((x) => x.id !== d.id))}
          >
            ✕
          </button>
        </div>
      ))}
      <button
        type="button"
        className={`btn ${styles.add}`}
        onClick={() => onChange([...drafts, emptyDraft(defaultCurrency)])}
      >
        {t("assets.add")}
      </button>
    </div>
  );
}
