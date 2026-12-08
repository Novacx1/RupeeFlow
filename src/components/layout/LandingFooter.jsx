import { Link } from 'react-router'

export default function LandingFooter() {
  return (
    <footer className="footer">
      <a className="wordmark" href="#home">rupeeflow<span>.</span></a>
      <span>A calmer way to keep track.</span>
      <span>
        <Link to="/privacy">Privacy</Link> · <Link to="/terms">Terms</Link>
      </span>
      <a href="#home">BACK TO TOP ↑</a>
    </footer>
  )
}
