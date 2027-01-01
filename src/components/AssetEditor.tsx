import type { Asset, Category } from "../types";
import { CURRENCIES, OTHER_INCOME_ID } from "../lib/constants";
import { formatMoney } from "../lib/currency";
import { fromISODate } from "../lib/dates";
import { displayCategoryName } from "../lib/i18n/categoryName";
import { useI18n } from "../lib/i18n/I18nContext";
import { emptyDraft, splitDraft, type AssetDraft } from "./assetDraft";
import styles from "./AssetEditor.module.css";

interface Props {
  drafts: AssetDraft[];
  defaultCurrency: Asset["currency"];
  incomeCategories: Category[];
  /** "YYYY-MM-DD" the amounts are for; income parts are logged on it. */
  date: string;
  onChange: (drafts: AssetDraft[]) => void;
}

/** Seed category most starting income belongs to, if it still exists. */
const SALARY_ID = "inc-salary";

/** Editable list of accounts, shared by the balance card and the fresh start. */
export function AssetEditor({
  drafts,
  defaultCurrency,
  incomeCategories,
  date,
  onChange,
}: Props) {
  const { t, lang, locale } = useI18n();
  const defaultCategory = incomeCategories.some((c) => c.id === SALARY_ID)
    ? SALARY_ID
    : OTHER_INCOME_ID;
  const day = date
    ? fromISODate(date).toLocaleDateString(locale, { day: "numeric", month: "short" })
    : "";

  function incomePart(d: AssetDraft) {
    if (!d.income) {
      return (
        <button
          type="button"
          className={`btn btn-ghost ${styles.incomeToggle}`}
          onClick={() =>
            patch(d.id, { income: { amount: "", categoryId: defaultCategory } })
          }
        >
          {t("assets.addIncome")}
        </button>
      );
    }
    const income = d.income;
    const split = splitDraft(d);
    return (
      <div className={styles.income}>
        <label className={styles.incomeLabel} htmlFor={`income-${d.id}`}>
          {t("assets.incomePart")}
        </label>
        <div className={styles.incomeFields}>
          <input
            id={`income-${d.id}`}
            className="input"
            type="number"
            inputMode="decimal"
            min="0"
            step="any"
            placeholder="0.00"
            value={income.amount}
            onChange={(e) => patch(d.id, { income: { ...income, amount: e.target.value } })}
          />
          <select
            className="select"
            aria-label={t("assets.incomeCategory")}
            value={income.categoryId}
            onChange={(e) =>
              patch(d.id, { income: { ...income, categoryId: e.target.value } })
            }
          >
            {incomeCategories.map((c) => (
              <option key={c.id} value={c.id}>
                {displayCategoryName(c, lang)}
              </option>
            ))}
          </select>
          <button
            type="button"
            className="btn btn-ghost btn-icon"
            aria-label={t("assets.removeIncome")}
            onClick={() => patch(d.id, { income: undefined })}
          >
            ✕
          </button>
        </div>
        <p className={`muted ${styles.incomeHelp}`}>
          {split
            ? t("assets.incomePreview", {
                rest: formatMoney(split.rest, d.currency),
                income: formatMoney(split.income, d.currency),
                date: day,
              })
            : t("assets.incomeHelp")}
        </p>
      </div>
    );
  }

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
          {incomePart(d)}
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
