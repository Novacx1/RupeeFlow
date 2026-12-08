import { Link } from 'react-router'
import RupeeFlowLogo from '../components/brand/RupeeFlowLogo.jsx'
import './legal.css'

export default function PrivacyPolicyPage() {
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
        <h1 className="legal-title">Privacy Policy</h1>
        <p className="legal-updated">Last updated: December 8, 2026</p>

        <section className="legal-section">
          <h2>1. Overview</h2>
          <p>
            RupeeFlow (&ldquo;we&rdquo;, &ldquo;our&rdquo;, or &ldquo;us&rdquo;) helps you record and
            understand your personal finances. We respect your privacy and collect only what is
            necessary to operate your account and sync your journal across devices.
          </p>
        </section>

        <section className="legal-section">
          <h2>2. Information We Collect</h2>
          <ul>
            <li>
              <strong>Account information:</strong> When you sign up with email or sign in with
              Google, we receive your name, email address, and authentication identifier via
              Supabase Auth.
            </li>
            <li>
              <strong>Financial entries &amp; preferences:</strong> Transactions, categories, notes,
              budgets, and app preferences you create or import into RupeeFlow.
            </li>
            <li>
              <strong>Statement imports:</strong> CSV and PDF statements you choose to upload are
              parsed in your browser so you can review entries before saving them to your account.
            </li>
            <li>
              <strong>Basic usage analytics:</strong> Privacy-friendly page view metrics via Vercel
              Analytics to understand site reliability and performance.
            </li>
          </ul>
        </section>

        <section className="legal-section">
          <h2>3. How We Use Your Information</h2>
          <p>
            We use your information strictly to authenticate your session, store and display your
            personal money journal, remember your display preferences, and keep the service secure.
            We do not sell, rent, or share your financial data with third-party advertisers.
          </p>
        </section>

        <section className="legal-section">
          <h2>4. Google OAuth Data</h2>
          <p>
            If you choose to sign in with Google, RupeeFlow only requests basic profile information
            (name, email address, and profile picture) to create and identify your account. We do
            not access your Gmail, Drive, Contacts, or other Google services.
          </p>
        </section>

        <section className="legal-section">
          <h2>5. Data Control, Export &amp; Deletion</h2>
          <p>
            Your entries remain yours. You can export your transactions as CSV or delete your
            records from your account settings at any time. If you wish to permanently delete your
            account, you can do so from your profile or by contacting us.
          </p>
        </section>

        <section className="legal-section">
          <h2>6. Contact</h2>
          <p>
            If you have questions about this Privacy Policy, please reach out through{' '}
            <a href="https://rupeeflow-zeta.vercel.app/">rupeeflow-zeta.vercel.app</a>.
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
