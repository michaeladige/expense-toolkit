import { useCallback, useMemo, useState } from "react";
import type { EntryKind, Expense, PeriodType, TaggedEntry } from "./types";
import { useExpenses } from "./store/ExpenseContext";
import { useExchangeRates, type RateStatus } from "./hooks/useExchangeRates";
import { useAutoReports } from "./hooks/useAutoReports";
import { useRecurring } from "./hooks/useRecurring";
import { useHolidays } from "./hooks/useHolidays";
import { useCloudSync } from "./hooks/useCloudSync";
import { usePush } from "./hooks/usePush";
import { permission } from "./lib/notify";
import { useTheme } from "./hooks/useTheme";
import {
  getRange,
  isWithinRange,
  formatPeriodLabel,
  fromISODate,
  getRecentPeriods,
  monthKey,
  shiftPeriod,
  todayISO,
  toISODate,
} from "./lib/dates";
import {
  diffByCategory,
  netInBase,
  priorMonthAverageInBase,
  statsInBase,
  sumByCategoryInBase,
  totalInBase,
} from "./lib/summary";
import { convert } from "./lib/currency";
import { projectPeriod } from "./lib/forecast";
import { buildDailyTotals, buildHeatmapGrid } from "./lib/heatmap";
import { topFavorites } from "./lib/favorites";
import { gradeSavings, gradeSpending } from "./lib/grade";
import { buildDayTypeBreakdown } from "./lib/daytype";
import { findMissingDays, rangeHasMissingDay } from "./lib/catchup";
import { currentBalance } from "./lib/assets";
import { baselineStart } from "./lib/freshstart";
import type { BackupData } from "./lib/backup";
import { pendingReportPeriods } from "./lib/reports";
import { I18nProvider } from "./lib/i18n/I18nContext";
import { LOCALES, translate } from "./lib/i18n/translate";
import { PeriodSelector } from "./components/PeriodSelector";
import { EntryForm } from "./components/EntryForm";
import { EntryList } from "./components/EntryList";
import { AllEntriesPanel } from "./components/AllEntriesPanel";
import { SummaryCards } from "./components/SummaryCards";
import { CategoryChart } from "./components/CategoryChart";
import { CollapsibleCard } from "./components/CollapsibleCard";
import { CollapseControlContext, type CollapseCommand } from "./components/collapseControl";
import { MobileMenu, type MenuShortcut } from "./components/MobileMenu";
import { ComparisonMovers } from "./components/ComparisonMovers";
import { CategoryDetailsPanel, type CategoryDetail } from "./components/CategoryDetailsPanel";
import { ForecastCard, type ForecastRow } from "./components/ForecastCard";
import { SpendingHeatmap } from "./components/SpendingHeatmap";
import { DayTypeAnalytics } from "./components/DayTypeAnalytics";
import { DayTypeDetailsPanel } from "./components/DayTypeDetailsPanel";
import { TrendChart } from "./components/TrendChart";
import { MonthGrades } from "./components/MonthGrades";
import { BudgetPanel } from "./components/BudgetPanel";
import type { IncomeDraft } from "./components/assetDraft";
import { AssetsPanel } from "./components/AssetsPanel";
import { FreshStartSheet } from "./components/FreshStartSheet";
import { RecurringPanel } from "./components/RecurringPanel";
import { SettingsPanel } from "./components/SettingsPanel";
import { ReportsPanel } from "./components/ReportsPanel";
import { ReportToast } from "./components/ReportToast";
import { UpdatePrompt } from "./components/UpdatePrompt";
import { CatchUpBanner } from "./components/CatchUpBanner";
import { CatchUpSheet } from "./components/CatchUpSheet";
import styles from "./App.module.css";

/** Stable fallback so `noSpendDays` doesn't change identity every render. */
const EMPTY_DAYS: readonly string[] = [];

const RATE_PILL: Record<RateStatus, { key: string; cls: string }> = {
  idle: { key: "rate.pill.idle", cls: "" },
  loading: { key: "rate.pill.loading", cls: "" },
  live: { key: "rate.pill.live", cls: "pill-live" },
  cached: { key: "rate.pill.cached", cls: "pill-cached" },
  error: { key: "rate.pill.error", cls: "pill-error" },
};

export default function App() {
  const store = useExpenses();
  const { settings } = store;
  const lang = settings.language ?? "en";
  const locale = LOCALES[lang];
  const t = (key: string, params?: Record<string, string | number>) =>
    translate(lang, key, params);
  const { rates, status, fetchedAt, refresh } = useExchangeRates(
    settings.baseCurrency
  );
  const holidays = useHolidays(settings.holidayCountry, settings.holidayRegion);

  useTheme(settings);

  const [period, setPeriod] = useState<PeriodType>("month");
  const [refDate, setRefDate] = useState<Date>(new Date());
  const [editing, setEditing] = useState<TaggedEntry | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [reportsOpen, setReportsOpen] = useState(false);
  const [allEntriesOpen, setAllEntriesOpen] = useState(false);
  const [dayTypeOpen, setDayTypeOpen] = useState(false);
  const [drillCategoryId, setDrillCategoryId] = useState<string | null>(null);
  // The days the open catch-up sheet walks, snapshotted when it opens; null
  // while closed.
  const [catchUpDays, setCatchUpDays] = useState<string[] | null>(null);
  const [freshStartOpen, setFreshStartOpen] = useState(false);
  // Drives every CollapsibleCard from the mobile topbar / menu. `allExpanded`
  // tracks the last "all" broadcast so the button can flip its label.
  const [collapseCmd, setCollapseCmd] = useState<CollapseCommand>({
    n: 0,
    collapsed: true,
  });
  const [allExpanded, setAllExpanded] = useState(false);

  const toggleAll = () => {
    setCollapseCmd((c) => ({ n: c.n + 1, collapsed: allExpanded }));
    setAllExpanded((v) => !v);
  };

  // Open a section (expanding it if collapsible) and scroll it into view. The
  // targeted command is a no-op for non-collapsible anchors, which just scroll.
  const openSection = (id: string) => {
    setCollapseCmd((c) => ({ n: c.n + 1, collapsed: false, targetId: id }));
    requestAnimationFrame(() =>
      requestAnimationFrame(() =>
        document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" })
      )
    );
  };

  const noSpendDays = settings.noSpendDays ?? EMPTY_DAYS;

  // Days that fell into a multi-day logging gap. Drives the catch-up banner and
  // holds back reports for the periods they're in (see useAutoReports).
  const missingDays = useMemo(
    () =>
      findMissingDays({
        expenses: store.expenses,
        incomes: store.incomes,
        noSpendDays,
        skippedThrough: settings.catchUpSkippedThrough,
        now: new Date(),
      }),
    [store.expenses, store.incomes, noSpendDays, settings.catchUpSkippedThrough]
  );
  const missingSet = useMemo(() => new Set(missingDays), [missingDays]);

  // Whether the gap is actually delaying a report right now — the banner says
  // so, since otherwise a missing weekly report would look like a bug.
  const holdingReports = useMemo(() => {
    if (missingDays.length === 0 || !settings.reportsSince) return false;
    const now = new Date();
    return (["week", "month"] as const).some((p) =>
      pendingReportPeriods(p, store.reports, settings.reportsSince!, now).some((ref) =>
        rangeHasMissingDay(getRange(p, ref), missingSet)
      )
    );
  }, [missingDays, missingSet, store.reports, settings.reportsSince]);

  function skipCatchUp() {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    store.updateSettings({ catchUpSkippedThrough: toISODate(yesterday) });
  }

  const sync = useCloudSync({
    data: store.data,
    snapshot: store.snapshot,
    merge: store.merge,
  });

  const push = usePush({
    wanted: settings.notificationsEnabled === true && permission() === "granted",
    uid: sync.uid,
    syncStatus: sync.status,
  });

  const { fresh, dismissFresh } = useAutoReports({
    expenses: store.expenses,
    incomes: store.incomes,
    reports: store.reports,
    settings,
    rates,
    rateStatus: status,
    missingDays: missingSet,
    awaitingSync: sync.status === "connecting" || sync.status === "offline",
    categoryById: store.categoryById,
    incomeCategoryById: store.incomeCategoryById,
    addReports: store.addReports,
    updateSettings: store.updateSettings,
  });

  useRecurring({
    recurring: store.recurring,
    applyRecurring: store.applyRecurring,
    calendar: holidays.calendar,
    holidayStatus: holidays.status,
  });

  // Expenses within the currently selected period.
  const periodExpenses = useMemo(() => {
    const range = getRange(period, refDate);
    return store.expenses.filter((e) => isWithinRange(e.date, range));
  }, [store.expenses, period, refDate]);

  // Income within the currently selected period.
  const periodIncomes = useMemo(() => {
    const range = getRange(period, refDate);
    return store.incomes.filter((e) => isWithinRange(e.date, range));
  }, [store.incomes, period, refDate]);

  // The two sides merged into one list for the unified transaction view.
  const periodEntries = useMemo<TaggedEntry[]>(
    () => [
      ...periodExpenses.map((e) => ({ ...e, kind: "expense" as const })),
      ...periodIncomes.map((e) => ({ ...e, kind: "income" as const })),
    ],
    [periodExpenses, periodIncomes]
  );

  // Most frequent recent (kind, category, amount, currency) combos, for the
  // quick-add chips. Derived, not stored — needs no management UI.
  const favorites = useMemo(
    () => topFavorites(store.expenses, store.incomes),
    [store.expenses, store.incomes]
  );

  // Category slices for the chart (period-scoped, converted to base).
  const categorySlices = useMemo(() => {
    const totals = sumByCategoryInBase(
      periodExpenses,
      settings.baseCurrency,
      rates
    );
    return store.categories
      .map((category) => ({ category, amount: totals[category.id] ?? 0 }))
      .filter((s) => s.amount > 0);
  }, [periodExpenses, store.categories, settings.baseCurrency, rates]);

  // This period vs the previous equivalent period: total deltas for the summary
  // cards and the biggest per-category movers. Walk back from the period's start
  // (not `refDate`) so a month shift off the 31st can't skip a month.
  const comparison = useMemo(() => {
    const prevRef = shiftPeriod(period, getRange(period, refDate).start, -1);
    const prevRange = getRange(period, prevRef);
    const prevExpenses = store.expenses.filter((e) => isWithinRange(e.date, prevRange));
    const prevIncomes = store.incomes.filter((e) => isWithinRange(e.date, prevRange));
    const hasPrev = prevExpenses.length > 0 || prevIncomes.length > 0;
    const prevNet = netInBase(prevIncomes, prevExpenses, settings.baseCurrency, rates);
    const movers = diffByCategory(
      sumByCategoryInBase(periodExpenses, settings.baseCurrency, rates),
      sumByCategoryInBase(prevExpenses, settings.baseCurrency, rates)
    );
    return {
      hasPrev,
      prev: { income: prevNet.income, expense: prevNet.expense, net: prevNet.net },
      movers,
    };
  }, [store.expenses, store.incomes, periodExpenses, period, refDate, settings.baseCurrency, rates]);

  // Drill-down for the selected category: period-scoped distribution stats, its
  // share of the period, a recent-period trend, and its notes ranked by spend.
  const categoryDetail = useMemo<CategoryDetail | null>(() => {
    if (!drillCategoryId) return null;
    const base = settings.baseCurrency;
    const entries = periodExpenses.filter((e) => e.categoryId === drillCategoryId);
    const stats = statsInBase(entries, base, rates);
    const periodTotal = totalInBase(periodExpenses, base, rates).total;

    const counts: Record<PeriodType, number> = { day: 14, week: 8, month: 12 };
    const buckets = getRecentPeriods(period, refDate, counts[period], locale);
    const trend = buckets.map((b) => ({
      label: b.label,
      total: totalInBase(
        store.expenses.filter(
          (e) => e.categoryId === drillCategoryId && isWithinRange(e.date, b)
        ),
        base,
        rates
      ).total,
    }));

    const noteMap = new Map<string, { note: string; total: number; count: number }>();
    for (const e of entries) {
      const note = (e.note ?? "").trim();
      if (!note) continue;
      const amount = convert(e.amount, e.currency, base, rates) ?? e.amount;
      const row = noteMap.get(note) ?? { note, total: 0, count: 0 };
      row.total += amount;
      row.count += 1;
      noteMap.set(note, row);
    }
    const topNotes = [...noteMap.values()].sort((a, b) => b.total - a.total);

    return {
      category: store.categoryById(drillCategoryId),
      stats,
      share: periodTotal > 0 ? stats.total / periodTotal : 0,
      trend,
      topNotes,
    };
  }, [
    drillCategoryId,
    periodExpenses,
    store.expenses,
    store.categoryById,
    period,
    refDate,
    settings.baseCurrency,
    rates,
    locale,
  ]);

  // Budgets and grades always track the calendar month containing refDate.
  const monthData = useMemo(() => {
    const range = getRange("month", refDate);
    const monthExpenses = store.expenses.filter((e) =>
      isWithinRange(e.date, range)
    );
    const monthIncomes = store.incomes.filter((e) =>
      isWithinRange(e.date, range)
    );
    const byCategory = sumByCategoryInBase(
      monthExpenses,
      settings.baseCurrency,
      rates
    );
    const total = Object.values(byCategory).reduce((s, v) => s + v, 0);
    const income = totalInBase(monthIncomes, settings.baseCurrency, rates).total;
    return { byCategory, total, income, net: income - total };
  }, [store.expenses, store.incomes, refDate, settings.baseCurrency, rates]);

  // Resolves the target for the spending grade: an explicit Overall budget
  // takes priority; otherwise falls back to the average total spend of prior
  // months (relative to the viewed month, not wall-clock "today") that have
  // at least one expense. Returns null when there's nothing to grade.
  const spendingGrade = useMemo(() => {
    const overallBudget = store.budgets.find((b) => b.categoryId === "all");

    let target: number | null = null;
    let targetSource: "budget" | "average" | null = null;

    if (overallBudget) {
      target = overallBudget.amount;
      targetSource = "budget";
    } else {
      const from = baselineStart(settings.freshStart, monthKey(refDate));
      target = priorMonthAverageInBase(
        store.expenses.filter((e) => e.date >= from),
        noSpendDays.filter((d) => d >= from),
        monthKey(refDate),
        settings.baseCurrency,
        rates
      );
      if (target != null) targetSource = "average";
    }

    if (target == null || targetSource == null) return null;
    const grade = gradeSpending(monthData.total, target);
    return grade ? { grade, target, targetSource } : null;
  }, [store.budgets, store.expenses, noSpendDays, refDate, settings.freshStart, settings.baseCurrency, rates, monthData.total]);

  // Scored separately from the spending grade, against income rather than a
  // target: you can hold a budget and still save nothing, and one number
  // couldn't say both. Null until some income exists to divide by.
  const savingsGrade = useMemo(() => {
    const grade = gradeSavings(monthData.net, monthData.income);
    return grade ? { grade, income: monthData.income, net: monthData.net } : null;
  }, [monthData.net, monthData.income]);

  // Spending totals for recent periods, for the trend chart. Broken down by
  // category too, so the bars can stack the same way the pie chart does.
  const trendBuckets = useMemo(() => {
    const counts: Record<PeriodType, number> = { day: 14, week: 8, month: 12 };
    const buckets = getRecentPeriods(period, refDate, counts[period], locale);
    const selected = getRange(period, refDate);
    return buckets.map((b) => {
      const inRange = store.expenses.filter((e) => isWithinRange(e.date, b));
      const byCategory = sumByCategoryInBase(
        inRange,
        settings.baseCurrency,
        rates
      );
      return {
        label: b.label,
        total: totalInBase(inRange, settings.baseCurrency, rates).total,
        byCategory,
        current: b.start.getTime() === selected.start.getTime(),
      };
    });
  }, [store.expenses, period, refDate, settings.baseCurrency, rates, locale]);

  // All-time weekday / weekend / holiday spending split. Live, not a frozen
  // snapshot like reports — the whole point is the cross-cutting pattern.
  const dayTypeBreakdown = useMemo(
    () =>
      buildDayTypeBreakdown(
        store.expenses,
        holidays.calendar,
        holidays.knownYears,
        settings.baseCurrency,
        rates
      ),
    [store.expenses, holidays.calendar, holidays.knownYears, settings.baseCurrency, rates]
  );

  // Run-rate projection for the current real month and week (based on today,
  // independent of the viewed period — like the day-type card). Each row is
  // dropped when its period isn't in progress; the card hides when both are.
  const forecast = useMemo<ForecastRow[]>(() => {
    const base = settings.baseCurrency;
    const today = new Date();
    const rows: ForecastRow[] = [];
    const from = baselineStart(settings.freshStart, monthKey(today));
    const baseline = store.expenses.filter((e) => e.date >= from);
    const baselineNoSpend = noSpendDays.filter((d) => d >= from);

    for (const p of ["month", "week"] as const) {
      const range = getRange(p, today);
      const spent = totalInBase(
        store.expenses.filter((e) => isWithinRange(e.date, range)),
        base,
        rates
      ).total;
      const projection = projectPeriod(range, today, spent);
      if (!projection) continue;

      let target: number | null = null;
      let targetSource: "budget" | "average" | null = null;

      if (p === "month") {
        // Same target rule as the spending grade: Overall budget, else the
        // average of prior months that recorded any spend.
        const overallBudget = store.budgets.find((b) => b.categoryId === "all");
        if (overallBudget) {
          target = overallBudget.amount;
          targetSource = "budget";
        } else {
          target = priorMonthAverageInBase(
            baseline,
            baselineNoSpend,
            monthKey(today),
            base,
            rates
          );
          if (target != null) targetSource = "average";
        }
      } else {
        // Week baseline: the average of prior weeks that were tracked — any
        // spending, or a day explicitly marked "no spending" (which then
        // counts as the honest 0 it is).
        const buckets = getRecentPeriods("week", today, 9, locale);
        const prior = buckets
          .filter((b) => b.start.getTime() < range.start.getTime())
          .map((b) => ({
            total: totalInBase(
              baseline.filter((e) => isWithinRange(e.date, b)),
              base,
              rates
            ).total,
            tracked: baselineNoSpend.some((d) => isWithinRange(d, b)),
          }))
          .filter((w) => w.total > 0 || w.tracked)
          .map((w) => w.total);
        if (prior.length > 0) {
          target = prior.reduce((s, v) => s + v, 0) / prior.length;
          targetSource = "average";
        }
      }

      rows.push({ period: p, projection, target, targetSource });
    }
    return rows;
  }, [store.expenses, store.budgets, noSpendDays, settings.freshStart, settings.baseCurrency, rates, locale]);

  // Always as of today, whatever period is being viewed.
  const today = todayISO();
  const balance = useMemo(
    () =>
      currentBalance(
        store.assets,
        store.incomes,
        store.expenses,
        today,
        settings.baseCurrency,
        rates
      ),
    [store.assets, store.incomes, store.expenses, today, settings.baseCurrency, rates]
  );

  // All-time daily spend, laid out as the last 26 Monday-start weeks.
  const heatmapGrid = useMemo(
    () =>
      buildHeatmapGrid(
        buildDailyTotals(store.expenses, settings.baseCurrency, rates),
        26,
        new Date()
      ),
    [store.expenses, settings.baseCurrency, rates]
  );

  function handleSubmit(kind: EntryKind, data: Omit<Expense, "id" | "createdAt">) {
    if (editing) {
      // The form locks `kind` while editing, so an entry always updates in place.
      if (editing.kind === "income") store.updateIncome(editing.id, data);
      else store.updateExpense(editing.id, data);
      setEditing(null);
    } else if (kind === "income") {
      store.addIncome(data);
    } else {
      store.addExpense(data);
    }
  }

  function handleDelete(entry: TaggedEntry) {
    if (entry.kind === "income") store.deleteIncome(entry.id);
    else store.deleteExpense(entry.id);
    if (editing?.kind === entry.kind && editing.id === entry.id) setEditing(null);
  }

  // Re-logs the same entry dated today — for repeat purchases like "coffee
  // again" — rather than copying it to its original date.
  function handleDuplicate(entry: TaggedEntry) {
    const draft = {
      amount: entry.amount,
      currency: entry.currency,
      categoryId: entry.categoryId,
      date: todayISO(),
      note: entry.note,
    };
    if (entry.kind === "income") store.addIncome(draft);
    else store.addExpense(draft);
  }

  const closeCatchUp = useCallback(() => setCatchUpDays(null), []);

  const closeFreshStart = useCallback(() => setFreshStartOpen(false), []);

  function handleFreshStart(next: BackupData, start: string, incomes: IncomeDraft[]) {
    store.restoreAll(next);
    if (incomes.length > 0) store.importIncomes(incomes);
    setFreshStartOpen(false);
    setEditing(null);
    // Land on the month being started, even if it begins tomorrow.
    setPeriod("month");
    setRefDate(start > todayISO() ? fromISODate(start) : new Date());
  }

  const pill = RATE_PILL[status];

  const shortcuts: MenuShortcut[] = [
    { id: "sec-add", label: t("entryForm.addExpense") },
    { id: "sec-tx", label: t("menu.transactions") },
    { id: "sec-assets", label: t("assets.title") },
    { id: "sec-trend", label: t("trend.title") },
    { id: "sec-compare", label: t("compare.title") },
    { id: "sec-forecast", label: t("forecast.title") },
    { id: "sec-daytype", label: t("dayType.title") },
    { id: "sec-grades", label: t("menu.grades") },
    { id: "sec-budgets", label: t("menu.budgets") },
    { id: "sec-recurring", label: t("recurring.title") },
    { id: "sec-heatmap", label: t("heatmap.title") },
  ];

  return (
    <I18nProvider lang={lang}>
    <CollapseControlContext.Provider value={collapseCmd}>
    <div className={styles.app}>
      <header className={styles.topbar}>
        <div className={styles.brand}>
          <span className={styles.logo}>💸</span>
          <div>
            <h1 className={styles.title}>{t("app.title")}</h1>
            <span className={styles.tagline}>{t("app.tagline")}</span>
          </div>
        </div>
        <div className={styles.topActions}>
          <button
            className={`pill ${pill.cls}`}
            onClick={refresh}
            title={t("app.rateTitle")}
          >
            <span className="dot" />
            {t(pill.key)}
          </button>
          <span className={styles.desktopActions}>
            <button className="btn" onClick={() => setReportsOpen(true)}>
              {t("app.reports")}
              {store.reports.length > 0 && ` (${store.reports.length})`}
            </button>
            <button className="btn" onClick={() => setSettingsOpen(true)}>
              {t("app.settings")}
            </button>
          </span>
          <span className={styles.mobileNav}>
            <button
              type="button"
              className="btn btn-icon"
              aria-label={allExpanded ? t("menu.collapseAll") : t("menu.expandAll")}
              title={allExpanded ? t("menu.collapseAll") : t("menu.expandAll")}
              onClick={toggleAll}
            >
              <span
                className={styles.collapseGlyph}
                style={{ transform: allExpanded ? "rotate(180deg)" : "none" }}
                aria-hidden
              >
                ▾
              </span>
            </button>
            <MobileMenu
              shortcuts={shortcuts}
              onJump={openSection}
              onReports={() => setReportsOpen(true)}
              onSettings={() => setSettingsOpen(true)}
              reportCount={store.reports.length}
            />
          </span>
        </div>
      </header>

      <main className={styles.main}>
        {missingDays.length > 0 && !catchUpDays && (
          <CatchUpBanner
            missing={missingDays}
            holdingReports={holdingReports}
            onCatchUp={() => setCatchUpDays(missingDays)}
            onSkip={skipCatchUp}
            onFreshStart={() => setFreshStartOpen(true)}
          />
        )}

        <div className={`card ${styles.periodCard}`}>
          <PeriodSelector
            period={period}
            refDate={refDate}
            onPeriodChange={setPeriod}
            onRefDateChange={setRefDate}
          />
        </div>

        <SummaryCards
          expenses={periodExpenses}
          incomes={periodIncomes}
          baseCurrency={settings.baseCurrency}
          rates={rates}
          prev={comparison.hasPrev ? comparison.prev : null}
        />

        <div className={styles.columns}>
          <div className={styles.col}>
            <div id="sec-add" className={styles.anchor}>
              <EntryForm
                categories={store.categories}
                incomeCategories={store.incomeCategories}
                defaultCurrency={settings.baseCurrency}
                editing={editing}
                favorites={favorites}
                onSubmit={handleSubmit}
                onCancelEdit={() => setEditing(null)}
              />
            </div>
            <div id="sec-tx" className={styles.anchor}>
              <EntryList
                entries={periodEntries}
                categoryById={store.categoryById}
                incomeCategoryById={store.incomeCategoryById}
                baseCurrency={settings.baseCurrency}
                rates={rates}
                onEdit={setEditing}
                onDelete={handleDelete}
                onDuplicate={handleDuplicate}
                onViewAll={() => setAllEntriesOpen(true)}
              />
            </div>
            <CollapsibleCard anchorId="sec-assets" title={t("assets.title")}>
              <AssetsPanel
                assets={store.assets}
                balance={balance}
                baseCurrency={settings.baseCurrency}
                incomeCategories={store.incomeCategories}
                onSave={(sheet, incomes) => {
                  store.setAssets(sheet);
                  if (incomes.length > 0) store.importIncomes(incomes);
                }}
              />
            </CollapsibleCard>
            <CollapsibleCard
              anchorId="sec-budgets"
              title={t("budget.title", { month: formatPeriodLabel("month", refDate, locale) })}
              defaultCollapsed
            >
              <BudgetPanel
                categories={store.categories}
                budgets={store.budgets}
                monthSpentByCategory={monthData.byCategory}
                monthTotal={monthData.total}
                baseCurrency={settings.baseCurrency}
                monthLabel={formatPeriodLabel("month", refDate, locale)}
                onSetBudget={store.setBudget}
                onRemoveBudget={store.removeBudget}
              />
            </CollapsibleCard>
            <CollapsibleCard anchorId="sec-recurring" title={t("recurring.title")} defaultCollapsed>
              <RecurringPanel
                categories={store.categories}
                incomeCategories={store.incomeCategories}
                recurring={store.recurring}
                defaultCurrency={settings.baseCurrency}
                calendar={holidays.calendar}
                knownYears={holidays.knownYears}
                holidayCountry={settings.holidayCountry}
                onAdd={store.addRecurring}
                onUpdate={store.updateRecurring}
                onDelete={store.deleteRecurring}
              />
            </CollapsibleCard>
          </div>

          <div className={styles.col}>
            <div id="sec-trend" className={styles.anchor}>
              <TrendChart
                buckets={trendBuckets}
                categories={store.categories}
                baseCurrency={settings.baseCurrency}
                periodLabel={period}
              />
            </div>
            <CategoryChart
              data={categorySlices}
              baseCurrency={settings.baseCurrency}
              onSelectCategory={setDrillCategoryId}
            />
            <CollapsibleCard anchorId="sec-compare" title={t("compare.title")} defaultCollapsed>
              <ComparisonMovers
                movers={comparison.hasPrev ? comparison.movers : []}
                categoryById={store.categoryById}
                baseCurrency={settings.baseCurrency}
              />
            </CollapsibleCard>
            <CollapsibleCard anchorId="sec-forecast" title={t("forecast.title")} defaultCollapsed>
              <ForecastCard rows={forecast} baseCurrency={settings.baseCurrency} />
            </CollapsibleCard>
            <CollapsibleCard anchorId="sec-daytype" title={t("dayType.title")} defaultCollapsed>
              <DayTypeAnalytics
                onViewDetails={() => setDayTypeOpen(true)}
                breakdown={dayTypeBreakdown}
                baseCurrency={settings.baseCurrency}
              />
            </CollapsibleCard>
            <CollapsibleCard
              anchorId="sec-grades"
              title={t("grades.title", { month: formatPeriodLabel("month", refDate, locale) })}
              defaultCollapsed
            >
              <MonthGrades
                spending={spendingGrade}
                savings={savingsGrade}
                monthTotal={monthData.total}
                baseCurrency={settings.baseCurrency}
                monthLabel={formatPeriodLabel("month", refDate, locale)}
              />
            </CollapsibleCard>
          </div>
        </div>

        <CollapsibleCard anchorId="sec-heatmap" title={t("heatmap.title")} defaultCollapsed>
          <SpendingHeatmap grid={heatmapGrid} baseCurrency={settings.baseCurrency} />
        </CollapsibleCard>
      </main>

      {settingsOpen && (
        <SettingsPanel
          settings={settings}
          onUpdateSettings={store.updateSettings}
          rateStatus={status}
          fetchedAt={fetchedAt}
          onRefreshRates={refresh}
          sync={sync}
          push={push}
          countries={holidays.countries}
          holidayRegions={holidays.regions}
          holidayStatus={holidays.status}
          holidayFetchedAt={holidays.fetchedAt}
          onRefreshHolidays={holidays.refresh}
          categories={store.categories}
          onAddCategory={store.addCategory}
          onUpdateCategory={store.updateCategory}
          onDeleteCategory={store.deleteCategory}
          incomeCategories={store.incomeCategories}
          onAddIncomeCategory={store.addIncomeCategory}
          onUpdateIncomeCategory={store.updateIncomeCategory}
          onDeleteIncomeCategory={store.deleteIncomeCategory}
          expenses={store.expenses}
          incomes={store.incomes}
          budgets={store.budgets}
          reports={store.reports}
          recurring={store.recurring}
          assets={store.assets}
          categoryById={store.categoryById}
          incomeCategoryById={store.incomeCategoryById}
          onImportExpenses={store.importExpenses}
          onImportIncomes={store.importIncomes}
          onFreshStart={() => {
            setSettingsOpen(false);
            setFreshStartOpen(true);
          }}
          onClearAll={store.clearAllData}
          onRestoreAll={store.restoreAll}
          onClose={() => setSettingsOpen(false)}
        />
      )}

      {reportsOpen && (
        <ReportsPanel
          reports={store.reports}
          onClose={() => setReportsOpen(false)}
        />
      )}

      {allEntriesOpen && (
        <AllEntriesPanel
          entries={periodEntries}
          categoryById={store.categoryById}
          incomeCategoryById={store.incomeCategoryById}
          categories={store.categories}
          incomeCategories={store.incomeCategories}
          baseCurrency={settings.baseCurrency}
          rates={rates}
          periodLabel={formatPeriodLabel(period, refDate, locale)}
          onEdit={(e) => {
            setAllEntriesOpen(false);
            setEditing(e);
          }}
          onDelete={handleDelete}
          onDuplicate={handleDuplicate}
          onClose={() => setAllEntriesOpen(false)}
        />
      )}

      {dayTypeOpen && (
        <DayTypeDetailsPanel
          breakdown={dayTypeBreakdown}
          baseCurrency={settings.baseCurrency}
          categoryById={store.categoryById}
          onClose={() => setDayTypeOpen(false)}
        />
      )}

      {categoryDetail && (
        <CategoryDetailsPanel
          detail={categoryDetail}
          baseCurrency={settings.baseCurrency}
          periodLabel={formatPeriodLabel(period, refDate, locale)}
          onClose={() => setDrillCategoryId(null)}
        />
      )}

      {catchUpDays && catchUpDays.length > 0 && (
        <CatchUpSheet
          days={catchUpDays}
          expenses={store.expenses}
          incomes={store.incomes}
          categories={store.categories}
          incomeCategories={store.incomeCategories}
          favorites={favorites}
          defaultCurrency={settings.baseCurrency}
          calendar={holidays.calendar}
          noSpendDays={noSpendDays}
          onAdd={(kind, data) =>
            kind === "income" ? store.addIncome(data) : store.addExpense(data)
          }
          onDelete={handleDelete}
          onSetNoSpend={store.setNoSpendDay}
          onClose={closeCatchUp}
        />
      )}

      {freshStartOpen && (
        <FreshStartSheet
          data={store.data}
          synced={sync.status !== "off"}
          onApply={handleFreshStart}
          onClose={closeFreshStart}
        />
      )}

      <div className="toast-stack">
        <ReportToast
          reports={fresh}
          onView={() => {
            dismissFresh();
            setReportsOpen(true);
          }}
          onDismiss={dismissFresh}
        />
        <UpdatePrompt />
      </div>
    </div>
    </CollapseControlContext.Provider>
    </I18nProvider>
  );
}
