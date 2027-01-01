import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  type ReactNode,
} from "react";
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
import type { BackupData } from "../lib/backup";
import type { RecordSet, Snapshot } from "../lib/sync";
import {
  DEFAULT_ASSETS,
  DEFAULT_CATEGORIES,
  DEFAULT_INCOME_CATEGORIES,
  DEFAULT_SETTINGS,
  OTHER_EXPENSE_ID,
  OTHER_INCOME_ID,
  STORAGE_KEYS,
} from "../lib/constants";
import { occurrenceId } from "../lib/recurring";
import { useLocalStorage } from "./useLocalStorage";
import { useSyncStamps } from "./useSyncStamps";

function uid(): string {
  return (
    Date.now().toString(36) + Math.random().toString(36).slice(2, 8)
  );
}

interface ExpenseStore {
  expenses: Expense[];
  categories: Category[];
  incomes: Income[];
  incomeCategories: Category[];
  budgets: Budget[];
  reports: Report[];
  recurring: RecurringRule[];
  assets: AssetSheet;
  settings: Settings;

  addExpense: (data: Omit<Expense, "id" | "createdAt">) => void;
  updateExpense: (id: string, data: Partial<Omit<Expense, "id">>) => void;
  deleteExpense: (id: string) => void;
  importExpenses: (list: Omit<Expense, "id" | "createdAt">[]) => void;
  clearAllData: () => void;
  restoreAll: (data: BackupData) => void;

  /** Everything persisted, as one object. */
  data: BackupData;
  /** For cloud sync: the latest state with its change stamps. */
  snapshot: () => Snapshot;
  /** For cloud sync: fold in another device's records. */
  merge: (remote: RecordSet) => void;

  addIncome: (data: Omit<Income, "id" | "createdAt">) => void;
  updateIncome: (id: string, data: Partial<Omit<Income, "id">>) => void;
  deleteIncome: (id: string) => void;
  importIncomes: (list: Omit<Income, "id" | "createdAt">[]) => void;

  addCategory: (data: Omit<Category, "id">) => void;
  updateCategory: (id: string, data: Partial<Omit<Category, "id">>) => void;
  deleteCategory: (id: string) => void;

  addIncomeCategory: (data: Omit<Category, "id">) => void;
  updateIncomeCategory: (id: string, data: Partial<Omit<Category, "id">>) => void;
  deleteIncomeCategory: (id: string) => void;

  setBudget: (categoryId: string, amount: number) => void;
  removeBudget: (id: string) => void;

  addReports: (list: Report[]) => void;

  addRecurring: (data: Omit<RecurringRule, "id">) => void;
  updateRecurring: (id: string, data: Partial<Omit<RecurringRule, "id">>) => void;
  deleteRecurring: (id: string) => void;
  /** Materializes the given due dates as entries for a rule and advances its
   *  `lastApplied` watermark in the same pass, so a partial failure can't
   *  double-apply an occurrence. */
  applyRecurring: (rule: RecurringRule, dates: string[]) => void;

  setAssets: (sheet: AssetSheet) => void;

  updateSettings: (data: Partial<Settings>) => void;
  /** Mark or unmark a day as "spent nothing" (see `Settings.noSpendDays`). */
  setNoSpendDay: (date: string, on: boolean) => void;

  categoryById: (id: string) => Category | undefined;
  incomeCategoryById: (id: string) => Category | undefined;
}

/** Move entries off a deleted category onto the side's catch-all, so totals stay consistent. */
function reassign<T extends { categoryId: string }>(
  entries: T[],
  from: string,
  to: string
): T[] {
  return entries.map((e) => (e.categoryId === from ? { ...e, categoryId: to } : e));
}

const ExpenseContext = createContext<ExpenseStore | null>(null);

export function ExpenseProvider({ children }: { children: ReactNode }) {
  const [expenses, setExpenses, getExpenses] = useLocalStorage<Expense[]>(
    STORAGE_KEYS.expenses,
    []
  );
  const [categories, setCategories, getCategories] = useLocalStorage<Category[]>(
    STORAGE_KEYS.categories,
    DEFAULT_CATEGORIES
  );
  const [incomes, setIncomes, getIncomes] = useLocalStorage<Income[]>(
    STORAGE_KEYS.income,
    []
  );
  const [incomeCategories, setIncomeCategories, getIncomeCategories] = useLocalStorage<Category[]>(
    STORAGE_KEYS.incomeCategories,
    DEFAULT_INCOME_CATEGORIES
  );
  const [budgets, setBudgets, getBudgets] = useLocalStorage<Budget[]>(
    STORAGE_KEYS.budgets,
    []
  );
  const [reports, setReports, getReports] = useLocalStorage<Report[]>(
    STORAGE_KEYS.reports,
    []
  );
  const [recurring, setRecurring, getRecurring] = useLocalStorage<RecurringRule[]>(
    STORAGE_KEYS.recurring,
    []
  );
  const [assets, setAssets, getAssets] = useLocalStorage<AssetSheet>(
    STORAGE_KEYS.assets,
    DEFAULT_ASSETS
  );
  const [settings, setSettings, getSettings] = useLocalStorage<Settings>(
    STORAGE_KEYS.settings,
    DEFAULT_SETTINGS
  );

  const data = useMemo<BackupData>(
    () => ({
      expenses,
      categories,
      incomes,
      incomeCategories,
      budgets,
      reports,
      recurring,
      assets,
      settings,
    }),
    [
      expenses,
      categories,
      incomes,
      incomeCategories,
      budgets,
      reports,
      recurring,
      assets,
      settings,
    ]
  );
  const getData = useCallback(
    (): BackupData => ({
      expenses: getExpenses(),
      categories: getCategories(),
      incomes: getIncomes(),
      incomeCategories: getIncomeCategories(),
      budgets: getBudgets(),
      reports: getReports(),
      recurring: getRecurring(),
      assets: getAssets(),
      settings: getSettings(),
    }),
    [
      getExpenses,
      getCategories,
      getIncomes,
      getIncomeCategories,
      getBudgets,
      getReports,
      getRecurring,
      getAssets,
      getSettings,
    ]
  );

  const restoreAll = useCallback(
    (data: BackupData) => {
      setExpenses(data.expenses);
      setCategories(data.categories);
      setIncomes(data.incomes);
      setIncomeCategories(data.incomeCategories);
      setBudgets(data.budgets);
      setReports(data.reports);
      setRecurring(data.recurring);
      setAssets(data.assets);
      setSettings(data.settings);
    },
    [
      setExpenses,
      setCategories,
      setIncomes,
      setIncomeCategories,
      setBudgets,
      setReports,
      setRecurring,
      setAssets,
      setSettings,
    ]
  );

  const { snapshot, merge } = useSyncStamps(data, getData, restoreAll);

  const addExpense = useCallback(
    (data: Omit<Expense, "id" | "createdAt">) => {
      setExpenses((prev) => [
        { ...data, id: uid(), createdAt: new Date().toISOString() },
        ...prev,
      ]);
    },
    [setExpenses]
  );

  const updateExpense = useCallback(
    (id: string, data: Partial<Omit<Expense, "id">>) => {
      setExpenses((prev) =>
        prev.map((e) => (e.id === id ? { ...e, ...data } : e))
      );
    },
    [setExpenses]
  );

  const deleteExpense = useCallback(
    (id: string) => setExpenses((prev) => prev.filter((e) => e.id !== id)),
    [setExpenses]
  );

  const importExpenses = useCallback(
    (list: Omit<Expense, "id" | "createdAt">[]) => {
      const now = new Date().toISOString();
      const created = list.map((d) => ({
        ...d,
        id: uid(),
        createdAt: now,
      }));
      setExpenses((prev) => [...created, ...prev]);
    },
    [setExpenses]
  );

  const addIncome = useCallback(
    (data: Omit<Income, "id" | "createdAt">) => {
      setIncomes((prev) => [
        { ...data, id: uid(), createdAt: new Date().toISOString() },
        ...prev,
      ]);
    },
    [setIncomes]
  );

  const updateIncome = useCallback(
    (id: string, data: Partial<Omit<Income, "id">>) => {
      setIncomes((prev) => prev.map((e) => (e.id === id ? { ...e, ...data } : e)));
    },
    [setIncomes]
  );

  const deleteIncome = useCallback(
    (id: string) => setIncomes((prev) => prev.filter((e) => e.id !== id)),
    [setIncomes]
  );

  const importIncomes = useCallback(
    (list: Omit<Income, "id" | "createdAt">[]) => {
      const now = new Date().toISOString();
      const created = list.map((d) => ({ ...d, id: uid(), createdAt: now }));
      setIncomes((prev) => [...created, ...prev]);
    },
    [setIncomes]
  );

  const clearAllData = useCallback(() => {
    setExpenses([]);
    setIncomes([]);
    setBudgets([]);
    setReports([]);
    setRecurring([]);
    setAssets(DEFAULT_ASSETS);
    setCategories(DEFAULT_CATEGORIES);
    setIncomeCategories(DEFAULT_INCOME_CATEGORIES);
    setSettings(DEFAULT_SETTINGS);
  }, [
    setExpenses,
    setIncomes,
    setBudgets,
    setReports,
    setRecurring,
    setAssets,
    setCategories,
    setIncomeCategories,
    setSettings,
  ]);

  const addCategory = useCallback(
    (data: Omit<Category, "id">) =>
      setCategories((prev) => [...prev, { ...data, id: uid() }]),
    [setCategories]
  );

  const updateCategory = useCallback(
    (id: string, data: Partial<Omit<Category, "id">>) =>
      setCategories((prev) =>
        prev.map((c) => (c.id === id ? { ...c, ...data } : c))
      ),
    [setCategories]
  );

  const deleteCategory = useCallback(
    (id: string) => {
      setCategories((prev) => prev.filter((c) => c.id !== id));
      setExpenses((prev) => reassign(prev, id, OTHER_EXPENSE_ID));
      setBudgets((prev) => prev.filter((b) => b.categoryId !== id));
      setRecurring((prev) => reassign(prev, id, OTHER_EXPENSE_ID));
    },
    [setCategories, setExpenses, setBudgets, setRecurring]
  );

  const addIncomeCategory = useCallback(
    (data: Omit<Category, "id">) =>
      setIncomeCategories((prev) => [...prev, { ...data, id: uid() }]),
    [setIncomeCategories]
  );

  const updateIncomeCategory = useCallback(
    (id: string, data: Partial<Omit<Category, "id">>) =>
      setIncomeCategories((prev) =>
        prev.map((c) => (c.id === id ? { ...c, ...data } : c))
      ),
    [setIncomeCategories]
  );

  const deleteIncomeCategory = useCallback(
    (id: string) => {
      setIncomeCategories((prev) => prev.filter((c) => c.id !== id));
      setIncomes((prev) => reassign(prev, id, OTHER_INCOME_ID));
      setRecurring((prev) => reassign(prev, id, OTHER_INCOME_ID));
    },
    [setIncomeCategories, setIncomes, setRecurring]
  );

  const setBudget = useCallback(
    (categoryId: string, amount: number) => {
      setBudgets((prev) => {
        const existing = prev.find((b) => b.categoryId === categoryId);
        if (existing) {
          return prev.map((b) =>
            b.categoryId === categoryId ? { ...b, amount } : b
          );
        }
        return [...prev, { id: uid(), categoryId, amount }];
      });
    },
    [setBudgets]
  );

  const removeBudget = useCallback(
    (id: string) => setBudgets((prev) => prev.filter((b) => b.id !== id)),
    [setBudgets]
  );

  const addReports = useCallback(
    (list: Report[]) => {
      if (list.length === 0) return;
      // Dedupe inside the updater: report ids are derived from their period, so
      // two overlapping generation passes can't produce a duplicate.
      setReports((prev) => {
        const have = new Set(prev.map((r) => r.id));
        const fresh = list.filter((r) => !have.has(r.id));
        return fresh.length > 0 ? [...fresh, ...prev] : prev;
      });
    },
    [setReports]
  );

  const addRecurring = useCallback(
    (data: Omit<RecurringRule, "id">) =>
      setRecurring((prev) => [...prev, { ...data, id: uid() }]),
    [setRecurring]
  );

  const updateRecurring = useCallback(
    (id: string, data: Partial<Omit<RecurringRule, "id">>) =>
      setRecurring((prev) =>
        prev.map((r) => (r.id === id ? { ...r, ...data } : r))
      ),
    [setRecurring]
  );

  const deleteRecurring = useCallback(
    (id: string) => setRecurring((prev) => prev.filter((r) => r.id !== id)),
    [setRecurring]
  );

  const applyRecurring = useCallback(
    (rule: RecurringRule, dates: string[]) => {
      if (dates.length === 0) return;
      const now = new Date().toISOString();
      const created = dates.map((date) => ({
        id: occurrenceId(rule, date),
        createdAt: now,
        amount: rule.amount,
        currency: rule.currency,
        categoryId: rule.categoryId,
        date,
        note: rule.note,
        recurringId: rule.id,
      }));
      // Ids are derived from rule and period, so a repeated pass adds nothing.
      const addNew = (prev: Expense[]): Expense[] => {
        const have = new Set(prev.map((e) => e.id));
        return [...created.filter((e) => !have.has(e.id)), ...prev];
      };
      if (rule.kind === "income") setIncomes(addNew);
      else setExpenses(addNew);
      // `dates` is oldest-first (see dueDates), so the last entry is the most
      // recent occurrence — advance the watermark to it in the same pass so a
      // dropped update can't leave an occurrence appliable twice.
      const lastDate = dates[dates.length - 1];
      setRecurring((prev) =>
        prev.map((r) => (r.id === rule.id ? { ...r, lastApplied: lastDate } : r))
      );
    },
    [setExpenses, setIncomes, setRecurring]
  );

  const updateSettings = useCallback(
    (data: Partial<Settings>) => setSettings((prev) => ({ ...prev, ...data })),
    [setSettings]
  );

  // Functional update rather than going through updateSettings with a closed-
  // over array: catch-up taps "No spending" quickly across days, and a stale
  // closure would drop all but the last mark.
  const setNoSpendDay = useCallback(
    (date: string, on: boolean) =>
      setSettings((prev) => {
        const have = prev.noSpendDays ?? [];
        if (on === have.includes(date)) return prev;
        const next = on ? [...have, date].sort() : have.filter((d) => d !== date);
        return { ...prev, noSpendDays: next };
      }),
    [setSettings]
  );

  const categoryById = useCallback(
    (id: string) => categories.find((c) => c.id === id),
    [categories]
  );

  const incomeCategoryById = useCallback(
    (id: string) => incomeCategories.find((c) => c.id === id),
    [incomeCategories]
  );

  const value = useMemo<ExpenseStore>(
    () => ({
      expenses,
      categories,
      incomes,
      incomeCategories,
      budgets,
      reports,
      recurring,
      assets,
      settings,
      addExpense,
      updateExpense,
      deleteExpense,
      importExpenses,
      clearAllData,
      restoreAll,
      data,
      snapshot,
      merge,
      addIncome,
      updateIncome,
      deleteIncome,
      importIncomes,
      addCategory,
      updateCategory,
      deleteCategory,
      addIncomeCategory,
      updateIncomeCategory,
      deleteIncomeCategory,
      setBudget,
      removeBudget,
      addReports,
      addRecurring,
      updateRecurring,
      deleteRecurring,
      applyRecurring,
      setAssets,
      updateSettings,
      setNoSpendDay,
      categoryById,
      incomeCategoryById,
    }),
    [
      expenses,
      categories,
      incomes,
      incomeCategories,
      budgets,
      reports,
      recurring,
      assets,
      settings,
      addExpense,
      updateExpense,
      deleteExpense,
      importExpenses,
      clearAllData,
      restoreAll,
      data,
      snapshot,
      merge,
      addIncome,
      updateIncome,
      deleteIncome,
      importIncomes,
      addCategory,
      updateCategory,
      deleteCategory,
      addIncomeCategory,
      updateIncomeCategory,
      deleteIncomeCategory,
      setBudget,
      removeBudget,
      addReports,
      addRecurring,
      updateRecurring,
      deleteRecurring,
      applyRecurring,
      setAssets,
      updateSettings,
      setNoSpendDay,
      categoryById,
      incomeCategoryById,
    ]
  );

  return (
    <ExpenseContext.Provider value={value}>{children}</ExpenseContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useExpenses(): ExpenseStore {
  const ctx = useContext(ExpenseContext);
  if (!ctx) throw new Error("useExpenses must be used within ExpenseProvider");
  return ctx;
}
