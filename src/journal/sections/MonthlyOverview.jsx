import { useEffect, useMemo, useState } from 'react'
import {
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
  ZAxis,
} from 'recharts'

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
  return (
    <rect
      x={cx - size / 2}
      y={cy - size / 2}
      width={size}
      height={size}
      rx={5}
      fill={color}
      stroke={amount === 0 ? '#d8d7ce' : 'none'}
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

export default function MonthlyOverview({ displayMonth, onMonthChange }) {
  const [transactions, setTransactions] = useState(readTransactions)
  useEffect(() => {
    const refreshTransactions = () => setTransactions(readTransactions())
    window.addEventListener('transactions-updated', refreshTransactions)
    window.addEventListener('storage', refreshTransactions)
    return () => {
      window.removeEventListener('transactions-updated', refreshTransactions)
      window.removeEventListener('storage', refreshTransactions)
    }
  }, [])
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
    const categoryTotals = new Map()
    expenses.forEach((item) => {
      const name = ['Home', 'Travel', 'Food', 'Other'].find(
        (category) => category.toLowerCase() === String(item.category || '').toLowerCase(),
      ) || 'Other'
      categoryTotals.set(name, (categoryTotals.get(name) || 0) + amountOf(item))
    })
    const categories = [
      { name: 'Home', color: '#1e1f22' },
      { name: 'Travel', color: '#42618f' },
      { name: 'Food', color: '#c47b2d' },
      { name: 'Other', color: '#aaa99d' },
    ].map((category) => ({ ...category, amount: categoryTotals.get(category.name) || 0 }))
    const biggestDay = daily.reduce((best, item) => item.amount > best.amount ? item : best, daily[0])
    const topCategory = [...categories].sort((a, b) => b.amount - a.amount)[0]
    const daysWithSpend = daily.filter((item) => item.amount > 0).length
    return {
      hasTransactions,
      incomeTotal,
      expenseTotal,
      saved: incomeTotal - expenseTotal,
      budget: 60000,
      periodDays,
      dailyAverage: expenseTotal / periodDays,
      categories,
      daily,
      biggestDay,
      topCategory,
      noSpendDays: periodDays - daysWithSpend,
      averageEntry: expenses.length ? expenseTotal / expenses.length : 0,
      transactionCount: expenses.length,
    }
  }, [transactions, displayMonth])

  const maxDailySpend = Math.max(...summary.daily.map((item) => item.amount), 1)
  const budgetLeft = Math.max(0, summary.budget - summary.expenseTotal)
  const budgetUsed = Math.min(100, (summary.expenseTotal / summary.budget) * 100)
  const heatmapData = summary.daily.map((item) => ({
    ...item,
    color: item.amount === 0
      ? 'transparent'
      : ['#eeede7', '#d8d7ce', '#b5b3a8', '#a5a397', '#65645e', '#191a1d'][
          Math.min(5, Math.ceil((item.amount / maxDailySpend) * 6) - 1)
        ],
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

      <div className="eyebrow">DAILY AVERAGE</div>
      <div className="sidebar-average">{formatRupees(summary.dailyAverage)}</div>
      <p className="sidebar-total">
        {formatRupees(summary.expenseTotal)} over {summary.periodDays} days <span>· −6% vs Oct</span>
      </p>

      <div className="overview-totals" aria-label="Monthly totals">
        <div><span>Income</span><strong>{formatRupees(summary.incomeTotal)}</strong></div>
        <div><span>Saved</span><strong>{formatRupees(summary.saved)}</strong></div>
        <div><span>Budget left</span><strong>{formatRupees(budgetLeft)}</strong></div>
      </div>
      <div className="overview-budget" aria-label={`${Math.round(budgetUsed)} percent of budget used`}>
        <div><span style={{ width: `${budgetUsed}%` }} /></div>
        <p><span>{Math.round(budgetUsed)}% used</span><span>{formatRupees(summary.budget)} budget</span></p>
      </div>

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
