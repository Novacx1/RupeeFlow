import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import './prototype.css'
import './appearance.css'
import { initializeAppearancePreferences } from './utils/appearancePreferences.js'
import App from './App.jsx'

initializeAppearancePreferences()

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
