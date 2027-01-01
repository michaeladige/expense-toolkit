import { useEffect } from "react";
import type { CloudSync } from "../hooks/useCloudSync";
import { useI18n } from "../lib/i18n/I18nContext";
import styles from "./SyncPanel.module.css";

export function SyncPanel({ sync }: { sync: CloudSync }) {
  const { t } = useI18n();
  const { status, error, email, busy, prepare, signIn, signOut } = sync;
  useEffect(prepare, [prepare]);

  const signInButton = (
    <button className="btn btn-primary" onClick={() => void signIn()} disabled={busy}>
      {t(busy ? "sync.signingIn" : "sync.signIn")}
    </button>
  );

  return (
    <div className={styles.wrap}>
      {status === "off" ? (
        signInButton
      ) : (
        <div className={styles.account}>
          <span className={styles.who}>
            <strong>{t(`sync.status.${status}`)}</strong>
            <span className="muted">{email}</span>
          </span>
          {error === "session" && signInButton}
          <button className="btn" onClick={() => void signOut()} disabled={busy}>
            {t("sync.signOut")}
          </button>
        </div>
      )}
      {error && (
        <p className={styles.error} role="alert">
          {t(`sync.error.${error}`)}
        </p>
      )}
      <p className={`muted ${styles.help}`}>
        {t(status === "off" ? "sync.help" : "sync.helpOn")}
      </p>
    </div>
  );
}
