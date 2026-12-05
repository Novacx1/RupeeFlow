const STORAGE_KEY = 'rupeeflow.appearance.v1'

export const DEFAULT_APPEARANCE_PREFERENCES = {
  theme: 'Light',
  journalDensity: 'Roomy',
  exploreComparison: 'Last month',
}

export function readAppearancePreferences() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}')
    return {
      theme: ['System', 'Light', 'Dark'].includes(saved.theme) ? saved.theme : DEFAULT_APPEARANCE_PREFERENCES.theme,
      journalDensity: ['Roomy', 'Compact'].includes(saved.journalDensity) ? saved.journalDensity : DEFAULT_APPEARANCE_PREFERENCES.journalDensity,
      exploreComparison: ['Last month', '4-month avg'].includes(saved.exploreComparison) ? saved.exploreComparison : DEFAULT_APPEARANCE_PREFERENCES.exploreComparison,
    }
  } catch {
    return { ...DEFAULT_APPEARANCE_PREFERENCES }
  }
}

export function saveAppearancePreferences(preferences) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(preferences))
    return true
  } catch (error) {
    console.error('Could not save appearance preferences:', error)
    return false
  }
}

export function applyAppearancePreferences(preferences) {
  const systemPrefersDark = window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false
  const resolvedTheme = preferences.theme === 'System'
    ? (systemPrefersDark ? 'dark' : 'light')
    : preferences.theme.toLowerCase()

  document.documentElement.dataset.theme = resolvedTheme
  document.documentElement.dataset.journalDensity = preferences.journalDensity.toLowerCase()
  document.documentElement.dataset.exploreComparison = preferences.exploreComparison === 'Last month'
    ? 'last-month'
    : 'four-month-average'
}

export function initializeAppearancePreferences() {
  applyAppearancePreferences(readAppearancePreferences())

  const media = window.matchMedia?.('(prefers-color-scheme: dark)')
  if (!media) return

  media.addEventListener('change', () => {
    const preferences = readAppearancePreferences()
    if (preferences.theme === 'System') applyAppearancePreferences(preferences)
  })
}
