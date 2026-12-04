import './Journal.css'
import PageHeader from '../components/layout/PageHeader.jsx'
import MoneyTrail from './sections/MoneyTrail.jsx'
import MonthlyOverview from './sections/MonthlyOverview.jsx'
import { useState } from 'react'

export default function Journal() {
  const [displayMonth, setDisplayMonth] = useState(() => new Date(2026, 10, 1))
  return (
    <div className="journal-page min-h-screen bg-paper text-ink antialiased">
      <PageHeader />
      <main className="journal-workspace">
        <MonthlyOverview displayMonth={displayMonth} onMonthChange={setDisplayMonth} />
        <MoneyTrail displayMonth={displayMonth} />
      </main>
    </div>
  )
}
