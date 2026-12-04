import { createBrowserRouter, redirect } from 'react-router'
import ImportPage from '../pages/ImportPage.jsx'
import JournalPage from '../pages/JournalPage.jsx'
import LandingPage from '../pages/LandingPage.jsx'
import ExplorePage from '../pages/ExplorePage.jsx'
import Login from '../auth/Login.jsx'
import Signup from '../auth/Signup.jsx'
import { supabase } from '../lib/supabase.js'

async function requireSession(unauthenticatedPath = '/login') {
  const { data } = await supabase.auth.getSession()
  if (!data.session) throw redirect(unauthenticatedPath)
  return null
}
const router = createBrowserRouter([
  { path: '/', element: <LandingPage /> },
  { path: '/login', element: <Login /> },
  { path: '/signup', element: <Signup /> },
  { path: '/journal', loader: requireSession, element: <JournalPage /> },
  { path: '/explore', loader: requireSession, element: <ExplorePage /> },
  { path: '/import', loader: () => requireSession('/login?next=%2Fimport'), element: <ImportPage /> },
  { path: '*', loader: async () => { throw redirect('/login') } },
])
export default router
