import { Link } from 'react-router'
import RupeeFlowLogo from '../components/brand/RupeeFlowLogo.jsx'
import './legal.css'

export default function TermsOfServicePage() {
  return (
    <div className="legal-shell">
      <header className="legal-topbar">
        <Link className="legal-wordmark" to="/" aria-label="RupeeFlow home">
          <RupeeFlowLogo size={26} />
          rupeeflow<span>.</span>
        </Link>
        <Link className="legal-back" to="/">← Back to home</Link>
      </header>

      <main className="legal-main">
        <p className="legal-eyebrow">Legal</p>
        <h1 className="legal-title">Terms of Service</h1>
        <p className="legal-updated">Last updated: December 8, 2026</p>

        <section className="legal-section">
          <h2>1. Acceptance of Terms</h2>
          <p>
            By accessing or using RupeeFlow at{' '}
            <a href="https://rupeeflow-zeta.vercel.app/">rupeeflow-zeta.vercel.app</a>, you agree
            to these Terms of Service and our <Link to="/privacy">Privacy Policy</Link>. If you do
            not agree, please do not use the service.
          </p>
        </section>

        <section className="legal-section">
          <h2>2. Use of the Service</h2>
          <p>
            RupeeFlow is a personal finance journal and expense-tracking tool. You are responsible
            for maintaining the confidentiality of your account credentials and for all activity
            under your account.
          </p>
        </section>

        <section className="legal-section">
          <h2>3. Your Content &amp; Accuracy</h2>
          <p>
            You retain full ownership of all transactions, categories, and notes you enter or
            import. RupeeFlow helps organize your records, but you are responsible for verifying
            the accuracy of imported statements and financial figures.
          </p>
        </section>

        <section className="legal-section">
          <h2>4. Not Financial Advice</h2>
          <p>
            RupeeFlow is provided solely as a personal tracking and organizational tool. Nothing in
            the application constitutes financial, tax, legal, or investment advice.
          </p>
        </section>

        <section className="legal-section">
          <h2>5. Acceptable Use</h2>
          <ul>
            <li>Do not attempt to disrupt, reverse-engineer, or gain unauthorized access to the service.</li>
            <li>Do not use automated scraping or abusive traffic against RupeeFlow endpoints.</li>
          </ul>
        </section>

        <section className="legal-section">
          <h2>6. Availability &amp; Liability</h2>
          <p>
            RupeeFlow is provided on an &ldquo;as is&rdquo; and &ldquo;as available&rdquo; basis.
            While we strive for reliable uptime and data integrity, we are not liable for any
            indirect, incidental, or consequential damages arising from your use of the service.
          </p>
        </section>

        <section className="legal-section">
          <h2>7. Changes to Terms</h2>
          <p>
            We may update these terms from time to time. Continued use of RupeeFlow after updates
            take effect constitutes acceptance of the revised terms.
          </p>
        </section>
      </main>

      <footer className="legal-footer">
        <span>rupeeflow. — A calmer way to keep track.</span>
        <div className="legal-footer-links">
          <Link to="/privacy">Privacy Policy</Link>
          <Link to="/terms">Terms of Service</Link>
          <Link to="/login">Sign in</Link>
        </div>
      </footer>
    </div>
  )
}
