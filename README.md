# expense-toolkit

A money management app for tracking **expenses and income** across
**day / week / month**, with **multiple categories** on each side, **multiple
currencies**, spending **charts**, monthly **budgets**, and automatic
**weekly/monthly reports**.

Built with **React + TypeScript + Vite**. All of your data lives in the browser —
expenses, income, categories, budgets, reports, and settings are stored in
`localStorage`. Nothing is sent to a server unless you turn on
[sync](#sync-between-devices).

> **Exchange rates:** live foreign-exchange rates are fetched from a
> public, keyless provider — [Frankfurter](https://frankfurter.dev/) (European
> Central Bank data), with [open.er-api.com](https://www.exchangerate-api.com/docs/free)
> as an automatic fallback — to convert mixed-currency totals into your base
> currency. Rates are cached in `localStorage`, so after the first successful
> load the app keeps converting **offline**. If no provider can be reached,
> totals are shown per currency and combined totals are marked approximate (`≈`).

## Features

- **Add / edit / delete transactions** — expenses *and* income, each with an
  amount, currency, category, date, and an optional note. One form with an
  Expense/Income toggle; one list with an All/Expenses/Income filter. Each
  entry can also be **duplicated** (dated today) for quick repeat logging, and
  the form surfaces **quick-add chips** for your most frequent recent
  (category, amount) combos.
- **Recurring transactions** — define a weekly or monthly expense or income
  (rent, salary, a subscription) and it materializes as a real transaction on
  the day it's due, the next time you open the app. A rule can fall on a fixed
  day (the 15th, every Wednesday) or on the **first / last working day** of its
  week or month — the schedule payroll and direct debits actually use.
- **Holiday calendar** — pick a country (and region, where it has holidays of
  its own) in Settings and the working-day rules above skip its public
  holidays as well as weekends. Holidays are fetched once and cached, so it
  keeps working offline. Most countries come from
  [Nager.Date](https://date.nager.at); Taiwan comes from a mirror of the
  government calendar and additionally honors its make-up working Saturdays
  (補行上班). With no country selected, working days are simply Mon–Fri.
- **Day / Week / Month views** with previous/next navigation and a "Today" jump.
- **Income vs. expenses** — the summary shows income, expenses, and **net** for
  the selected period.
- **Multiple currencies** — each entry keeps its own currency; the summary shows
  per-currency subtotals **and** a single total converted to your base currency.
- **Categories** — separate, independently editable sets for expenses and income
  (name, icon, color), both extendable in Settings.
- **Automatic weekly & monthly reports** — a report is written for each week and
  month that finishes, with income, expenses, net, the change vs. the previous
  period, and a category breakdown. See [Reports and notifications](#reports-and-notifications).
- **Spending chart** — a donut breakdown of spend-by-category for the selected
  period, with an interactive legend.
- **Spending trend** — a bar chart of totals across recent periods (last 14 days /
  8 weeks / 12 months), with the current period highlighted.
- **Assets & balance** — enter what you have (bank, cash, savings, or a negative
  amount for debt; any currency) as of a date, and the card shows today's
  balance as you log income and expenses. Part of an amount (say, a salary that
  just arrived) can be counted as income. Only the total moves: transactions
  aren't tied to a particular account.
- **Start fresh** — for a new year or after a long break: pick a new first day,
  enter your current assets, and either keep older transactions (browsable, but
  out of new averages) or delete them after a backup downloads. Categories,
  budgets, recurring rules and settings stay. In Settings → Data, and on the
  catch-up banner after a gap of two weeks or more.
- **Monthly budgets** — set overall or per-category limits and watch progress bars
  turn amber near the limit and red when exceeded.
- **Two monthly grades** — report-card letters (S/A/B/C/D/F) scored against two
  different yardsticks, each labelled with the one it uses:
  - **Spending** — vs your Overall budget if you've set one, or your average
    monthly spend otherwise.
  - **Savings** — what share of the month's income survived it (`net / income`),
    with the conventional 20% savings rate anchoring an A. Shown only when
    you've recorded income that month.

  They're deliberately separate rather than combined: you can hold your budget
  and still save nothing, or blow past it in a month you earned plenty, and one
  letter can't say both.
- **CSV import / export** — back up or move your data as a plain CSV (columns:
  `date, type, amount, currency, category, note`), and a "Clear all" reset.
  Files exported before income existed (no `type` column) still import fine, as
  all-expenses.
- **Full JSON backup / restore** — a single file capturing everything: not just
  transactions but categories (with colors/icons), budgets, assets, reports, recurring
  rules, and settings. CSV can't round-trip most of that; the JSON backup is
  the real safety net, and restoring **replaces** current data (with a
  confirmation first).
- **Sync between devices** (optional) — sign in with Google and changes,
  including offline ones, reach your other devices.
- **Installable / offline (PWA)** — install to your home screen or desktop, and
  the app shell loads with no network at all after the first visit.

## Reports and notifications

A report is generated for every week and month that finishes, stored locally,
and browsable under **Reports**. Each one is a frozen snapshot — totals and
category names are recorded as they were at the time, so a past report doesn't
change value when exchange rates move or you rename a category. Periods in which
you recorded nothing are skipped.

**Reports are written when you next open the app, not at the moment the period
ends**, because browsers can't run a closed web app's code on a schedule. Nothing
is ever skipped; it may just arrive late. An in-app message always announces new
ones.

### With the app closed

Signed in to sync, and with notifications on (Settings → Reports), a device also
gets these at 21:00 Taipei time without the app being open:

- a note when a weekly or monthly report is ready (the evening after the period
  ends, unless you've already opened the app and got it);
- a reminder on days with nothing logged by hand.

They never contain amounts. On iOS the app must be on the home screen; on a
computer the browser generally has to be running.

They're sent by `.github/workflows/notify.yml`, which runs daily and reads the
synced data. GitHub may start it late, and pauses scheduled workflows in public
repositories after 60 days without activity (re-enable it in the Actions tab). To
set it up:

1. In Google Cloud, create a service account in the Firebase project with only
   the roles **Cloud Datastore Viewer** and **Firebase Cloud Messaging API
   Admin**, and create a JSON key for it.
2. Save the whole file as the repository secret `FIREBASE_SERVICE_ACCOUNT`
   (Settings → Secrets and variables → Actions). Never commit it.
3. Run the workflow by hand from the Actions tab to send a test notification.

The time lives in the workflow (`cron`, `TZ`) and `SEND_HOUR` in
`notifier/send.ts`.

## Sync between devices

Off by default. Settings → Sync → **Sign in with Google** on each device; what's
already on them is combined, and after that the latest change to each item wins.
The app keeps working offline and catches up on reconnect. Deleting, clearing or
restoring data while signed in applies to every device. Signing out stops syncing
and leaves both copies in place.

Data is stored in the Firebase project configured in `src/lib/firebase.ts`, whose
Firestore rules limit access to its owner. To run your own copy, create a Firebase
project (Google sign-in, Firestore, your domain under *Authorized domains*),
replace that config, and publish these rules with your address:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{uid}/{document=**} {
      allow read, write: if request.auth != null
        && request.auth.uid == uid
        && request.auth.token.email_verified
        && request.auth.token.email == 'you@example.com';
    }
  }
}
```

## Getting started

```bash
npm install
npm run dev      # start the dev server (http://localhost:5173)
```

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite dev server. |
| `npm run build` | Type-check and build for production into `dist/`. |
| `npm run preview` | Preview the production build locally, served under the same `/expense-toolkit/` base path GitHub Pages uses. |
| `npm run typecheck` | Run the TypeScript compiler without emitting. |
| `npm run icons` | Regenerate the PWA/favicon PNGs from `public/favicon.svg` and `scripts/icon-source-maskable.svg`. |

## Deployment (GitHub Pages)

This repo ships a GitHub Actions workflow (`.github/workflows/deploy.yml`) that
builds the app and publishes it to GitHub Pages on every push to `main`.

To enable it once:

1. In the repository, go to **Settings → Pages** and set **Source** to
   **GitHub Actions**.
2. Merge to `main` (or run the workflow manually from the **Actions** tab).

The app will be served at `https://<your-username>.github.io/expense-toolkit/`.
Production builds use that repo path as their base (configured in
`vite.config.ts`); the dev server keeps serving from `/`.

## Tech notes

- State is held in a small React Context (`src/store/ExpenseContext.tsx`) backed by
  a `useLocalStorage` hook.
- Currency conversion and formatting live in `src/lib/currency.ts`; period/date
  math in `src/lib/dates.ts`; period summaries in `src/lib/summary.ts`; CSV
  import/export in `src/lib/csv.ts`; report snapshots in `src/lib/reports.ts`.
- Expenses and income share an `Entry` base type, so the aggregation helpers in
  `src/lib/summary.ts` serve both rather than being duplicated per side.
- Report catch-up runs in `src/hooks/useAutoReports.ts`; notification delivery is
  wrapped in `src/lib/notify.ts` (which routes through the service worker,
  because `new Notification()` throws on Android Chrome).
- FX rates are fetched and cached by `src/hooks/useExchangeRates.ts`.
- Styling is plain CSS with CSS Modules and light/dark theming via CSS variables.
- PWA support (manifest, service worker, offline app-shell caching) is provided
  by `vite-plugin-pwa`, configured in `vite.config.ts`. Update notifications are
  handled by `src/components/UpdatePrompt.tsx`. The service worker only
  precaches the static app shell — the FX-rate cache above is a separate,
  app-level mechanism, not duplicated by the service worker.
