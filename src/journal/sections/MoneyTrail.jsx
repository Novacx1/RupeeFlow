import { useEffect, useMemo, useState } from 'react'
import { supabase } from '../../lib/supabase.js'

function getTransactionDirection(transaction) {
  const savedDirection = String(transaction.direction || transaction.type || '').toLowerCase()
  if (['income', 'received', 'credit', 'in'].includes(savedDirection)) return 'income'
  if (['expense', 'paid', 'debit', 'out'].includes(savedDirection)) return 'expense'

  const firstWord = transaction.description?.trim().split(/\s+/)[0]?.toLowerCase()
  if (firstWord === 'received') return 'income'
  if (firstWord === 'paid') return 'expense'
  return Number(String(transaction.amount ?? 0).replace(/[₹,\s]/g, '')) < 0 ? 'expense' : 'income'
}

function parseTransactionDate(value) {
  const text = String(value || '').trim()
  const iso = text.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/)
  if (iso) return new Date(Number(iso[1]), Number(iso[2]) - 1, Number(iso[3]))
  const parsed = new Date(text)
  return Number.isNaN(parsed.getTime()) ? null : parsed
}

function formatDateLabel(date) {
  const parsed = new Date(`${date}T12:00:00`)
  return Number.isNaN(parsed.getTime())
    ? date
    : new Intl.DateTimeFormat('en-IN', { weekday: 'short', day: '2-digit', month: 'short', year: 'numeric' }).format(parsed)
}

function getLocalDateValue() {
  const now = new Date()
  return new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10)
}

function amountValue(transaction) {
  return Math.abs(Number(String(transaction.amount ?? 0).replace(/[₹,\s]/g, '')) || 0)
}

function formatTransactionAmount(transaction) {
  const sign = getTransactionDirection(transaction) === 'income' ? '+' : '−'
  return `${sign}₹${amountValue(transaction).toLocaleString('en-IN')}`
}

export default function MoneyTrail({ displayMonth, categories = [] }) {
  const categoryNames = useMemo(() => categories.map((category) => category.name).filter(Boolean), [categories])
  const [transactions, setTransactions] = useState([])
  const [transactionFilter, setTransactionFilter] = useState('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [amount, setAmount] = useState('')
  const [description, setDescription] = useState('')
  const [category, setCategory] = useState(categoryNames[0] || 'Other')
  const [date, setDate] = useState(getLocalDateValue)
  const [formMessage, setFormMessage] = useState('')

  useEffect(() => {
    let active = true
    async function refreshTransactions() {
      const { data: { user }, error: authError } = await supabase.auth.getUser()
      if (authError || !user) {
        if (authError) setFormMessage(authError.message)
        if (active) setTransactions([])
        return
      }

      const { data, error } = await supabase
        .from('transactions')
        .select('*')
        .eq('user_id', user.id)
        .order('date', { ascending: false })
      if (error) {
        if (active) setFormMessage(error.message || 'Could not load transactions.')
        return
      }
      if (active) setTransactions(data ?? [])
    }

    refreshTransactions()
    window.addEventListener('transactions-updated', refreshTransactions)
    return () => {
      active = false
      window.removeEventListener('transactions-updated', refreshTransactions)
    }
  }, [])

  useEffect(() => {
    if (categoryNames.length && !categoryNames.includes(category)) setCategory(categoryNames[0])
  }, [categoryNames, category])

  const visibleTransactions = transactions.filter((transaction) => {
    const parsedDate = parseTransactionDate(transaction.date)
    const matchesMonth = parsedDate
      && parsedDate.getMonth() === displayMonth.getMonth()
      && parsedDate.getFullYear() === displayMonth.getFullYear()
    const matchesFilter = transactionFilter === 'all'
      || getTransactionDirection(transaction) === transactionFilter
    const matchesSearch = transaction.description?.toLowerCase().includes(searchQuery.trim().toLowerCase())
    return matchesMonth && matchesFilter && matchesSearch
  })

  const transactionsByDate = visibleTransactions.reduce((group, item) => {
    const transactionDate = item.date || 'Undated'
    if (!group[transactionDate]) group[transactionDate] = []
    group[transactionDate].push(item)
    return group
  }, {})

  async function handleAddTransaction(event) {
    event.preventDefault()
    const parsedAmount = Number(String(amount).replace(/[₹,\s]/g, ''))
    if (!Number.isFinite(parsedAmount) || parsedAmount === 0 || !description.trim() || !date) {
      setFormMessage('Enter a signed amount, description, and date.')
      return
    }

    const direction = parsedAmount < 0 ? 'expense' : 'income'
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      setFormMessage(authError?.message || 'Sign in before adding a transaction.')
      return
    }

    const transaction = {
      user_id: user.id,
      date,
      description: description.trim(),
      amount: Math.abs(parsedAmount),
      direction,
      category: direction === 'income' ? 'Income' : category === 'Income' ? (categoryNames[0] || 'Other') : category,
    }
    const { data, error } = await supabase
      .from('transactions')
      .insert(transaction)
      .select('*')
      .single()
    if (error) {
      setFormMessage(error.message || 'Could not add this transaction.')
      return
    }

    setTransactions((current) => [data, ...current])
    window.dispatchEvent(new Event('transactions-updated'))
    setAmount('')
    setDescription('')
    setCategory(categoryNames[0] || 'Other')
    setFormMessage('')
  }

  async function handleDeleteTransaction(transaction) {
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      setFormMessage(authError?.message || 'Sign in before deleting a transaction.')
      return
    }

    const { error } = await supabase
      .from('transactions')
      .delete()
      .eq('id', transaction.id)
      .eq('user_id', user.id)
    if (error) {
      setFormMessage(error.message || 'Could not delete this transaction.')
      return
    }

    setTransactions((current) => current.filter((item) => item.id !== transaction.id))
    window.dispatchEvent(new Event('transactions-updated'))
  }

  return (
    <section className="journal-activity" aria-label="Transaction journal">
      <form className="entry-form" aria-label="Add a transaction" onSubmit={handleAddTransaction}>
        <label className="amount-field">
          <span>₹</span>
          <input
            aria-label="Signed amount. Negative is an expense, positive is income"
            placeholder="Amount (+/−)"
            inputMode="decimal"
            value={amount}
            onChange={(event) => setAmount(event.target.value)}
            required
          />
        </label>
        <input
          className="description-field"
          aria-label="What was it for?"
          placeholder="What was it for?"
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          required
        />
        <label className="category-field">
          <span className="sr-only">Category</span>
          <select value={category} onChange={(event) => setCategory(event.target.value)}>
            {categories.map((item) => <option key={item.id} value={item.name}>{item.name}</option>)}
            <option value="Income">Income</option>
          </select>
        </label>
        <label className="date-field">
          <span className="sr-only">Transaction date</span>
          <input aria-label="Transaction date" type="date" value={date} onChange={(event) => setDate(event.target.value)} required />
        </label>
        <button className="add-entry" type="submit">Add</button>
      </form>
      {formMessage && <p className="entry-form-message" role="alert">{formMessage}</p>}

      <div className="activity-controls">
        <label className="search-field"><span aria-hidden="true">⌕</span><input aria-label="Search entries" placeholder={`Search ${transactions.length} entries`} value={searchQuery} onChange={(event) => setSearchQuery(event.target.value)} /></label>
        <div className="category-filters" aria-label="Filter transactions by category">
          <button className={`filter-chip${transactionFilter === 'all' ? ' selected' : ''}`} onClick={() => setTransactionFilter('all')} type="button" aria-pressed={transactionFilter === 'all'}>All</button>
          <button className={`filter-chip${transactionFilter === 'expense' ? ' selected' : ''}`} onClick={() => setTransactionFilter('expense')} type="button" aria-pressed={transactionFilter === 'expense'}>Expense</button>
          <button className={`filter-chip${transactionFilter === 'income' ? ' selected' : ''}`} onClick={() => setTransactionFilter('income')} type="button" aria-pressed={transactionFilter === 'income'}>Income</button>
        </div>
      </div>
      <div className="transaction-list">
        {!visibleTransactions.length && <p className="journal-empty-month">No transactions for {displayMonth.toLocaleString('en-US', { month: 'long', year: 'numeric' })}.</p>}
        {Object.entries(transactionsByDate).map(([transactionDate, items]) => {
          const dayNet = items.reduce(
            (sum, item) => sum + (getTransactionDirection(item) === 'income' ? amountValue(item) : -amountValue(item)),
            0,
          )
          return (
            <section className="transaction-day" key={transactionDate}>
              <div className="day-heading">
                <span>{formatDateLabel(transactionDate)}</span>
                <span>{formatTransactionAmount({ amount: dayNet, direction: dayNet < 0 ? 'expense' : 'income' })}</span>
              </div>
              {items.map((item) => (
                <article className="journal-row" key={item.id || `${item.date}-${item.description}`}>
                  <span className={`transaction-dot ${String(item.category || '').toLowerCase()}-dot`} />
                  <h3>{item.description}</h3>
                  <span className="row-category">{item.category}</span>
                  <strong className={getTransactionDirection(item) === 'income' ? 'income-amount' : 'expense-amount'}>{formatTransactionAmount(item)}</strong>
                  <button
                    className="delete-transaction"
                    type="button"
                    onClick={() => handleDeleteTransaction(item)}
                    aria-label={`Delete ${item.description || 'transaction'}`}
                    title="Delete transaction"
                  >×</button>
                </article>
              ))}
            </section>
          )
        })}
      </div>
    </section>
  )
}
