import { useEffect, useState } from "react";
import { downloadBackup, type BackupData } from "../lib/backup";
import {
  applyFreshStart,
  defaultStartDate,
  type HistoryMode,
} from "../lib/freshstart";
import { useI18n } from "../lib/i18n/I18nContext";
import { AssetEditor } from "./AssetEditor";
import { fromDrafts, toDrafts, type AssetDraft, type DraftError, type IncomeDraft } from "./assetDraft";
import styles from "./FreshStartSheet.module.css";

interface Props {
  data: BackupData;
  /** Signed in to sync, so deleting reaches every device. */
  synced: boolean;
  /** Receives the complete new state, the chosen first day, and income to log
   *  on it (already taken off the assets). */
  onApply: (next: BackupData, start: string, incomes: IncomeDraft[]) => void;
  onClose: () => void;
}

export function FreshStartSheet({ data, synced, onApply, onClose }: Props) {
  const { t } = useI18n();
  const base = data.settings.baseCurrency;
  const [start, setStart] = useState(() => defaultStartDate(new Date()));
  const [drafts, setDrafts] = useState(() => toDrafts(data.assets.items, base));
  const [history, setHistory] = useState<HistoryMode>("keep");
  const [error, setError] = useState<DraftError | null>(null);

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  const removed = [...data.expenses, ...data.incomes].filter((e) => e.date < start).length;

  function changeDrafts(next: AssetDraft[]) {
    setDrafts(next);
    setError(null);
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const result = fromDrafts(drafts, t("assets.unnamed"), start);
    if ("error" in result) {
      setError(result.error);
      return;
    }
    if (history === "clear") {
      // Backup first, so there's something to check before agreeing to delete.
      downloadBackup(data);
      const question = t("fresh.clearConfirm", { n: removed, date: start });
      const warning = synced ? `\n\n${t("sync.allDevices")}` : "";
      if (!window.confirm(question + warning)) return;
    }
    const next = applyFreshStart(data, { start, history, assets: result.items });
    onApply(next, start, result.incomes);
  }

  return (
    <>
      <div className={styles.scrim} onClick={onClose} />
      <form
        className={styles.sheet}
        role="dialog"
        aria-modal="true"
        aria-label={t("fresh.title")}
        onSubmit={submit}
      >
        <header className={styles.header}>
          <h2>{t("fresh.title")}</h2>
          <button
            type="button"
            className="btn btn-ghost btn-icon"
            aria-label={t("fresh.close")}
            onClick={onClose}
          >
            ✕
          </button>
        </header>

        <div className={styles.body}>
          <p className="muted">{t("fresh.intro")}</p>

          <div className="field">
            <label htmlFor="fresh-start">{t("fresh.startDate")}</label>
            <input
              id="fresh-start"
              className="input"
              type="date"
              required
              value={start}
              onChange={(e) => setStart(e.target.value)}
            />
          </div>

          <section className={styles.section}>
            <h3>{t("fresh.assets")}</h3>
            <p className="muted">{t("assets.hint")}</p>
            <AssetEditor
              drafts={drafts}
              defaultCurrency={base}
              incomeCategories={data.incomeCategories}
              date={start}
              onChange={changeDrafts}
            />
          </section>

          <fieldset className={styles.section}>
            <legend>{t("fresh.history")}</legend>
            {(["keep", "clear"] as const).map((mode) => (
              <label key={mode} className={styles.option}>
                <input
                  type="radio"
                  name="fresh-history"
                  checked={history === mode}
                  onChange={() => setHistory(mode)}
                />
                <span>
                  <strong>{t(`fresh.${mode}`)}</strong>
                  <span className="muted">{t(`fresh.${mode}Help`, { n: removed })}</span>
                </span>
              </label>
            ))}
          </fieldset>
        </div>

        <footer className={styles.footer}>
          {error && <p role="alert">{t(`assets.error.${error}`)}</p>}
          <button type="submit" className="btn btn-primary">
            {t("fresh.apply")}
          </button>
        </footer>
      </form>
    </>
  );
}
