import { useState } from "react";
import type { AssetSheet, Category } from "../types";
import type { Balance } from "../lib/assets";
import { formatMoney } from "../lib/currency";
import { fromISODate, todayISO } from "../lib/dates";
import { useI18n } from "../lib/i18n/I18nContext";
import { AssetEditor } from "./AssetEditor";
import { fromDrafts, toDrafts, type AssetDraft, type DraftError, type IncomeDraft } from "./assetDraft";
import styles from "./AssetsPanel.module.css";

interface Props {
  assets: AssetSheet;
  balance: Balance;
  baseCurrency: string;
  incomeCategories: Category[];
  /** `incomes` are already taken off the sheet's amounts; log them too. */
  onSave: (sheet: AssetSheet, incomes: IncomeDraft[]) => void;
}

export function AssetsPanel({ assets, balance, baseCurrency, incomeCategories, onSave }: Props) {
  const { t, locale } = useI18n();
  // Non-null while editing.
  const [drafts, setDrafts] = useState<AssetDraft[] | null>(null);
  const [asOf, setAsOf] = useState("");
  const [error, setError] = useState<DraftError | null>(null);

  function edit() {
    setDrafts(toDrafts(assets.items, baseCurrency));
    setAsOf(assets.asOf || todayISO());
    setError(null);
  }

  function changeDrafts(next: AssetDraft[]) {
    setDrafts(next);
    setError(null);
  }

  function save(e: React.FormEvent) {
    e.preventDefault();
    const result = fromDrafts(drafts ?? [], t("assets.unnamed"), asOf);
    if ("error" in result) {
      setError(result.error);
      return;
    }
    onSave({ asOf, items: result.items }, result.incomes);
    setDrafts(null);
  }

  const money = (n: number) =>
    `${balance.missing ? "≈" : ""}${formatMoney(n, baseCurrency)}`;

  return (
    <div className="card">
      <h2>{t("assets.title")}</h2>
      {drafts ? (
        <form className={styles.form} onSubmit={save}>
          <div className="field">
            <label htmlFor="assets-as-of">{t("assets.asOf")}</label>
            <input
              id="assets-as-of"
              className="input"
              type="date"
              required
              value={asOf}
              onChange={(e) => setAsOf(e.target.value)}
            />
          </div>
          <AssetEditor
            drafts={drafts}
            defaultCurrency={baseCurrency}
            incomeCategories={incomeCategories}
            date={asOf}
            onChange={changeDrafts}
          />
          <p className={`muted ${styles.hint}`}>{t("assets.hint")}</p>
          {error && (
            <p className={styles.error} role="alert">
              {t(`assets.error.${error}`)}
            </p>
          )}
          <div className={styles.actions}>
            <button type="submit" className="btn btn-primary">
              {t("assets.save")}
            </button>
            <button type="button" className="btn btn-ghost" onClick={() => setDrafts(null)}>
              {t("assets.cancel")}
            </button>
          </div>
        </form>
      ) : assets.items.length === 0 ? (
        <>
          <p className="empty">{t("assets.empty")}</p>
          <button className="btn btn-primary" onClick={edit}>
            {t("assets.setUp")}
          </button>
        </>
      ) : (
        <>
          <div className={styles.total}>
            <span className={styles.totalLabel}>{t("assets.current")}</span>
            <strong>{money(balance.current)}</strong>
          </div>
          <p className={`muted ${styles.hint}`}>
            {t("assets.breakdown", {
              opening: money(balance.opening),
              date: fromISODate(assets.asOf).toLocaleDateString(locale, {
                day: "numeric",
                month: "short",
                year: "numeric",
              }),
              income: formatMoney(balance.income, baseCurrency),
              expense: formatMoney(balance.expense, baseCurrency),
            })}
          </p>
          <span className={styles.listLabel}>{t("assets.starting")}</span>
          <ul className={styles.list}>
            {assets.items.map((a) => (
              <li key={a.id}>
                <span>{a.name}</span>
                <span>{formatMoney(a.amount, a.currency)}</span>
              </li>
            ))}
          </ul>
          <button className="btn" onClick={edit}>
            {t("assets.edit")}
          </button>
        </>
      )}
    </div>
  );
}
