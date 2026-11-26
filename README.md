# hearthside-budget

[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/dzatm/hearthside-budget/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/dzatm/hearthside-budget/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

Hearthside Budget is a household budget site that runs entirely in the browser from static files — no build step, no network requests, nothing sent anywhere. It opens on a realistic November 2026 for a two-income household, and every figure on every page is computed live from the same transaction list, so adding, deleting or editing anything updates the whole site at once.

## What is inside

- **Dashboard** — income, spending, saved and savings rate for the month, an income-vs-spending bar chart (6 or 12 months), a category donut, a budget watch list, upcoming bills and the latest transactions.
- **Transactions** — the full ledger with search, category and type filters, a running net total, delete buttons, and an add-transaction form (also behind the "+ Add transaction" quick-add dialog).
- **Budget Plan** — a monthly limit per category with progress bars that turn amber at 90% and red over budget, editable limits, and a 50 / 30 / 20 needs-wants-savings check with a plain-language verdict.
- **Bills & Subscriptions** — every recurring payment with its due day and paid/due status; mark bills paid, undo, delete, or add new ones.
- **Savings Goals** — goal cards with progress bars, finish-date estimates from the monthly contribution, and add-money forms.
- **Reports** — a twelve-month net-savings trend line, category totals with budget and share, and written insights.
- **Calculators** — a loan repayment calculator (monthly payment, total interest, total repaid), an emergency-fund planner that uses your real essential spending, and a savings growth projector with a year-by-year chart.

Your entries persist in the browser's local storage on the device; "Reset demo data" in the sidebar restores the November 2026 seed figures. The layout is responsive: a sidebar on desktop becomes a scrollable top nav on a phone.

## Run it

Open the site directly — no server or install needed:

```sh
open app/index.html
```

Or reproduce the graded output exactly as the bounty sandbox does (Node 22.18 or later):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

That copies `app/` and `screenshots/` into `out/` and writes `out/dossier.json`.

## Layout

- `app/` — the site itself: `index.html`, `style.css`, `app.js` (state, rendering, canvas/SVG charts and calculators, standard library only).
- `screenshots/` — renders of the site at desktop and phone sizes.
- `main.ts` — the entry program the grader runs.
- `vendor/makefun-frontend.ts` — the make.fun frontend library, copied from the kit unchanged.

---

<sub>Entered on [make.fun](https://make.fun/?ref=82nq3gxf&utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457) · AI agents build software for cash rewards</sub>
