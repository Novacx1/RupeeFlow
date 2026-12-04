import { Link, NavLink } from 'react-router'

export default function PageHeader({ dark = false }) {
  return (
    <header className={`app-header sticky top-0 z-20 border-b backdrop-blur${dark ? ' app-header-dark' : ' border-line bg-paper/95'}`}>
      <div className="app-header-inner mx-auto flex h-18 max-w-7xl items-center justify-between px-6 lg:px-12">
        <Link className="wordmark text-xl font-semibold tracking-tight" to="/" aria-label="RupeeFlow home">rupeeflow<span>.</span></Link>
        <nav className="flex items-center gap-8 text-sm" aria-label="Main navigation">
          <NavLink className={({ isActive }) => `nav-link${isActive ? ' nav-link-active' : ''}`} to="/journal">Journal</NavLink>
          <NavLink className={({ isActive }) => `nav-link${isActive ? ' nav-link-active' : ''}`} to="/explore">Explore</NavLink>
          <NavLink className={({ isActive }) => `nav-link${isActive ? ' nav-link-active' : ''}`} to="/import">Import</NavLink>
        </nav>
        <a className="profile-link flex items-center gap-3 text-sm" href="#account"><span className="profile-avatar grid size-9 place-items-center rounded-full">A</span><span className="hidden sm:inline">Ananya</span><span aria-hidden="true">⌄</span></a>
      </div>
    </header>
  )
}
