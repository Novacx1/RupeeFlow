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
        <p className="legal-updated">Effective &amp; last updated: December 8, 2026</p>

        <section className="legal-section">
          <h2>1. Who We Are</h2>
          <p>
            RupeeFlow (&ldquo;we&rdquo;, &ldquo;our&rdquo;, or &ldquo;us&rdquo;) operates the
            personal finance tracking web application at{' '}
            <a href="https://rupeeflow-zeta.vercel.app/">https://rupeeflow-zeta.vercel.app/</a>.
            This Privacy Policy explains what data we collect, how we use and protect it, and what
            rights you have over your information.
          </p>
        </section>

        <section className="legal-section">
          <h2>2. Information We Collect</h2>
          <ul>
            <li>
              <strong>Account &amp; Profile Information:</strong> When you create an account with
              email or sign in with Google, we collect your email address, display name, profile
              avatar URL (if provided), and a unique authentication user ID.
            </li>
            <li>
              <strong>Financial Journal Data:</strong> Transactions, amounts, dates, merchants,
              categories, notes, budgets, and display/alert preferences that you manually enter or
              choose to save in RupeeFlow.
            </li>
            <li>
              <strong>Uploaded Statements (CSV / PDF):</strong> When you import a bank or card
              statement, the file is parsed locally in your browser so you can review and edit
              entries. Only the transactions you confirm and save are stored in your account.
            </li>
            <li>
              <strong>Technical &amp; Usage Data:</strong> Basic, privacy-friendly page view and
              performance metrics collected via Vercel Analytics, plus standard server/auth logs
              needed to keep the service reliable and secure.
            </li>
          </ul>
        </section>

        <section className="legal-section">
          <h2>3. How We Use Your Information</h2>
          <ul>
            <li>Authenticate your account and maintain your signed-in session.</li>
            <li>Store, sync, and display your personal transactions, categories, and budgets.</li>
            <li>Remember your theme, currency, and notification preferences.</li>
            <li>Monitor uptime, prevent abuse, and fix technical errors.</li>
          </ul>
          <p>
            We do <strong>not</strong> sell, rent, or trade your personal or financial data to
            third parties, and we do <strong>not</strong> use your data for advertising.
          </p>
        </section>

        <section className="legal-section">
          <h2>4. Google OAuth &amp; Limited Use</h2>
          <p>
            If you sign in with Google, RupeeFlow requests only basic sign-in scopes
            (<code>openid</code>, <code>email</code>, and <code>profile</code>) to identify your
            account. We do not request access to Gmail, Google Drive, Contacts, Calendar, or any
            other Google user data. You can revoke RupeeFlow&apos;s access at any time from your{' '}
            <a href="https://myaccount.google.com/permissions" target="_blank" rel="noreferrer">
              Google Account permissions
            </a>.
          </p>
        </section>

        <section className="legal-section">
          <h2>5. Data Storage, Security &amp; Third-Party Processors</h2>
          <p>
            Your account and journal data are stored using <strong>Supabase</strong> (PostgreSQL
            with row-level security so only your authenticated account can access your records) and
            the web application is hosted on <strong>Vercel</strong>. All data in transit is
            encrypted via HTTPS/TLS.
          </p>
        </section>

        <section className="legal-section">
          <h2>6. Data Retention, Export &amp; Deletion</h2>
          <p>
            We retain your data only for as long as your account remains active. You can export
            your transactions as a CSV file or delete individual entries and your account data from
            your in-app Settings and Profile pages at any time. Once deleted, your records are
            removed from our active database.
          </p>
        </section>

        <section className="legal-section">
          <h2>7. Contact</h2>
          <p>
            If you have questions, data deletion requests, or privacy concerns, please contact us
            via <a href="https://rupeeflow-zeta.vercel.app/">https://rupeeflow-zeta.vercel.app/</a>.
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
