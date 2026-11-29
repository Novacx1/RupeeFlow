import { Link, useLocation } from 'react-router'
export default function PageFooter() {
  const { pathname } = useLocation()
  const nextPath = pathname.startsWith('/journal') ? '/import' : '/journal'
  const nextLabel = pathname.startsWith('/journal') ? 'Manage imports →' : 'Back to Journal →'
  return (
    <footer className="border-t border-line px-6 py-6 lg:px-12">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 text-xs text-muted">
        <Link className="wordmark text-base font-semibold" to="/">rupeeflow<span>.</span></Link>
        <span>Clarity for the everyday.</span>
        <Link className="footer-link" to={nextPath}>{nextLabel}</Link>
      </div>
    </footer>
  )
}
