import { Link } from 'react-router'

function Arrow() {
  return <span aria-hidden="true">→</span>
}

export default function LandingHeader() {
  return (
    <header className="topbar">
      <a className="wordmark" href="#home" aria-label="RupeeFlow home">rupeeflow<span>.</span></a>
      <nav className="main-nav" aria-label="Main navigation">
        <a href="#journal">Journal</a><a href="#explore">Explore</a><a href="#import">Import</a>
      </nav>
      <Link className="top-link" to="/journal">Let's get started <Arrow /></Link>
    </header>
  )
}
