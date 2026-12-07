import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router'
import {
  Bar,
  BarChart,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import PageHeader from '../components/layout/PageHeader.jsx'
import { supabase } from '../lib/supabase.js'
import useUserCategories from '../hooks/useUserCategories.js'
import { readAppearancePreferences } from '../utils/appearancePreferences.js'
import './Explore.css'

const MONTH_WINDOW = 4
const INITIAL_MONTH_WINDOW = 2026 * 12 + 7
const CATEGORY_ORDER = ['Food & dining', 'Home & bills', 'Everyday', 'Travel', 'Other']
const CATEGORY_COLORS = {
  'Food & dining': '#609a7b',
  'Home & bills': '#d0a177',
  Everyday: '#929b89',
  Travel: '#73766c',
  Other: '#454841',
}
const MONEY = (amount) => `₹${Math.round(amount).toLocaleString('en-IN')}`

function parseTransactionDate(value) {
  const text = String(value || '').trim()
  const iso = text.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/)
  if (iso) return new Date(Number(iso[1]), Number(iso[2]) - 1, Number(iso[3]))

  const dayFirst = text.match(/^(\d{1,2})[\s/-]+([A-Za-z]{3,})(?:[\s,/-]+(\d{4}))?$/)
  const monthFirst = text.match(/^([A-Za-z]{3,})[\s/-]+(\d{1,2})(?:,?[\s/-]+(\d{4}))?$/)
  if (dayFirst) return new Date(`${dayFirst[2]} ${dayFirst[1]}, ${dayFirst[3] || 2026}`)
  if (monthFirst) return new Date(`${monthFirst[1]} ${monthFirst[2]}, ${monthFirst[3] || 2026}`)

  const parsed = new Date(text)
  return Number.isNaN(parsed.getTime()) ? null : parsed
}

function transactionDirection(transaction) {
  const value = String(transaction.direction || transaction.type || '').toLowerCase()
  if (['expense', 'paid', 'debit', 'out'].includes(value)) return 'expense'
  if (['income', 'received', 'credit', 'in'].includes(value)) return 'income'
  const firstWord = transaction.description?.trim().split(/\s+/)[0]?.toLowerCase()
  if (firstWord === 'paid') return 'expense'
  if (firstWord === 'received') return 'income'
  return Number(String(transaction.amount ?? 0).replace(/[₹,\s]/g, '')) < 0 ? 'expense' : 'income'
}

function transactionAmount(transaction) {
  return Math.abs(Number(String(transaction.amount ?? 0).replace(/[₹,\s]/g, '')) || 0)
}

function transactionCategory(transaction, categoryNames) {
  const value = String(transaction.category || '').trim().toLowerCase()
  const exact = categoryNames.find((name) => name.toLowerCase() === value)
  if (exact) return exact
  const aliases = [
    [['food', 'dining'], ['food', 'dining']],
    [['home', 'bill', 'rent'], ['home', 'bill']],
    [['travel', 'transit'], ['travel', 'transit']],
    [['everyday', 'shopping', 'health'], ['everyday', 'shopping', 'health']],
  ]
  for (const [tokens, matches] of aliases) {
    if (!tokens.some((token) => value.includes(token))) continue
    const match = categoryNames.find((name) => matches.some((token) => name.toLowerCase().includes(token)))
    if (match) return match
  }
  return categoryNames.find((name) => name.toLowerCase() === 'other') || categoryNames.at(-1) || 'Other'
}

function merchantName(description) {
  return String(description || 'Unlabelled transaction')
    .replace(/^(paid|received)(\s+(to|from))?\s+/i, '')
    .trim() || 'Unlabelled transaction'
}

function ChartTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null
  const datum = payload[0].payload || {}
  const name = datum.name || payload[0].name || label
  const amount = datum.amount ?? payload[0].value ?? 0
  return (
    <div className="explore-tooltip">
      <span>{name}</span>
      <strong>{MONEY(amount)}</strong>
    </div>
  )
}

export default function Explore() {
  const savedCategories = useUserCategories()
  const categoryNames = useMemo(
    () => savedCategories.length ? savedCategories.map((category) => category.name).filter(Boolean) : CATEGORY_ORDER,
    [savedCategories],
  )
  const [transactions, setTransactions] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [windowStart, setWindowStart] = useState(INITIAL_MONTH_WINDOW)
  const [selectedMonthKey, setSelectedMonthKey] = useState(INITIAL_MONTH_WINDOW + MONTH_WINDOW - 1)
  const [selectedCategory, setSelectedCategory] = useState('')
  const [insightIndex, setInsightIndex] = useState(0)
  const [comparisonMode] = useState(() => readAppearancePreferences().exploreComparison)
  const monthWindow = Array.from({ length: MONTH_WINDOW }, (_, index) => {
    const key = windowStart + index
    const year = Math.floor(key / 12)
    const month = key % 12
    return { key, year, month, label: new Date(year, month).toLocaleString('en-US', { month: 'short' }) }
  })
  const selectedYear = Math.floor(selectedMonthKey / 12)
  const selectedMonth = selectedMonthKey % 12

  useEffect(() => {
    let active = true
    const refreshTransactions = async () => {
      try {
        const {
          data: { user },
          error: authError,
        } = await supabase.auth.getUser()

        if (authError || !user) {
          if (authError) console.error('Could not get the signed-in user:', authError.message)
          if (active) setTransactions([])
          return
        }

        const { data, error } = await supabase
          .from('transactions')
          .select('*')
          .eq('user_id', user.id)
          .order('date', { ascending: false })

        if (error) {
          console.error('Could not fetch Explore transactions:', error.message)
          return
        }

        if (active) setTransactions(data ?? [])
      } finally {
        if (active) setIsLoading(false)
      }
    }

    refreshTransactions()
    window.addEventListener('transactions-updated', refreshTransactions)
    return () => {
      active = false
      window.removeEventListener('transactions-updated', refreshTransactions)
    }
  }, [])

  const monthTransactions = useMemo(() => transactions.filter((item) => {
    const date = parseTransactionDate(item.date)
    return date && date.getFullYear() === selectedYear && date.getMonth() === selectedMonth
      && transactionDirection(item) === 'expense'
  }), [transactions, selectedYear, selectedMonth])

  const overview = useMemo(() => {
    const categories = Object.fromEntries(categoryNames.map((name) => [name, 0]))
    let total = 0
    const weekdays = Array.from({ length: 7 }, (_, index) => ({
      day: ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'][index],
      amount: 0,
    }))
    const weeks = Array.from({ length: 5 }, (_, index) => ({ week: `Week ${index + 1}`, amount: 0, values: {} }))
    const merchants = new Map()
    monthTransactions.forEach((transaction) => {
      const date = parseTransactionDate(transaction.date)
      const amount = transactionAmount(transaction)
      const category = transactionCategory(transaction, categoryNames)
      total += amount
      categories[category] += amount
      if (date) {
        weekdays[(date.getDay() + 6) % 7].amount += amount
        const week = weeks[Math.min(4, Math.floor((date.getDate() - 1) / 7))]
        week.values[category] = (week.values[category] || 0) + amount
      }
      const merchant = merchantName(transaction.description)
      const merchantKey = `${category}::${merchant}`
      const previousMerchant = merchants.get(merchantKey)
      merchants.set(merchantKey, { name: merchant, category, amount: (previousMerchant?.amount || 0) + amount })
    })

    const categoryPalette = ['#609a7b', '#d0a177', '#929b89', '#73766c', '#454841', '#42618f']
    const rankedCategories = categoryNames
      .map((name, index) => ({ name, amount: categories[name], color: CATEGORY_COLORS[name] || categoryPalette[index % categoryPalette.length] }))
      .sort((first, second) => second.amount - first.amount)
    const mainCategories = rankedCategories.slice(0, 4)
    const restAmount = rankedCategories.slice(4).reduce((sum, category) => sum + category.amount, 0)
    const pieData = [
      ...rankedCategories.filter((category) => category.amount > 0),
    ]
    const biggestDay = weekdays.reduce((best, day) => day.amount > best.amount ? day : best, weekdays[0])
    const largestCategory = rankedCategories[0]
    const previousMonth = transactions.filter((item) => {
      const date = parseTransactionDate(item.date)
      const previousIndex = (selectedMonthKey - 1) % 12
      const previousYear = Math.floor((selectedMonthKey - 1) / 12)
      return date && date.getFullYear() === previousYear && date.getMonth() === previousIndex
        && transactionDirection(item) === 'expense'
        && transactionCategory(item, categoryNames) === selectedCategory
    }).reduce((sum, item) => sum + transactionAmount(item), 0)
    const previousMonthTotal = transactions.filter((item) => {
      const date = parseTransactionDate(item.date)
      const previousIndex = (selectedMonthKey - 1 + 12) % 12
      const previousYear = Math.floor((selectedMonthKey - 1) / 12)
      return date && date.getFullYear() === previousYear && date.getMonth() === previousIndex
        && transactionDirection(item) === 'expense'
    }).reduce((sum, item) => sum + transactionAmount(item), 0)
    const selectedCategoryTotal = categories[selectedCategory] || 0
    const categoryChange = previousMonth > 0
      ? ((selectedCategoryTotal - previousMonth) / previousMonth) * 100
      : null
    const fourMonthTotals = monthWindow.map((month) => {
      const rows = transactions.filter((item) => {
        const date = parseTransactionDate(item.date)
        return date && date.getFullYear() === month.year && date.getMonth() === month.month
          && transactionDirection(item) === 'expense'
      })
      const values = Object.fromEntries(categoryNames.map((name) => [name, 0]))
      rows.forEach((item) => { values[transactionCategory(item, categoryNames)] += transactionAmount(item) })
      return { key: month.key, month: month.label, ...values, total: Object.values(values).reduce((sum, value) => sum + value, 0) }
    })
    const fourMonthAverage = fourMonthTotals.reduce((sum, item) => sum + item.total, 0) / fourMonthTotals.length
    const comparisonBaseline = comparisonMode === 'Last month' ? previousMonthTotal : fourMonthAverage
    const comparison = comparisonBaseline > 0 ? ((total - comparisonBaseline) / comparisonBaseline) * 100 : null

    return {
      total,
      count: monthTransactions.length,
      categories: mainCategories,
      pieData,
      restAmount,
      weekdays,
      biggestDay,
      weeks: weeks
        .slice(0, Math.max(4, Math.ceil(new Date(selectedYear, selectedMonth + 1, 0).getDate() / 7)))
        .map((week) => ({ ...week, amount: week.values[selectedCategory || mainCategories[0]?.name] || 0 })),
      merchants: [...merchants.values()].sort((a, b) => b.amount - a.amount),
      largestCategory,
      categoryChange,
      fourMonthTotals,
      fourMonthAverage,
      previousMonthTotal,
      comparison,
      selectedCategoryTotal,
    }
  }, [monthTransactions, transactions, selectedCategory, selectedMonth, selectedMonthKey, selectedYear, monthWindow, categoryNames, comparisonMode])

  const activeCategory = selectedCategory || overview.categories[0]?.name || 'Food & dining'
  const activeCategoryTotal = overview.selectedCategoryTotal || overview.categories.find((item) => item.name === activeCategory)?.amount || 0
  const categoryShare = overview.total ? Math.round((activeCategoryTotal / overview.total) * 100) : 0
  const focusedTransactions = monthTransactions.filter((item) => transactionCategory(item, categoryNames) === activeCategory)
  const dailyMean = overview.total ? overview.total / new Date(selectedYear, selectedMonth + 1, 0).getDate() : 0
  const transactionMean = overview.count ? overview.total / overview.count : 0
  const activeMonth = monthWindow.find((month) => month.key === selectedMonthKey)?.label || ''
  const comparisonLabel = comparisonMode === 'Last month'
    ? new Date(selectedYear, selectedMonth - 1).toLocaleString('en-US', { month: 'short' })
    : 'your 4-month average'
  const insights = [
    overview.biggestDay.amount
      ? { label: 'A weekly note', title: `Saturday led this week`, detail: `${MONEY(overview.biggestDay.amount)} spent on your busiest day.` }
      : { label: 'A weekly note', title: 'Your week is ready to take shape', detail: 'Add transactions to reveal your weekly rhythm.' },
    overview.total
      ? { label: 'Category note', title: `${overview.largestCategory.name} leads this month`, detail: `${MONEY(overview.largestCategory.amount)} across ${overview.count} transactions.` }
      : { label: 'Category note', title: 'Your spending fingerprint is waiting', detail: 'Import a statement or add an entry to see your categories.' },
    overview.comparison == null
      ? { label: 'Monthly note', title: 'A month-to-month view is coming', detail: 'Add data across months to see how your habits shift.' }
      : { label: 'Monthly note', title: overview.comparison < 0 ? 'A lighter month so far' : 'A fuller month so far', detail: `${Math.abs(Math.round(overview.comparison))}% ${overview.comparison < 0 ? 'below' : 'above'} ${comparisonMode === 'Last month' ? comparisonLabel : 'your four-month average'}.` },
  ]

  useEffect(() => {
    const intervalId = window.setInterval(() => {
      setInsightIndex((current) => (current + 1) % insights.length)
    }, 6000)
    return () => window.clearInterval(intervalId)
  }, [insights.length])

  function changeMonth(monthKey) {
    setSelectedMonthKey(monthKey)
    setSelectedCategory('')
  }

  function shiftMonthWindow(direction) {
    const nextStart = windowStart + direction * MONTH_WINDOW
    setWindowStart(nextStart)
    setSelectedMonthKey(nextStart + MONTH_WINDOW - 1)
    setSelectedCategory('')
  }

  return (
    <div className="explore-page">
      <PageHeader dark />
      <main className="explore-main">
        <div className="explore-title-row">
          <h1>Explore</h1>
          <div className="explore-months" aria-label="Choose a month">
            <button className="month-window-arrow" type="button" aria-label="Previous four months" onClick={() => shiftMonthWindow(-1)}>‹</button>
            {monthWindow.map((month) => (
              <button
                key={month.key}
                className={selectedMonthKey === month.key ? 'selected' : ''}
                onClick={() => changeMonth(month.key)}
                type="button"
                aria-pressed={selectedMonthKey === month.key}
              >{month.label}</button>
            ))}
            <button className="month-window-arrow" type="button" aria-label="Next four months" onClick={() => shiftMonthWindow(1)}>›</button>
          </div>
        </div>

        {isLoading ? (
          <section className="explore-card explore-empty-card" aria-label="Loading spending">
            <p className="explore-eyebrow">YOUR SPENDING FINGERPRINT</p>
            <h2>Loading your spending…</h2>
          </section>
        ) : overview.total === 0 ? (
          <section className="explore-card explore-empty-card" aria-label="No spending recorded">
            <p className="explore-eyebrow">YOUR SPENDING FINGERPRINT</p>
            <h2>No spending recorded for {new Date(selectedYear, selectedMonth).toLocaleString('en-US', { month: 'long', year: 'numeric' })}</h2>
            <p className="explore-empty-copy">
              Import a bank or UPI statement to view your spending breakdown, weekly rhythm, and insights.
            </p>
            <Link className="explore-import-button" to="/import">
              Import statement <span aria-hidden="true">→</span>
            </Link>
          </section>
        ) : (
          <>
            <section className="explore-card fingerprint-card">
              <div className="fingerprint-heading">
                <div>
                  <p className="explore-eyebrow">YOUR SPENDING FINGERPRINT</p>
                  <h2>{new Date(selectedYear, selectedMonth).toLocaleString('en-US', { month: 'long' })}, at a glance</h2>
                </div>
                <span className="transaction-count">BASED ON {overview.count} TRANSACTIONS</span>
              </div>
              <div className="fingerprint-content">
                <div className="fingerprint-donut">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={overview.pieData} dataKey="amount" nameKey="name" innerRadius="65%" outerRadius="88%" paddingAngle={1} stroke="none">
                        {overview.pieData.map((category) => <Cell key={category.name} fill={category.color} />)}
                      </Pie>
                      <Tooltip content={<ChartTooltip />} />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="donut-center"><span>THIS MONTH</span><strong>{MONEY(overview.total)}</strong></div>
                </div>
                <div className="fingerprint-categories">
                  {overview.categories.map((category) => (
                    <button
                      className={`fingerprint-category${activeCategory === category.name ? ' active' : ''}`}
                      key={category.name}
                      onClick={() => setSelectedCategory(category.name)}
                      type="button"
                    >
                      <span className="category-row-heading"><i style={{ background: category.color }} />{category.name}<b>{MONEY(category.amount)}</b><em>{overview.total ? `${Math.round(category.amount / overview.total * 100)}%` : '0%'}</em></span>
                      <span className="category-track"><i style={{ width: `${overview.total ? category.amount / overview.total * 100 : 0}%`, background: category.color }} /></span>
                      {activeCategory === category.name && <small>{category.name === overview.largestCategory?.name ? 'Your usual biggest category, by a little.' : 'A closer look at this category.'}</small>}
                    </button>
                  ))}
                </div>
              </div>
              <div className="fingerprint-footer">
                <span>THE REST&nbsp; <b>{MONEY(overview.restAmount)}</b> across other categories</span>
                <span>Compared with {comparisonLabel}&nbsp; <b className="comparison-value">{overview.comparison == null ? '—' : `${overview.comparison > 0 ? '↑' : '↓'} ${Math.abs(Math.round(overview.comparison))}%`}</b></span>
              </div>
            </section>

            <div className="explore-grid">
              <section className="explore-card category-detail-card">
                <p className="explore-eyebrow">CLOSER LOOK</p>
                <h2>{activeCategory}</h2>
                <div className="category-detail-total">{MONEY(activeCategoryTotal)}</div>
                <p className="category-detail-copy">
                  {overview.total
                    ? `${categoryShare}% of what you spent in ${activeMonth}.${overview.categoryChange == null ? ' No previous-month data to compare.' : ` ${Math.abs(Math.round(overview.categoryChange))}% ${overview.categoryChange > 0 ? 'more' : 'less'} than the previous month.`}`
                    : `Your ${activeMonth} category details will appear here after transactions are added.`}
                </p>
                <div className="weekly-category-chart">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={overview.weeks} margin={{ top: 4, right: 0, bottom: 0, left: 0 }}>
                      <XAxis dataKey="week" tickFormatter={(_, index) => `Week ${index + 1}`} tickLine={false} axisLine={false} />
                      <YAxis hide />
                      <Tooltip content={<ChartTooltip />} cursor={{ fill: '#282a26' }} />
                      <Bar dataKey="amount" name={activeCategory} fill={overview.categories.find((item) => item.name === activeCategory)?.color || '#609a7b'} radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
                <div className="merchant-list">
                  {overview.merchants.filter((merchant) => merchant.category === activeCategory).slice(0, 5).map((merchant) => (
                    <div key={merchant.name}><span>{merchant.name}</span><strong>{MONEY(merchant.amount)}</strong></div>
                  ))}
                  {!focusedTransactions.length && <p className="explore-empty-note">No transactions in this category yet.</p>}
                </div>
              </section>

              <section className="explore-card rhythm-card">
                <p className="explore-eyebrow">WEEKLY RHYTHM</p>
                <h2>{overview.biggestDay.amount ? `You spend most on ${['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][(overview.weekdays.findIndex((day) => day.day === overview.biggestDay.day) + 1) % 7]}` : 'Your week, in view'}</h2>
                <div className="rhythm-chart">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={overview.weekdays} margin={{ top: 18, right: 2, bottom: 0, left: 2 }}>
                      <XAxis dataKey="day" tickLine={false} axisLine={false} />
                      <YAxis hide />
                      <Tooltip content={<ChartTooltip />} cursor={{ fill: '#282a26' }} />
                      <Bar dataKey="amount" name="Spending" radius={[4, 4, 0, 0]}>
                        {overview.weekdays.map((day) => <Cell key={day.day} fill={day.day === overview.biggestDay.day && day.amount > 0 ? (overview.categories[0]?.color || '#609a7b') : '#707368'} />)}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
                <article className="rotating-insight" key={insightIndex} aria-live="polite">
                  <span>{insights[insightIndex].label}</span>
                  <h3>{insights[insightIndex].title}</h3>
                  <p>{insights[insightIndex].detail}</p>
                </article>
              </section>

              <section className="explore-card four-month-card">
                <p className="explore-eyebrow">FOUR MONTHS</p>
                <h2>Tap a month to explore it</h2>
                <div className="four-month-chart">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={overview.fourMonthTotals} margin={{ top: 14, right: 0, bottom: 0, left: 0 }}>
                      <XAxis dataKey="month" tickLine={false} axisLine={false} />
                      <YAxis hide />
                      <Tooltip content={<ChartTooltip />} cursor={{ fill: '#282a26' }} />
                      {categoryNames.map((category, index) => (
                        <Bar key={category} dataKey={category} stackId="total" fill={CATEGORY_COLORS[category] || ['#609a7b', '#d0a177', '#929b89', '#73766c', '#454841'][index % 5]} />
                      ))}
                    </BarChart>
                  </ResponsiveContainer>
                </div>
                <div className="month-selectors">
                  {overview.fourMonthTotals.map((month) => (
                    <button className={month.month === activeMonth ? 'active' : ''} key={month.month} onClick={() => changeMonth(month.key)} type="button">
                      <b>{MONEY(month.total)}</b>
                      <span>{month.month}</span>
                    </button>
                  ))}
                </div>
              </section>

              <section className="explore-card quick-facts-card">
                <p className="explore-eyebrow">QUICK FACTS</p>
                <h2>{overview.comparison == null ? 'A clearer view starts here' : overview.comparison <= 0 ? 'A lighter month than usual' : 'A fuller month than usual'}</h2>
                <dl>
                  <div><dt>Per transaction</dt><dd>{MONEY(transactionMean)}</dd></div>
                  <div><dt>Per day</dt><dd>{MONEY(dailyMean)}</dd></div>
                  <div><dt>Biggest category</dt><dd>{overview.total ? overview.largestCategory.name : '—'}</dd></div>
                  <div><dt>Vs {comparisonMode === 'Last month' ? comparisonLabel : 'your 4-month average'}</dt><dd>{overview.comparison == null ? '—' : `${overview.comparison > 0 ? '↑' : '↓'} ${Math.abs(Math.round(overview.comparison))}%`}</dd></div>
                </dl>
              </section>
            </div>
          </>
        )}
      </main>
    </div>
  )
}
