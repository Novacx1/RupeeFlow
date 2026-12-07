import { createBrowserRouter, redirect } from 'react-router'
import ImportPage from '../pages/ImportPage.jsx'
import JournalPage from '../pages/JournalPage.jsx'
import LandingPage from '../pages/LandingPage.jsx'
import ExplorePage from '../pages/ExplorePage.jsx'
import SettingsPage from '../pages/SettingsPage.jsx'
import ProfilePage from '../pages/ProfilePage.jsx'
import Login from '../auth/Login.jsx'
import Signup from '../auth/Signup.jsx'
import ForgotPassword from '../auth/ForgotPassword.jsx'
import ResetPassword from '../auth/ResetPassword.jsx'
import { supabase } from '../lib/supabase.js'

async function requireSession(unauthenticatedPath = '/login') {
  const { data } = await supabase.auth.getSession()
  if (!data.session) throw redirect(unauthenticatedPath)
  return null
}

async function redirectSignedInUser({ request }) {
  const { data, error } = await supabase.auth.getSession()
  if (error || !data.session) return null

  const url = new URL(request.url)
  const next = url.searchParams.get('next')
  const destination = next?.startsWith('/') && !next.startsWith('//') ? next : '/journal'
  throw redirect(destination)
}

const router = createBrowserRouter([
  { path: '/', element: <LandingPage /> },
  { path: '/login', loader: redirectSignedInUser, element: <Login /> },
  { path: '/signup', element: <Signup /> },
  { path: '/forgot-password', element: <ForgotPassword /> },
  { path: '/reset-password', element: <ResetPassword /> },
  { path: '/journal', loader: requireSession, element: <JournalPage /> },
  { path: '/explore', loader: requireSession, element: <ExplorePage /> },
  { path: '/settings', loader: requireSession, element: <SettingsPage /> },
  { path: '/profile', loader: requireSession, element: <ProfilePage /> },
  { path: '/import', loader: () => requireSession('/login?next=%2Fimport'), element: <ImportPage /> },
  { path: '*', loader: async () => { throw redirect('/login') } },
])

export default router

