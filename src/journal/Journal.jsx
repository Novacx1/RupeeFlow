import './Journal.css'
import PageHeader from '../components/layout/PageHeader.jsx'
import MoneyTrail from './sections/MoneyTrail.jsx'
import MonthlyOverview from './sections/MonthlyOverview.jsx'
import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase.js'
import useUserCategories from '../hooks/useUserCategories.js'

export default function Journal() {
  const [displayMonth, setDisplayMonth] = useState(() => new Date(2026, 10, 1))
  const [monthlyBudget, setMonthlyBudget] = useState(0)
  const [alertPreferences, setAlertPreferences] = useState({
    budgetAlertsEnabled: true,
    alertThreshold: 80,
    weeklyNoteEnabled: true,
  })
  const categories = useUserCategories()

  useEffect(() => {
    let isMounted = true
    async function fetchMonthlyBudget() {
      const { data: { session }, error: sessionError } = await supabase.auth.getSession()
      if (sessionError || !session?.user) {
        if (sessionError) console.error('Could not read the signed-in session:', sessionError)
        return
      }
      const { data, error } = await supabase
        .from('Settings')
        .select('user_budget, user_budget_alert_enabled, user_alert_threshold, user_weekly_note_enabled')
        .eq('user_id', session.user.id)
        .maybeSingle()
      if (error) {
        console.error('Could not fetch the monthly budget:', error)
        return
      }
      if (isMounted) {
        setMonthlyBudget(Number(data?.user_budget) || 0)
        setAlertPreferences({
          budgetAlertsEnabled: data?.user_budget_alert_enabled ?? true,
          alertThresholdasdsadasdasdsadasdas: Number(data?.user_alert_threshold ?? 80),
          weeklyNoteEnabled: data?.user_weekly_note_enabled ?? true,
        })
      }
    }
    fetchMonthlyBudget()
    return () => { isMounted = false }
  }, [])

  return (
    <div className="journal-page min-h-screen bg-paper text-ink antialiased">
      <PageHeader />
      <main className="journal-workspace">
        <MonthlyOverview
          displayMonth={displayMonth}
          onMonthChange={setDisplayMonth}
          monthlyBudget={monthlyBudget}
          categories={categories}
          budgetAlertsEnabled={alertPreferences.budgetAlertsEnabled}
          budgetAlertThreshold={alertPreferences.alertThreshold}
          weeklyNoteEnabled={alertPreferences.weeklyNoteEnabled}
        />
        <MoneyTrail displayMonth={displayMonth} categories={categories} />
      </main>
    </div>
  )
}
