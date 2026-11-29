import { createBrowserRouter } from 'react-router'
import ImportPage from '../pages/ImportPage.jsx'
import JournalPage from '../pages/JournalPage.jsx'
import LandingPage from '../pages/LandingPage.jsx'
const router = createBrowserRouter([
  { path: '/', element: <LandingPage /> },
  { path: '/journal', element: <JournalPage /> },
  { path: '/import', element: <ImportPage /> },
])
export default router
