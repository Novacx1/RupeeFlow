import './Journal.css'
import PageHeader from '../components/layout/PageHeader.jsx'
import MoneyTrail from './sections/MoneyTrail.jsx'
import MonthlyOverview from './sections/MonthlyOverview.jsx'

export default function Journal() {
  return (
    <div className="journal-page min-h-screen bg-paper text-ink antialiased">
      <PageHeader />
      <main className="journal-workspace">
        <MonthlyOverview />
        <MoneyTrail />
      </main>
    </div>
  )
}
