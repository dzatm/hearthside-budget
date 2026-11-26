"use strict";
/* Hearthside Budget — household budget site.
   Everything runs in the browser: state lives in localStorage, seed data below
   gives a realistic November 2026 so every page opens full of real figures. */

const STORE_KEY = "hearthside-budget-v1";
const DEMO_MONTH = "2026-11"; // the month the demo data describes
const DEMO_TODAY = "2026-11-26";

const CATEGORIES = [
  { id: "housing",    label: "Housing",        color: "#3a6ea5", bucket: "needs"   },
  { id: "groceries",  label: "Groceries",      color: "#2f6b3a", bucket: "needs"   },
  { id: "utilities",  label: "Utilities",      color: "#7a5ba6", bucket: "needs"   },
  { id: "transport",  label: "Transport",      color: "#c97b2d", bucket: "needs"   },
  { id: "health",     label: "Health",         color: "#b04a6e", bucket: "needs"   },
  { id: "dining",     label: "Dining out",     color: "#f4b942", bucket: "wants"   },
  { id: "fun",        label: "Entertainment",  color: "#4aa3a2", bucket: "wants"   },
  { id: "shopping",   label: "Shopping",       color: "#8a8f5c", bucket: "wants"   },
  { id: "savings",    label: "Savings",        color: "#5b7a3a", bucket: "savings" },
  { id: "income",     label: "Income",         color: "#1f4a28", bucket: "income"  }
];

function categoryById(id) {
  return CATEGORIES.find((c) => c.id === id) || CATEGORIES[CATEGORIES.length - 1];
}

/* Monthly totals for the eleven months before the demo month. November 2026
   is always computed from the transaction list so edits stay consistent. */
const HISTORY = [
  { month: "2025-12", income: 5120, spending: 4380 },
  { month: "2026-01", income: 4850, spending: 4210 },
  { month: "2026-02", income: 4850, spending: 3985 },
  { month: "2026-03", income: 5020, spending: 4470 },
  { month: "2026-04", income: 4850, spending: 4120 },
  { month: "2026-05", income: 5190, spending: 4305 },
  { month: "2026-06", income: 4850, spending: 4610 },
  { month: "2026-07", income: 4850, spending: 4755 },
  { month: "2026-08", income: 4980, spending: 4290 },
  { month: "2026-09", income: 4850, spending: 4080 },
  { month: "2026-10", income: 4850, spending: 4195 }
];

function seedState() {
  const tx = (date, desc, cat, amount, type) => ({ id: "tx-" + date + "-" + desc.length + "-" + amount, date, desc, cat, amount, type });
  return {
    transactions: [
      tx("2026-11-01", "Salary — Maya (monthly pay)", "income", 3200, "income"),
      tx("2026-11-01", "Salary — Dan (monthly pay)", "income", 1650, "income"),
      tx("2026-11-01", "Rent — Maple Street apartment", "housing", 1450, "expense"),
      tx("2026-11-02", "Groceries — weekly shop", "groceries", 128.40, "expense"),
      tx("2026-11-03", "Electricity bill", "utilities", 86.20, "expense"),
      tx("2026-11-04", "Bus passes (×2)", "transport", 96, "expense"),
      tx("2026-11-05", "Pharmacy — prescriptions", "health", 34.75, "expense"),
      tx("2026-11-06", "Dinner with friends — Thai place", "dining", 58.20, "expense"),
      tx("2026-11-07", "Groceries — market & bakery", "groceries", 74.15, "expense"),
      tx("2026-11-08", "Internet — fibre 300 Mbps", "utilities", 59.99, "expense"),
      tx("2026-11-09", "Cinema tickets (×2)", "fun", 27, "expense"),
      tx("2026-11-10", "Transfer to emergency fund", "savings", 250, "expense"),
      tx("2026-11-11", "Groceries — weekly shop", "groceries", 121.60, "expense"),
      tx("2026-11-12", "Mobile phones (×2 lines)", "utilities", 72, "expense"),
      tx("2026-11-13", "Fuel — car top-up", "transport", 48.30, "expense"),
      tx("2026-11-14", "Winter boots for the kids", "shopping", 89.95, "expense"),
      tx("2026-11-15", "Freelance design invoice paid", "income", 420, "income"),
      tx("2026-11-16", "Groceries — weekly shop", "groceries", 133.25, "expense"),
      tx("2026-11-17", "Streaming bundle", "fun", 24.99, "expense"),
      tx("2026-11-18", "Dentist check-up", "health", 65, "expense"),
      tx("2026-11-19", "Coffee & lunch out", "dining", 31.40, "expense"),
      tx("2026-11-20", "Water & waste bill", "utilities", 41.60, "expense"),
      tx("2026-11-21", "Groceries — weekly shop", "groceries", 117.80, "expense"),
      tx("2026-11-22", "Birthday gift for Grandma", "shopping", 45, "expense"),
      tx("2026-11-23", "Transfer to holiday goal", "savings", 150, "expense"),
      tx("2026-11-24", "Train tickets — weekend trip", "transport", 64, "expense"),
      tx("2026-11-25", "Groceries — top-up shop", "groceries", 52.35, "expense"),
      tx("2026-11-26", "Book club snacks", "fun", 18.60, "expense"),
      tx("2026-10-28", "Groceries — weekly shop", "groceries", 119.90, "expense"),
      tx("2026-10-30", "Car insurance (monthly)", "transport", 118, "expense")
    ],
    budgets: {
      housing: 1500, groceries: 550, utilities: 280, transport: 260,
      health: 120, dining: 160, fun: 120, shopping: 180, savings: 400
    },
    bills: [
      { id: "b-rent", name: "Rent — Maple Street", cat: "housing", amount: 1450, day: 1, paid: true },
      { id: "b-elec", name: "Electricity", cat: "utilities", amount: 86.20, day: 3, paid: true },
      { id: "b-net", name: "Internet — fibre", cat: "utilities", amount: 59.99, day: 8, paid: true },
      { id: "b-phone", name: "Mobile phones", cat: "utilities", amount: 72, day: 12, paid: true },
      { id: "b-ins", name: "Car insurance", cat: "transport", amount: 118, day: 28, paid: false },
      { id: "b-stream", name: "Streaming bundle", cat: "fun", amount: 24.99, day: 17, paid: true },
      { id: "b-gym", name: "Gym membership", cat: "health", amount: 39, day: 20, paid: false },
      { id: "b-water", name: "Water & waste", cat: "utilities", amount: 41.60, day: 20, paid: true }
    ],
    goals: [
      { id: "g-emergency", name: "Emergency fund", target: 8000, saved: 4450, monthly: 250 },
      { id: "g-holiday", name: "Family holiday — coast trip", target: 3000, saved: 1350, monthly: 150 },
      { id: "g-car", name: "Next car deposit", target: 6000, saved: 900, monthly: 200 }
    ]
  };
}

let state = loadState();

function loadState() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.transactions) && parsed.budgets && Array.isArray(parsed.bills) && Array.isArray(parsed.goals)) {
        return parsed;
      }
    }
  } catch (err) { /* fall through to seed */ }
  return seedState();
}

function saveState() {
  try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (err) { /* storage unavailable */ }
}

/* ---------- Formatting & aggregation helpers ---------- */

function fmt(amount) {
  const sign = amount < 0 ? "−" : "";
  return sign + "$" + Math.abs(amount).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function fmt0(amount) {
  const sign = amount < 0 ? "−" : "";
  return sign + "$" + Math.round(Math.abs(amount)).toLocaleString("en-US");
}

function monthOf(dateStr) { return dateStr.slice(0, 7); }

function monthLabel(ym) {
  const names = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const parts = ym.split("-");
  return names[Number(parts[1]) - 1] + " " + parts[0];
}

function shortDate(dateStr) {
  const names = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const p = dateStr.split("-");
  return Number(p[2]) + " " + names[Number(p[1]) - 1];
}

function monthTotals(ym) {
  let income = 0, spending = 0;
  for (const t of state.transactions) {
    if (monthOf(t.date) !== ym) continue;
    if (t.type === "income") income += t.amount; else spending += t.amount;
  }
  return { income, spending, net: income - spending };
}

function categorySpending(ym) {
  const totals = {};
  for (const t of state.transactions) {
    if (monthOf(t.date) !== ym || t.type !== "expense") continue;
    totals[t.cat] = (totals[t.cat] || 0) + t.amount;
  }
  return totals;
}

function allMonths() {
  const rows = HISTORY.map((h) => ({ month: h.month, income: h.income, spending: h.spending, net: h.income - h.spending }));
  const cur = monthTotals(DEMO_MONTH);
  rows.push({ month: DEMO_MONTH, income: cur.income, spending: cur.spending, net: cur.net });
  return rows;
}

function esc(text) {
  return String(text).replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
}

function el(id) { return document.getElementById(id); }

/* ---------- Dashboard rendering ---------- */

function renderDashboard() {
  const cur = monthTotals(DEMO_MONTH);
  const prev = HISTORY[HISTORY.length - 1];
  const rate = cur.income > 0 ? (cur.net / cur.income) * 100 : 0;
  const prevRate = ((prev.income - prev.spending) / prev.income) * 100;

  el("stat-income").textContent = fmt0(cur.income);
  el("stat-spending").textContent = fmt0(cur.spending);
  el("stat-saved").textContent = fmt0(cur.net);
  el("stat-rate").textContent = rate.toFixed(1) + "%";

  setDelta("stat-income-delta", cur.income - prev.income, "vs " + monthLabel(prev.month));
  setDelta("stat-spending-delta", cur.spending - prev.spending, "vs " + monthLabel(prev.month), true);
  setDelta("stat-saved-delta", cur.net - (prev.income - prev.spending), "vs " + monthLabel(prev.month));
  const rateDelta = rate - prevRate;
  const rateEl = el("stat-rate-delta");
  rateEl.textContent = (rateDelta >= 0 ? "▲ " : "▼ ") + Math.abs(rateDelta).toFixed(1) + " pts vs " + monthLabel(prev.month);
  rateEl.className = "stat-delta " + (rateDelta >= 0 ? "up" : "down");

  el("sidebar-left").textContent = fmt0(cur.net);
  el("sidebar-note").textContent = "of " + fmt0(cur.income) + " income in November";

  renderWatch();
  renderUpcoming();
  renderLatest();
  drawMonthBars(el("chart-months"), chartRange);
  drawDonut();
}

function setDelta(id, diff, suffix, invert) {
  const node = el(id);
  const good = invert ? diff <= 0 : diff >= 0;
  node.textContent = (diff >= 0 ? "▲ " : "▼ ") + fmt0(Math.abs(diff)) + " " + suffix;
  node.className = "stat-delta " + (good ? "up" : "down");
}

function renderWatch() {
  const spent = categorySpending(DEMO_MONTH);
  const rows = Object.keys(state.budgets)
    .map((cat) => ({ cat, spent: spent[cat] || 0, limit: state.budgets[cat] }))
    .sort((a, b) => (b.spent / b.limit) - (a.spent / a.limit))
    .slice(0, 5);
  el("watch-list").innerHTML = rows.map((r) => {
    const pct = Math.min(100, (r.spent / r.limit) * 100);
    const cls = r.spent > r.limit ? "over" : pct >= 90 ? "warn" : "";
    return "<li><div class=\"row-top\"><span>" + esc(categoryById(r.cat).label) + "</span><span>" +
      fmt0(r.spent) + " / " + fmt0(r.limit) + "</span></div>" +
      "<div class=\"bar\"><div class=\"bar-fill " + cls + "\" style=\"width:" + pct.toFixed(1) + "%\"></div></div>" +
      "<p class=\"row-sub\">" + (r.spent > r.limit
        ? fmt0(r.spent - r.limit) + " over budget"
        : fmt0(r.limit - r.spent) + " left (" + Math.round((r.spent / r.limit) * 100) + "% used)") + "</p></li>";
  }).join("");
}

function renderUpcoming() {
  const todayDay = Number(DEMO_TODAY.slice(8, 10));
  const upcoming = state.bills.filter((b) => !b.paid).sort((a, b) => a.day - b.day);
  el("upcoming-list").innerHTML = upcoming.length === 0
    ? "<li><p class=\"row-sub\">Every bill is paid this month. Nice work.</p></li>"
    : upcoming.map((b) => {
        const when = b.day < todayDay ? "was due " + b.day + " Nov" : b.day === todayDay ? "due today" : "due " + b.day + " Nov";
        return "<li><div class=\"row-top\"><span>" + esc(b.name) + "</span><span>" + fmt(b.amount) + "</span></div>" +
          "<p class=\"row-sub\">" + when + " · " + esc(categoryById(b.cat).label) + "</p></li>";
      }).join("");
}

function txRow(t, withDelete) {
  const sign = t.type === "income" ? "+" : "−";
  const cls = t.type === "income" ? "amount-in" : "amount-out";
  return "<tr><td>" + shortDate(t.date) + "</td><td>" + esc(t.desc) + "</td>" +
    "<td><span class=\"pill\">" + esc(categoryById(t.cat).label) + "</span></td>" +
    "<td class=\"num " + cls + "\">" + sign + fmt(t.amount).replace("-", "") + "</td>" +
    (withDelete ? "<td><button type=\"button\" class=\"btn btn-small btn-danger\" data-delete-tx=\"" + esc(t.id) + "\">Delete</button></td>" : "") +
    "</tr>";
}

function renderLatest() {
  const rows = [...state.transactions]
    .filter((t) => monthOf(t.date) === DEMO_MONTH)
    .sort((a, b) => (a.date < b.date ? 1 : -1))
    .slice(0, 6);
  el("latest-table").querySelector("tbody").innerHTML = rows.map((t) => txRow(t, false)).join("");
}

/* ---------- Transactions page ---------- */

function renderTransactions() {
  const query = el("tx-search").value.trim().toLowerCase();
  const cat = el("tx-category").value;
  const type = el("tx-type").value;
  const rows = [...state.transactions]
    .sort((a, b) => (a.date < b.date ? 1 : -1))
    .filter((t) =>
      (cat === "all" || t.cat === cat) &&
      (type === "all" || t.type === type) &&
      (query === "" || t.desc.toLowerCase().includes(query)));
  el("tx-table").querySelector("tbody").innerHTML = rows.map((t) => txRow(t, true)).join("");
  el("tx-empty").hidden = rows.length > 0;
  el("tx-count").textContent = rows.length + " of " + state.transactions.length + " transactions shown";
  const net = rows.reduce((sum, t) => sum + (t.type === "income" ? t.amount : -t.amount), 0);
  el("tx-net").textContent = fmt(net);
}

function addTransaction(data) {
  state.transactions.push({
    id: "tx-" + Date.now() + "-" + Math.floor(Math.random() * 100000),
    date: data.date, desc: data.desc, cat: data.cat,
    amount: Math.round(Number(data.amount) * 100) / 100, type: data.type
  });
  saveState();
  renderAll();
}

/* ---------- Budget plan page ---------- */

function renderPlan() {
  const spent = categorySpending(DEMO_MONTH);
  const cats = Object.keys(state.budgets);
  el("plan-list").innerHTML = cats.map((cat) => {
    const s = spent[cat] || 0, limit = state.budgets[cat];
    const pct = Math.min(100, (s / limit) * 100);
    const cls = s > limit ? "over" : pct >= 90 ? "warn" : "";
    return "<li><div class=\"row-top\"><span>" + esc(categoryById(cat).label) + "</span>" +
      "<span class=\"plan-edit\"><label class=\"sr-only\" for=\"budget-" + cat + "\">Monthly limit for " + esc(categoryById(cat).label) + "</label>" +
      "$ <input id=\"budget-" + cat + "\" type=\"number\" min=\"0\" step=\"5\" value=\"" + limit + "\" data-budget=\"" + cat + "\"></span></div>" +
      "<div class=\"bar\"><div class=\"bar-fill " + cls + "\" style=\"width:" + pct.toFixed(1) + "%\"></div></div>" +
      "<p class=\"row-sub\">Spent " + fmt(s) + " of " + fmt0(limit) + " (" + Math.round((s / limit) * 100) + "%)" +
      (s > limit ? " — " + fmt(s - limit) + " over" : "") + "</p></li>";
  }).join("");

  const totalBudget = cats.reduce((sum, c) => sum + state.budgets[c], 0);
  const cur = monthTotals(DEMO_MONTH);
  el("plan-total").innerHTML = "Planned spending " + fmt0(totalBudget) + " against income " + fmt0(cur.income) +
    (totalBudget > cur.income
      ? " — <span class=\"over\">" + fmt0(totalBudget - cur.income) + " more than you earn. Trim a category or two.</span>"
      : " — leaves " + fmt0(cur.income - totalBudget) + " unassigned.");

  renderRule503020(spent, cur.income);
}

function renderRule503020(spent, income) {
  const buckets = { needs: 0, wants: 0, savings: 0 };
  for (const cat of Object.keys(spent)) {
    const bucket = categoryById(cat).bucket;
    if (buckets[bucket] !== undefined) buckets[bucket] += spent[cat];
  }
  const targets = { needs: 50, wants: 30, savings: 20 };
  const labels = { needs: "Needs", wants: "Wants", savings: "Savings" };
  const swatches = { needs: "sw-needs", wants: "sw-wants", savings: "sw-savings" };
  el("rule-bars").innerHTML = ["needs", "wants", "savings"].map((key) => {
    const pct = income > 0 ? (buckets[key] / income) * 100 : 0;
    return "<div class=\"rule-row\"><div class=\"row-top\"><span><span class=\"swatch " + swatches[key] + "\"></span> " + labels[key] + "</span>" +
      "<span>" + pct.toFixed(1) + "% · target " + targets[key] + "%</span></div>" +
      "<div class=\"bar\"><div class=\"bar-fill\" style=\"width:" + Math.min(100, pct).toFixed(1) + "%;background:" +
      (key === "needs" ? "#3a6ea5" : key === "wants" ? "#f4b942" : "#7a5ba6") + "\"></div></div>" +
      "<p class=\"row-sub\">" + fmt(buckets[key]) + " of " + fmt0(income) + " income</p></div>";
  }).join("");
  const wantsPct = income > 0 ? (buckets.wants / income) * 100 : 0;
  const savingsPct = income > 0 ? (buckets.savings / income) * 100 : 0;
  el("rule-insight").textContent = savingsPct >= 20
    ? "You are hitting the 20% savings target this month — " + savingsPct.toFixed(1) + "% of income is going to savings. Keep it up."
    : wantsPct > 30
      ? "Wants are at " + wantsPct.toFixed(1) + "% of income, above the 30% guide. Moving even $50 from dining or shopping into savings would close most of the gap."
      : "Savings are at " + savingsPct.toFixed(1) + "% of income, a little under the 20% guide. The Budget Plan limits above are the quickest lever.";
}

/* ---------- Bills page ---------- */

function renderBills() {
  const rows = [...state.bills].sort((a, b) => a.day - b.day);
  el("bills-table").querySelector("tbody").innerHTML = rows.map((b) =>
    "<tr><td>" + esc(b.name) + "</td><td><span class=\"pill\">" + esc(categoryById(b.cat).label) + "</span></td>" +
    "<td>" + b.day + " Nov</td><td class=\"num\">" + fmt(b.amount) + "</td>" +
    "<td>" + (b.paid ? "<span class=\"pill pill-paid\">Paid</span>" : "<span class=\"pill pill-due\">Due</span>") + "</td>" +
    "<td>" + (b.paid
      ? "<button type=\"button\" class=\"btn btn-small\" data-unpay-bill=\"" + esc(b.id) + "\">Undo</button>"
      : "<button type=\"button\" class=\"btn btn-small btn-primary\" data-pay-bill=\"" + esc(b.id) + "\">Mark paid</button>") +
    " <button type=\"button\" class=\"btn btn-small btn-danger\" data-delete-bill=\"" + esc(b.id) + "\">Delete</button></td></tr>"
  ).join("");
  const total = state.bills.reduce((s, b) => s + b.amount, 0);
  const due = state.bills.filter((b) => !b.paid).reduce((s, b) => s + b.amount, 0);
  el("bills-summary").textContent = fmt(total) + " a month in recurring bills · " + fmt(due) + " still to pay in November";
}

/* ---------- Goals page ---------- */

function goalEta(goal) {
  const left = goal.target - goal.saved;
  if (left <= 0) return "Reached — congratulations!";
  if (!goal.monthly || goal.monthly <= 0) return "Add a monthly contribution to see a finish date.";
  const months = Math.ceil(left / goal.monthly);
  const finish = new Date(2026, 10 + months, 1);
  const names = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  return "At " + fmt0(goal.monthly) + "/month you finish around " + names[finish.getMonth()] + " " + finish.getFullYear() + " (" + months + " months).";
}

function renderGoals() {
  el("goal-grid").innerHTML = state.goals.map((g) => {
    const pct = Math.min(100, (g.saved / g.target) * 100);
    const done = g.saved >= g.target;
    return "<article class=\"goal-card\"><h3>" + esc(g.name) + "</h3>" +
      "<p class=\"goal-amounts\"><strong>" + fmt0(g.saved) + "</strong> of " + fmt0(g.target) + " (" + Math.round((g.saved / g.target) * 100) + "%)</p>" +
      "<div class=\"bar\"><div class=\"bar-fill\" style=\"width:" + pct.toFixed(1) + "%\"></div></div>" +
      "<p class=\"goal-eta\">" + (done ? "<span class=\"goal-done\">Goal reached.</span> " : "") + goalEta(g) + "</p>" +
      (done ? "" : "<form class=\"goal-add\" data-goal-add=\"" + esc(g.id) + "\">" +
        "<label class=\"sr-only\" for=\"add-" + esc(g.id) + "\">Add to " + esc(g.name) + "</label>" +
        "<input id=\"add-" + esc(g.id) + "\" type=\"number\" min=\"1\" step=\"1\" placeholder=\"Add $\" required>" +
        "<button type=\"submit\" class=\"btn btn-primary btn-small\">Add</button></form>") +
      "</article>";
  }).join("");
}

/* ---------- Reports page ---------- */

function renderReports() {
  drawTrend(el("chart-trend"));
  const spent = categorySpending(DEMO_MONTH);
  const total = Object.values(spent).reduce((s, v) => s + v, 0);
  const rows = Object.keys(spent).sort((a, b) => spent[b] - spent[a]);
  el("report-table").querySelector("tbody").innerHTML = rows.map((cat) =>
    "<tr><td><span class=\"dot\" style=\"display:inline-block;width:11px;height:11px;border-radius:50%;background:" + categoryById(cat).color + ";margin-right:7px\"></span>" + esc(categoryById(cat).label) + "</td>" +
    "<td class=\"num\">" + fmt(spent[cat]) + "</td>" +
    "<td class=\"num\">" + (state.budgets[cat] ? fmt0(state.budgets[cat]) : "—") + "</td>" +
    "<td class=\"num\">" + (total > 0 ? ((spent[cat] / total) * 100).toFixed(1) + "%" : "—") + "</td></tr>"
  ).join("");

  const cur = monthTotals(DEMO_MONTH);
  const months = allMonths();
  const avgNet = months.reduce((s, m) => s + m.net, 0) / months.length;
  const best = months.reduce((a, b) => (b.net > a.net ? b : a), months[0]);
  const grocery = spent.groceries || 0;
  const insights = [
    { cls: cur.net > avgNet ? "good" : "", text: "November's net saving so far is " + fmt0(cur.net) + ", against a 12-month average of " + fmt0(avgNet) + " a month." },
    { cls: "good", text: "Your best saving month was " + monthLabel(best.month) + " with " + fmt0(best.net) + " kept. Whatever you did then, bottle it." },
    { cls: grocery > (state.budgets.groceries || 0) ? "bad" : "good", text: "Groceries are " + fmt(grocery) + " this month against a " + fmt0(state.budgets.groceries || 0) + " budget" + (grocery > (state.budgets.groceries || 0) ? " — over. One fewer top-up shop a week would fix it." : " — inside the limit.") },
    { cls: "", text: "Fixed bills take " + fmt(state.bills.reduce((s, b) => s + b.amount, 0)) + " a month (" + (cur.income > 0 ? ((state.bills.reduce((s, b) => s + b.amount, 0) / cur.income) * 100).toFixed(0) : "0") + "% of November income) before any flexible spending." }
  ];
  el("insights-list").innerHTML = insights.map((i) => "<li class=\"" + i.cls + "\">" + esc(i.text) + "</li>").join("");
}

/* ---------- Charts (canvas + SVG, no libraries) ---------- */

let chartRange = 6;

function setupCanvas(canvas) {
  const ratio = window.devicePixelRatio || 1;
  const rect = canvas.getBoundingClientRect();
  const w = Math.max(320, Math.round(rect.width));
  const h = Math.round(w * (canvas.height / canvas.width));
  canvas.width = w * ratio;
  canvas.height = h * ratio;
  const ctx = canvas.getContext("2d");
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  return { ctx, w, h };
}

function drawMonthBars(canvas, range) {
  if (!canvas) return;
  const months = allMonths().slice(-range);
  const { ctx, w, h } = setupCanvas(canvas);
  const padL = 46, padR = 8, padT = 14, padB = 30;
  const plotW = w - padL - padR, plotH = h - padT - padB;
  const max = Math.max(...months.map((m) => Math.max(m.income, m.spending))) * 1.12;

  ctx.clearRect(0, 0, w, h);
  ctx.strokeStyle = "#e3dac7"; ctx.fillStyle = "#5c6a57";
  ctx.font = "11px sans-serif"; ctx.textAlign = "right";
  for (let i = 0; i <= 4; i++) {
    const y = padT + plotH - (plotH * i) / 4;
    ctx.beginPath(); ctx.moveTo(padL, y); ctx.lineTo(w - padR, y); ctx.stroke();
    const v = (max * i) / 4;
    ctx.fillText(v >= 1000 ? "$" + (v / 1000).toFixed(1) + "k" : "$" + Math.round(v), padL - 6, y + 4);
  }
  const slot = plotW / months.length;
  const barW = Math.min(22, slot * 0.3);
  months.forEach((m, i) => {
    const cx = padL + slot * i + slot / 2;
    const ih = (m.income / max) * plotH, sh = (m.spending / max) * plotH;
    ctx.fillStyle = "#2f6b3a";
    ctx.fillRect(cx - barW - 2, padT + plotH - ih, barW, ih);
    ctx.fillStyle = "#f4b942";
    ctx.fillRect(cx + 2, padT + plotH - sh, barW, sh);
    ctx.fillStyle = "#5c6a57"; ctx.textAlign = "center";
    ctx.fillText(monthLabel(m.month).slice(0, 3), cx, h - 10);
  });
}

function drawDonut() {
  const svg = el("chart-donut");
  const spent = categorySpending(DEMO_MONTH);
  const entries = Object.keys(spent).sort((a, b) => spent[b] - spent[a]);
  const total = entries.reduce((s, c) => s + spent[c], 0);
  const cx = 100, cy = 100, r = 78, inner = 48;
  let angle = -Math.PI / 2;
  let paths = "";
  for (const cat of entries) {
    const frac = total > 0 ? spent[cat] / total : 0;
    const a2 = angle + frac * Math.PI * 2;
    const large = frac > 0.5 ? 1 : 0;
    const x1 = cx + r * Math.cos(angle), y1 = cy + r * Math.sin(angle);
    const x2 = cx + r * Math.cos(a2), y2 = cy + r * Math.sin(a2);
    const xi2 = cx + inner * Math.cos(a2), yi2 = cy + inner * Math.sin(a2);
    const xi1 = cx + inner * Math.cos(angle), yi1 = cy + inner * Math.sin(angle);
    paths += "<path d=\"M" + x1.toFixed(1) + " " + y1.toFixed(1) +
      " A" + r + " " + r + " 0 " + large + " 1 " + x2.toFixed(1) + " " + y2.toFixed(1) +
      " L" + xi2.toFixed(1) + " " + yi2.toFixed(1) +
      " A" + inner + " " + inner + " 0 " + large + " 0 " + xi1.toFixed(1) + " " + yi1.toFixed(1) +
      " Z\" fill=\"" + categoryById(cat).color + "\"/>";
    angle = a2;
  }
  svg.innerHTML = paths +
    "<text x=\"100\" y=\"96\" text-anchor=\"middle\" font-size=\"13\" fill=\"#5c6a57\">Spent</text>" +
    "<text x=\"100\" y=\"118\" text-anchor=\"middle\" font-size=\"19\" font-weight=\"700\" fill=\"#22301f\">" + fmt0(total) + "</text>";
  el("donut-legend").innerHTML = entries.map((cat) =>
    "<li><span><span class=\"dot\" style=\"background:" + categoryById(cat).color + "\"></span>" + esc(categoryById(cat).label) + "</span>" +
    "<span class=\"val\">" + fmt(spent[cat]) + " · " + (total > 0 ? ((spent[cat] / total) * 100).toFixed(0) : "0") + "%</span></li>"
  ).join("");
}

function drawTrend(canvas) {
  if (!canvas) return;
  const months = allMonths();
  const { ctx, w, h } = setupCanvas(canvas);
  const padL = 46, padR = 10, padT = 16, padB = 30;
  const plotW = w - padL - padR, plotH = h - padT - padB;
  const nets = months.map((m) => m.net);
  const max = Math.max(...nets, 0) * 1.15, min = Math.min(...nets, 0) * 1.15;
  const y = (v) => padT + plotH - ((v - min) / (max - min)) * plotH;
  const x = (i) => padL + (plotW * i) / (months.length - 1);

  ctx.clearRect(0, 0, w, h);
  ctx.strokeStyle = "#e3dac7"; ctx.fillStyle = "#5c6a57"; ctx.font = "11px sans-serif";
  for (let i = 0; i <= 4; i++) {
    const v = min + ((max - min) * i) / 4;
    ctx.beginPath(); ctx.moveTo(padL, y(v)); ctx.lineTo(w - padR, y(v)); ctx.stroke();
    ctx.textAlign = "right"; ctx.fillText("$" + Math.round(v), padL - 6, y(v) + 4);
  }
  ctx.strokeStyle = "#c0392b"; ctx.beginPath(); ctx.moveTo(padL, y(0)); ctx.lineTo(w - padR, y(0)); ctx.stroke();

  ctx.beginPath();
  months.forEach((m, i) => { if (i === 0) ctx.moveTo(x(i), y(m.net)); else ctx.lineTo(x(i), y(m.net)); });
  ctx.lineTo(x(months.length - 1), y(0)); ctx.lineTo(x(0), y(0)); ctx.closePath();
  ctx.fillStyle = "rgba(122,91,166,0.16)"; ctx.fill();

  ctx.beginPath();
  months.forEach((m, i) => { if (i === 0) ctx.moveTo(x(i), y(m.net)); else ctx.lineTo(x(i), y(m.net)); });
  ctx.strokeStyle = "#7a5ba6"; ctx.lineWidth = 2.5; ctx.stroke(); ctx.lineWidth = 1;
  ctx.fillStyle = "#7a5ba6";
  months.forEach((m, i) => { ctx.beginPath(); ctx.arc(x(i), y(m.net), 3.5, 0, Math.PI * 2); ctx.fill(); });
  ctx.fillStyle = "#5c6a57"; ctx.textAlign = "center";
  months.forEach((m, i) => { if (i % 2 === 0 || i === months.length - 1) ctx.fillText(monthLabel(m.month).slice(0, 3), x(i), h - 10); });
}

function drawGrowth(canvas, yearly) {
  if (!canvas) return;
  const { ctx, w, h } = setupCanvas(canvas);
  const padL = 54, padR = 10, padT = 14, padB = 28;
  const plotW = w - padL - padR, plotH = h - padT - padB;
  const max = Math.max(...yearly.map((p) => p.balance)) * 1.1;
  const x = (i) => padL + (plotW * i) / (yearly.length - 1);
  const y = (v) => padT + plotH - (v / max) * plotH;

  ctx.clearRect(0, 0, w, h);
  ctx.strokeStyle = "#e3dac7"; ctx.fillStyle = "#5c6a57"; ctx.font = "11px sans-serif";
  for (let i = 0; i <= 4; i++) {
    const v = (max * i) / 4;
    ctx.beginPath(); ctx.moveTo(padL, y(v)); ctx.lineTo(w - padR, y(v)); ctx.stroke();
    ctx.textAlign = "right"; ctx.fillText("$" + Math.round(v).toLocaleString("en-US"), padL - 6, y(v) + 4);
  }
  ctx.beginPath();
  yearly.forEach((p, i) => { if (i === 0) ctx.moveTo(x(i), y(p.balance)); else ctx.lineTo(x(i), y(p.balance)); });
  ctx.lineTo(x(yearly.length - 1), y(0)); ctx.lineTo(x(0), y(0)); ctx.closePath();
  ctx.fillStyle = "rgba(47,107,58,0.18)"; ctx.fill();
  ctx.beginPath();
  yearly.forEach((p, i) => { if (i === 0) ctx.moveTo(x(i), y(p.balance)); else ctx.lineTo(x(i), y(p.balance)); });
  ctx.strokeStyle = "#2f6b3a"; ctx.lineWidth = 2.5; ctx.stroke(); ctx.lineWidth = 1;
  ctx.fillStyle = "#5c6a57"; ctx.textAlign = "center";
  yearly.forEach((p, i) => { if (i % Math.ceil(yearly.length / 6) === 0 || i === yearly.length - 1) ctx.fillText("Yr " + p.year, x(i), h - 9); });
}

/* ---------- Calculators ---------- */

function loanPayment(principal, annualRatePct, months) {
  const r = annualRatePct / 100 / 12;
  if (r === 0) return principal / months;
  const f = Math.pow(1 + r, months);
  return (principal * r * f) / (f - 1);
}

function runLoanCalculator() {
  const p = Number(el("l-principal").value), rate = Number(el("l-rate").value), n = Number(el("l-months").value);
  if (!(p > 0 && n > 0 && rate >= 0)) return;
  const monthly = loanPayment(p, rate, n);
  el("l-monthly").textContent = fmt(monthly);
  el("l-interest").textContent = fmt(monthly * n - p);
  el("l-total").textContent = fmt(monthly * n);
}

function essentialSpending() {
  const spent = categorySpending(DEMO_MONTH);
  let sum = 0;
  for (const cat of Object.keys(spent)) {
    if (categoryById(cat).bucket === "needs") sum += spent[cat];
  }
  return sum;
}

function runFundPlanner() {
  const months = Number(el("e-months").value);
  const monthly = Number(el("e-monthly").value);
  const have = Number(el("e-have").value) || 0;
  el("e-months-out").textContent = months + (months === 1 ? " month" : " months");
  const essentials = essentialSpending();
  const target = essentials * months;
  el("e-essentials").textContent = fmt(essentials);
  el("e-target").textContent = fmt(target);
  el("e-eta").textContent = have >= target
    ? "Already covered"
    : monthly > 0 ? Math.ceil((target - have) / monthly) + " months" : "—";
}

function runGrowthProjector() {
  const start = Number(el("s-start").value) || 0;
  const monthly = Number(el("s-monthly").value) || 0;
  const rate = (Number(el("s-rate").value) || 0) / 100 / 12;
  const years = Math.max(1, Math.min(40, Number(el("s-years").value) || 1));
  let balance = start;
  const yearly = [{ year: 0, balance }];
  for (let m = 1; m <= years * 12; m++) {
    balance = balance * (1 + rate) + monthly;
    if (m % 12 === 0) yearly.push({ year: m / 12, balance });
  }
  const putIn = start + monthly * years * 12;
  el("s-final").textContent = fmt(balance);
  el("s-putin").textContent = fmt(putIn);
  el("s-earned").textContent = fmt(balance - putIn);
  drawGrowth(el("chart-growth"), yearly);
}

/* ---------- Routing, forms, wiring ---------- */

const ROUTES = {
  dashboard: ["Dashboard", "Your household money at a glance — November 2026."],
  transactions: ["Transactions", "Every dollar in and out. Search, filter, add or delete entries."],
  plan: ["Budget Plan", "Monthly limits per category, plus the 50 / 30 / 20 check."],
  bills: ["Bills & Subscriptions", "Recurring payments, due days and what is still to pay."],
  goals: ["Savings Goals", "Targets you are saving toward, with finish-date estimates."],
  reports: ["Reports", "Twelve months of trends, category totals and plain-language insights."],
  tools: ["Calculators", "Loan payments, emergency funds and savings growth — with your real numbers."]
};

function currentRoute() {
  const hash = location.hash.replace("#", "");
  return ROUTES[hash] ? hash : "dashboard";
}

function showRoute() {
  const route = currentRoute();
  document.querySelectorAll(".view").forEach((v) => v.classList.remove("is-active"));
  el("view-" + route).classList.add("is-active");
  document.querySelectorAll(".nav-link").forEach((a) =>
    a.classList.toggle("is-active", a.getAttribute("data-route") === route));
  el("page-title").textContent = ROUTES[route][0];
  el("page-sub").textContent = ROUTES[route][1];
  if (route === "dashboard") { drawMonthBars(el("chart-months"), chartRange); drawDonut(); }
  if (route === "reports") drawTrend(el("chart-trend"));
  if (route === "tools") { runLoanCalculator(); runFundPlanner(); runGrowthProjector(); }
  window.scrollTo(0, 0);
}

function fillCategorySelect(select, includeAll) {
  const spendCats = CATEGORIES.filter((c) => c.id !== "income");
  select.innerHTML =
    (includeAll ? "<option value=\"all\">All categories</option>" : "") +
    spendCats.map((c) => "<option value=\"" + c.id + "\">" + c.label + "</option>").join("") +
    (includeAll ? "<option value=\"income\">Income</option>" : "");
}

function syncCategoryForType(typeSelect, catSelect) {
  if (typeSelect.value === "income") {
    catSelect.innerHTML = "<option value=\"income\">Income</option>";
    catSelect.value = "income";
  } else {
    fillCategorySelect(catSelect, false);
  }
}

function renderAll() {
  renderDashboard();
  renderTransactions();
  renderPlan();
  renderBills();
  renderGoals();
  renderReports();
}

function wireForms() {
  el("tx-filters").addEventListener("input", renderTransactions);
  el("tx-filters").addEventListener("change", renderTransactions);
  el("tx-filters").addEventListener("submit", (e) => e.preventDefault());

  el("f-type").addEventListener("change", () => syncCategoryForType(el("f-type"), el("f-category")));
  el("q-type").addEventListener("change", () => syncCategoryForType(el("q-type"), el("q-category")));

  el("tx-form").addEventListener("submit", (e) => {
    e.preventDefault();
    addTransaction({
      type: el("f-type").value, desc: el("f-desc").value.trim(),
      cat: el("f-category").value, amount: el("f-amount").value, date: el("f-date").value
    });
    el("tx-form-msg").textContent = "Added. Totals updated everywhere.";
    el("f-desc").value = ""; el("f-amount").value = "";
  });

  const dialog = el("quick-add");
  el("quick-add-open").addEventListener("click", () => {
    el("q-date").value = DEMO_TODAY;
    if (typeof dialog.showModal === "function") dialog.showModal();
  });
  el("quick-cancel").addEventListener("click", () => dialog.close());
  el("quick-form").addEventListener("submit", (e) => {
    e.preventDefault();
    addTransaction({
      type: el("q-type").value, desc: el("q-desc").value.trim(),
      cat: el("q-category").value, amount: el("q-amount").value, date: el("q-date").value
    });
    dialog.close();
    el("q-desc").value = ""; el("q-amount").value = "";
  });

  document.addEventListener("click", (e) => {
    const delTx = e.target.closest("[data-delete-tx]");
    if (delTx) {
      state.transactions = state.transactions.filter((t) => t.id !== delTx.getAttribute("data-delete-tx"));
      saveState(); renderAll(); return;
    }
    const pay = e.target.closest("[data-pay-bill]");
    if (pay) {
      const bill = state.bills.find((b) => b.id === pay.getAttribute("data-pay-bill"));
      if (bill) { bill.paid = true; saveState(); renderAll(); }
      return;
    }
    const unpay = e.target.closest("[data-unpay-bill]");
    if (unpay) {
      const bill = state.bills.find((b) => b.id === unpay.getAttribute("data-unpay-bill"));
      if (bill) { bill.paid = false; saveState(); renderAll(); }
      return;
    }
    const delBill = e.target.closest("[data-delete-bill]");
    if (delBill) {
      state.bills = state.bills.filter((b) => b.id !== delBill.getAttribute("data-delete-bill"));
      saveState(); renderAll(); return;
    }
    const seg = e.target.closest("[data-range]");
    if (seg) {
      chartRange = Number(seg.getAttribute("data-range"));
      document.querySelectorAll("[data-range]").forEach((b) => b.classList.toggle("is-active", b === seg));
      drawMonthBars(el("chart-months"), chartRange);
    }
  });

  el("plan-list").addEventListener("change", (e) => {
    const input = e.target.closest("[data-budget]");
    if (!input) return;
    const value = Math.max(0, Number(input.value) || 0);
    state.budgets[input.getAttribute("data-budget")] = value;
    saveState(); renderAll();
  });

  el("bill-form").addEventListener("submit", (e) => {
    e.preventDefault();
    state.bills.push({
      id: "b-" + Date.now(), name: el("b-name").value.trim(), cat: el("b-category").value,
      amount: Math.round(Number(el("b-amount").value) * 100) / 100,
      day: Math.min(28, Math.max(1, Number(el("b-day").value) || 1)), paid: false
    });
    saveState(); renderAll();
    el("bill-form-msg").textContent = "Bill added to the list.";
    el("b-name").value = ""; el("b-amount").value = ""; el("b-day").value = "";
  });

  el("goal-form").addEventListener("submit", (e) => {
    e.preventDefault();
    state.goals.push({
      id: "g-" + Date.now(), name: el("g-name").value.trim(),
      target: Number(el("g-target").value), saved: Number(el("g-saved").value) || 0,
      monthly: Number(el("g-monthly").value) || 0
    });
    saveState(); renderAll();
    el("goal-form-msg").textContent = "Goal added. Good luck!";
    el("g-name").value = ""; el("g-target").value = ""; el("g-saved").value = ""; el("g-monthly").value = "";
  });

  el("goal-grid").addEventListener("submit", (e) => {
    const form = e.target.closest("[data-goal-add]");
    if (!form) return;
    e.preventDefault();
    const goal = state.goals.find((g) => g.id === form.getAttribute("data-goal-add"));
    const amount = Number(form.querySelector("input").value);
    if (goal && amount > 0) {
      goal.saved = Math.round((goal.saved + amount) * 100) / 100;
      saveState(); renderAll();
    }
  });

  el("loan-form").addEventListener("submit", (e) => { e.preventDefault(); runLoanCalculator(); });
  el("loan-form").addEventListener("input", runLoanCalculator);
  el("fund-form").addEventListener("submit", (e) => { e.preventDefault(); runFundPlanner(); });
  el("fund-form").addEventListener("input", runFundPlanner);
  el("grow-form").addEventListener("submit", (e) => { e.preventDefault(); runGrowthProjector(); });
  el("grow-form").addEventListener("input", runGrowthProjector);

  el("reset-data").addEventListener("click", () => {
    state = seedState();
    saveState(); renderAll(); showRoute();
  });

  window.addEventListener("resize", () => {
    const route = currentRoute();
    if (route === "dashboard") drawMonthBars(el("chart-months"), chartRange);
    if (route === "reports") drawTrend(el("chart-trend"));
    if (route === "tools") runGrowthProjector();
  });
}

function init() {
  fillCategorySelect(el("tx-category"), true);
  fillCategorySelect(el("f-category"), false);
  fillCategorySelect(el("q-category"), false);
  fillCategorySelect(el("b-category"), false);
  el("f-date").value = DEMO_TODAY;
  el("q-date").value = DEMO_TODAY;
  wireForms();
  renderAll();
  showRoute();
  window.addEventListener("hashchange", showRoute);
}

document.addEventListener("DOMContentLoaded", init);
