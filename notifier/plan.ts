import type { ReportPeriod } from "../src/types";
import type { BackupData } from "../src/lib/backup";
import { findMissingDays, loggedDays, rangeHasMissingDay } from "../src/lib/catchup";
import { getRange, isWithinRange, shiftPeriod, toISODate } from "../src/lib/dates";
import { translator } from "../src/lib/i18n/translate";
import { pendingReportPeriods } from "../src/lib/reports";

export interface Message {
  title: string;
  body: string;
  /** A newer notification with the same tag replaces the older one. */
  tag: string;
  /** Seconds a phone that's off may receive it late. */
  ttl: number;
}

const HOUR = 3600;

/**
 * What to send on the evening of `now`. No amounts or names: this passes
 * through Google's push service and shows on lock screens.
 */
export function planMessages(data: BackupData, now: Date): Message[] {
  const t = translator(data.settings.language ?? "en");
  const out: Message[] = [];

  const ready = readyReports(data, now);
  if (ready.length > 0) {
    out.push({
      title:
        ready.length === 1
          ? t("notify.singleTitle", {
              period: t(ready[0] === "week" ? "period.weekly" : "period.monthly"),
            })
          : t("notify.multiTitle", { n: ready.length }),
      body: t("push.reportBody"),
      tag: "expense-toolkit-reports",
      ttl: 72 * HOUR,
    });
  }

  const logged = loggedDays(data.expenses, data.incomes, data.settings.noSpendDays);
  if (!logged.has(toISODate(now))) {
    out.push({
      title: t("push.reminderTitle"),
      body: t("push.reminderBody"),
      tag: "expense-toolkit-reminder",
      ttl: 3 * HOUR, // pointless the next morning
    });
  }
  return out;
}

/**
 * Periods that ended yesterday and whose report the app will write when opened.
 * Applies the app's own conditions, so it never announces one that turns out to
 * be empty, held back by missing days, or already there.
 */
function readyReports(data: BackupData, now: Date): ReportPeriod[] {
  const { reportsSince, noSpendDays, catchUpSkippedThrough } = data.settings;
  if (!reportsSince) return [];
  const missing = new Set(
    findMissingDays({
      expenses: data.expenses,
      incomes: data.incomes,
      noSpendDays,
      skippedThrough: catchUpSkippedThrough,
      now,
    })
  );
  const today = toISODate(now);
  return (["week", "month"] as const).filter((period) => {
    const { start } = getRange(period, now);
    if (toISODate(start) !== today) return false;
    const range = getRange(period, shiftPeriod(period, start, -1));
    return (
      pendingReportPeriods(period, data.reports, reportsSince, now, 1).length > 0 &&
      !rangeHasMissingDay(range, missing) &&
      [...data.expenses, ...data.incomes].some((e) => isWithinRange(e.date, range))
    );
  });
}
