import { useEffect, useMemo, useRef, useState } from 'react'
import {
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
  ZAxis,
} from 'recharts'
import WeeklyNotePreview from './WeeklyNotePreview.jsx'
import { supabase } from '../../lib/supabase.js'
const formatRupees = (amount) => `₹${Math.round(amount).toLocaleString('en-IN')}`

function getDirection(transaction) {
  const direction = String(transaction.direction || transaction.type || '').toLowerCase()
  if (['income', 'received', 'credit', 'in'].includes(direction)) return 'income'
  if (['expense', 'paid', 'debit', 'out'].includes(direction)) return 'expense'

  const firstWord = transaction.description?.trim().split(/\s+/)[0]?.toLowerCase()
  if (firstWord === 'received') return 'income'
  if (firstWord === 'paid') return 'expense'
  return Number(String(transaction.amount ?? 0).replace(/[₹,\s]/g, '')) < 0
    ? 'expense'
    : 'income'
}

function readTransactions() {
  try {
    const saved = JSON.parse(localStorage.getItem('transactions') || '[]')
    if (Array.isArray(saved)) return saved
    return Object.values(saved || {}).flatMap((items) => Array.isArray(items) ? items : [])
  } catch {
    return []
  }
}

function getDayOfMonth(value) {
  return parseTransactionDate(value)?.getDate() ?? null
}

function parseTransactionDate(value) {
  const text = String(value || '').trim()
  const iso = text.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/)
  if (iso) return new Date(Number(iso[1]), Number(iso[2]) - 1, Number(iso[3]))
  const parsed = new Date(text)
  return Number.isNaN(parsed.getTime()) ? null : parsed
}

function HeatCell({ cx, cy, payload }) {
  if (cx == null || cy == null) return null
  const { amount, color } = payload
  const size = 30
  const stroke = amount === 0
    ? (payload.isDark ? '#3a4038' : '#d8d7ce')
    : 'none'
  return (
    <rect
      x={cx - size / 2}
      y={cy - size / 2}
      width={size}
      height={size}
      rx={5}
      fill={color}
      stroke={stroke}
      strokeDasharray={amount === 0 ? '2 2' : undefined}
      className={payload.isToday ? 'overview-heat-cell-today' : undefined}
    />
  )
}

function HeatTooltip({ active, payload, displayMonth }) {
  if (!active || !payload?.length) return null
  const { day, amount } = payload[0].payload
  return (
    <div className="heatmap-tooltip">
      <span>{day ? `${day} ${displayMonth.toLocaleString('en-US', { month: 'short' })}` : 'No activity'}</span>
      <strong>{formatRupees(amount)}</strong>
    </div>
  )
}

export default function MonthlyOverview({
  displayMonth,
  onMonthChange,
  monthlyBudget = 0,
  categories = [],
  budgetAlertsEnabled = true,
  budgetAlertThreshold = 80,
  weeklyNoteEnabled = true,
}) {
  const [transactions, setTransactions] = useState([])
  useEffect(() => {
    let active = true;
  
    async function fetchTransactions() {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();
  
      if (authError || !user) {
        console.error(authError?.message || "No signed-in user");
        return;
      }
      const { data, error } = await supabase
        .from("transactions")
        .select("*")
        .eq("user_id", user.id);
      if (error) {
        console.error("Could not fetch transactions:", error.message);
        return;
      }
      if (active) setTransactions(data ?? []);
    }
    fetchTransactions();
    return () => {
      active = false;
    };
  }, []);
  const [budgetAlert, setBudgetAlert] = useState('')
  const alertTimeout = useRef(null)
  const dismissTimeout = useRef(null)
  const alertedBudgetPeriods = useRef(new Set())
  useEffect(() => {
    let active = true;
    async function refreshTransactions() {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();
      if (authError || !user) {
        console.error(authError?.message || "No signed-in user");
        return;
      }
      const { data, error } = await supabase
        .from("transactions")
        .select("*")
        .eq("user_id", user.id)
        .order("date", { ascending: false });
      if (error) {
        console.error("Could not fetch transactions:", error.message);
        return;
      }
      if (active) setTransactions(data ?? []);
    }
    refreshTransactions();
    window.addEventListener("transactions-updated", refreshTransactions);
    return () => {
      active = false;
      window.removeEventListener("transactions-updated", refreshTransactions);
    };
  }, []);
  const summary = useMemo(() => {
    const monthTransactions = transactions.filter((item) => {
      const date = parseTransactionDate(item.date)
      return date && date.getMonth() === displayMonth.getMonth() && date.getFullYear() === displayMonth.getFullYear()
    })
    const expenses = monthTransactions.filter((item) => getDirection(item) === 'expense')
    const income = monthTransactions.filter((item) => getDirection(item) === 'income')
    const amountOf = (item) => Math.abs(Number(String(item.amount ?? 0).replace(/[₹,\s]/g, '')) || 0)
    const expenseTotal = expenses.reduce((total, item) => total + amountOf(item), 0)
    const incomeTotal = income.reduce((total, item) => total + amountOf(item), 0)
    const prevMonthDate = new Date(displayMonth.getFullYear(), displayMonth.getMonth() - 1, 1)
    const prevMonthName = prevMonthDate.toLocaleString('en-US', { month: 'short' })
    const prevMonthExpenseTotal = transactions.reduce((total, item) => {
      if (getDirection(item) !== 'expense') return total
      const date = parseTransactionDate(item.date)
      if (!date || date.getMonth() !== prevMonthDate.getMonth() || date.getFullYear() !== prevMonthDate.getFullYear()) {
        return total
      }
      return total + amountOf(item)
    }, 0)
    const vsPrevPercent = prevMonthExpenseTotal > 0
      ? Math.round(((expenseTotal - prevMonthExpenseTotal) / prevMonthExpenseTotal) * 100)
      : null
    const periodDays = new Date(displayMonth.getFullYear(), displayMonth.getMonth() + 1, 0).getDate()
    const daily = Array.from({ length: periodDays }, (_, index) => ({
      day: index + 1,
      amount: 0,
      column: index % 8,
      row: Math.floor(index / 8),
      isToday: index + 1 === new Date().getDate() && displayMonth.getMonth() === new Date().getMonth() && displayMonth.getFullYear() === new Date().getFullYear(),
    }))

    monthTransactions.forEach((item) => {
      if (getDirection(item) !== 'expense') return
      const day = getDayOfMonth(item.date)
      if (day >= 1 && day <= daily.length) {
        daily[day - 1].amount += amountOf(item)
      }
    })

    const hasTransactions = monthTransactions.length > 0
    const categoryNames = categories.length ? categories.map((category) => category.name).filter(Boolean) : ['Food', 'Home', 'Travel', 'Other']
    const categoryTotals = new Map(categoryNames.map((name) => [name, 0]))
    expenses.forEach((item) => {
      const storedName = String(item.category || '').trim().toLowerCase()
      const aliases = [
        { tokens: ['food', 'dining'], matches: ['food', 'dining'] },
        { tokens: ['home', 'bill', 'rent'], matches: ['home', 'bill', 'rent'] },
        { tokens: ['travel', 'transit'], matches: ['travel', 'transit'] },
        { tokens: ['everyday', 'shopping', 'health'], matches: ['everyday', 'shopping', 'health'] },
      ]
      const alias = aliases.find(({ tokens }) => tokens.some((token) => storedName.includes(token)))
      const name = categoryNames.find((category) => category.toLowerCase() === storedName)
        || (alias && categoryNames.find((category) => alias.matches.some((token) => category.toLowerCase().includes(token))))
        || categoryNames.find((category) => category.toLowerCase() === 'other')
        || categoryNames[0]
      if (!name) return
      categoryTotals.set(name, (categoryTotals.get(name) || 0) + amountOf(item))
    })
    const categoryColors = ['#315f46', '#b88b61', '#929b89', '#73766c', '#aaa99d', '#42618f']
    const categorySummary = categoryNames.map((name, index) => ({ name, color: categoryColors[index % categoryColors.length], amount: categoryTotals.get(name) || 0 }))
    const biggestDay = daily.reduce((best, item) => item.amount > best.amount ? item : best, daily[0])
    const topCategory = [...categorySummary].sort((a, b) => b.amount - a.amount)[0] || { name: '—', amount: 0 }
    const daysWithSpend = daily.filter((item) => item.amount > 0).length
    return {
      hasTransactions,
      incomeTotal,
      expenseTotal,
      prevMonthName,
      prevMonthExpenseTotal,
      vsPrevPercent,
      saved: incomeTotal - expenseTotal,
      budget: monthlyBudget,
      periodDays,
      dailyAverage: expenseTotal / periodDays,
      categories: categorySummary,
      daily,
      biggestDay,
      topCategory,
      noSpendDays: periodDays - daysWithSpend,
      averageEntry: expenses.length ? expenseTotal / expenses.length : 0,
      transactionCount: expenses.length,
    }
  }, [transactions, displayMonth, monthlyBudget, categories])

  const maxDailySpend = Math.max(...summary.daily.map((item) => item.amount), 1)
  const budgetLeft = Math.max(0, summary.budget - summary.expenseTotal)
  const rawBudgetUsed = summary.budget > 0
    ? (summary.expenseTotal / summary.budget) * 100
    : 0
  const budgetUsed = Math.min(100, rawBudgetUsed)

  useEffect(() => {
    window.clearTimeout(alertTimeout.current)
    window.clearTimeout(dismissTimeout.current)

    const budgetThresholdReached = budgetAlertsEnabled
      && summary.budget > 0
      && rawBudgetUsed >= budgetAlertThreshold
    if (!budgetThresholdReached) {
      setBudgetAlert('')
      return undefined
    }

    const periodKey = `budget-${displayMonth.getFullYear()}-${displayMonth.getMonth()}-${budgetAlertThreshold}`
    if (alertedBudgetPeriods.current.has(periodKey)) return undefined

    const message = summary.expenseTotal > summary.budget
      ? `You’ve exceeded this month’s ${formatRupees(summary.budget)} budget (${formatRupees(summary.expenseTotal)} spent).`
      : `You’ve used ${Math.round(rawBudgetUsed)}% of this month’s budget.`

    alertTimeout.current = window.setTimeout(() => {
      alertedBudgetPeriods.current.add(periodKey)
      setBudgetAlert(message)
      dismissTimeout.current = window.setTimeout(() => setBudgetAlert(''), 5000)
    }, 650)

    return () => {
      window.clearTimeout(alertTimeout.current)
      window.clearTimeout(dismissTimeout.current)
    }
  }, [budgetAlertsEnabled, budgetAlertThreshold, displayMonth, rawBudgetUsed, summary.budget, summary.expenseTotal])

  useEffect(() => () => {
    window.clearTimeout(alertTimeout.current)
    window.clearTimeout(dismissTimeout.current)
  }, [])
  const isDarkTheme = document.documentElement.dataset.theme === 'dark'
  const heatmapData = summary.daily.map((item) => ({
    ...item,
    isDark: isDarkTheme,
    color: item.amount === 0
      ? 'transparent'
      : (isDarkTheme
          ? ['#263128', '#304235', '#3d5642', '#4f7057', '#679477', '#86b497'][
              Math.min(5, Math.ceil((item.amount / maxDailySpend) * 6) - 1)
            ]
          : ['#eeede7', '#d8d7ce', '#b5b3a8', '#a5a397', '#65645e', '#191a1d'][
              Math.min(5, Math.ceil((item.amount / maxDailySpend) * 6) - 1)
            ]),
  }))

  function moveMonth(offset) {
    onMonthChange((current) => new Date(current.getFullYear(), current.getMonth() + offset, 1))
  }

  return (
    <aside className="journal-sidebar">
      <div className="journal-sidebar-heading">
        <h1>Journal</h1>
        <div className="month-navigation"><button type="button" aria-label="Previous month" onClick={() => moveMonth(-1)}>‹</button><span>{displayMonth.toLocaleString('en-US', { month: 'short', year: 'numeric' })}</span><button type="button" aria-label="Next month" onClick={() => moveMonth(1)}>›</button></div>
      </div>

      <div className="daily-average-note-layout">
        <div className="daily-average-copy">
          <div className="eyebrow">DAILY AVERAGE</div>
          <div className="sidebar-average">{formatRupees(summary.dailyAverage)}</div>
          <p className="sidebar-total">
            {formatRupees(summary.expenseTotal)} over {summary.periodDays} days{' '}
            <span>
              · {summary.vsPrevPercent == null
                ? `— vs ${summary.prevMonthName}`
                : `${summary.vsPrevPercent > 0 ? '+' : summary.vsPrevPercent < 0 ? '−' : ''}${Math.abs(summary.vsPrevPercent)}% vs ${summary.prevMonthName}`}
            </span>
          </p>
        </div>
        <WeeklyNotePreview enabled={weeklyNoteEnabled} />
      </div>

      <div className="overview-totals" aria-label="Monthly totals">
        <div><span>Income</span><strong>{formatRupees(summary.incomeTotal)}</strong></div>
        <div><span>Saved</span><strong>{formatRupees(summary.saved)}</strong></div>
        <div><span>Budget left</span><strong>{formatRupees(budgetLeft)}</strong></div>
      </div>
      <div className="overview-budget" aria-label={`${Math.round(budgetUsed)} percent of budget used`}>
        <div><span style={{ width: `${budgetUsed}%` }} /></div>
        <p><span>{Math.round(budgetUsed)}% used</span><span>{formatRupees(summary.budget)} budget</span></p>
      </div>
      {budgetAlert && <div className="journal-budget-alert" role="status" aria-live="polite">{budgetAlert}</div>}

      <section className="spend-by-day" aria-labelledby="spend-by-day-heading">
        <h2 id="spend-by-day-heading">Spend by day</h2>
        <div className="heatmap-chart" role="img" aria-label={`Daily expense heatmap for ${displayMonth.toLocaleString('en-US', { month: 'long' })}`}>
          <ResponsiveContainer width="100%" height={150}>
            <ScatterChart margin={{ top: 3, right: 2, bottom: 3, left: 2 }}>
              <XAxis type="number" dataKey="column" domain={[-0.5, 7.5]} hide />
              <YAxis type="number" dataKey="row" domain={[-0.5, 3.5]} reversed hide />
              <ZAxis type="number" dataKey="amount" range={[1, 1]} />
              <Tooltip content={<HeatTooltip displayMonth={displayMonth} />} cursor={false} />
              <Scatter data={heatmapData} shape={<HeatCell />} isAnimationActive={false} />
            </ScatterChart>
          </ResponsiveContainer>
        </div>
      </section>

      <div className="category-summary">
        <div className="category-total-bar" aria-label="Spending totals by category">
          {summary.categories.map((category) => (
            <i
              key={category.name}
              style={{ backgroundColor: category.color, flex: category.amount || 0.01 }}
            />
          ))}
        </div>
        <div className="category-legend">
          {summary.categories.map((category) => (
            <div key={category.name}>
              <span className="category-key" style={{ backgroundColor: category.color }} />
              {category.name}<b>{formatRupees(category.amount)}</b>
            </div>
          ))}
        </div>
      </div>

      <dl className="overview-insights">
        <div><dt>Biggest day</dt><dd>{displayMonth.toLocaleString('en-US', { month: 'short' })} {summary.biggestDay.day} · {formatRupees(summary.biggestDay.amount)}</dd></div>
        <div><dt>Top category</dt><dd>{summary.topCategory.name} · {summary.expenseTotal ? Math.round((summary.topCategory.amount / summary.expenseTotal) * 100) : 0}%</dd></div>
        <div><dt>No-spend days</dt><dd>{summary.noSpendDays} of {summary.periodDays}</dd></div>
        <div><dt>Average per entry</dt><dd>{formatRupees(summary.averageEntry)}</dd></div>
      </dl>
    </aside>
  )
}
