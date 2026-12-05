import { Link } from 'react-router'
import PageHeader from '../components/layout/PageHeader.jsx'

function ProfileRow({ icon, title, detail, children, danger = false }) {
  return (
    <details className={`profile-account-row${danger ? ' profile-account-row-danger' : ''}`}>
      <summary>
        <span className="profile-row-icon" aria-hidden="true">{icon}</span>
        <span className="profile-row-copy"><strong>{title}</strong><small>{detail}</small></span>
        <span className="profile-row-chevron" aria-hidden="true">›</span>
      </summary>
      {children && <div className="profile-row-content">{children}</div>}
    </details>
  )
}

export default function ProfilePage() {
  return (
    <div className="app-page min-h-screen bg-paper text-ink antialiased">
      <PageHeader />
      <main className="profile-page profile-page-redesign">
        <header className="profile-page-heading">
          <p className="eyebrow">Your account</p>
          <h1>Profile</h1>
          <p>The person behind your money journal.</p>
        </header>

        <section className="profile-account-card" aria-label="Account identity">
          <div className="profile-account-identity">
            <span className="profile-account-avatar" aria-hidden="true">R</span>
            <div className="profile-account-name"><span className="settings-kicker">RupeeFlow member</span><h2>Your profile</h2><p>Account details and security</p></div>
            <button className="profile-edit-button" type="button" aria-label="Edit profile">↗</button>
          </div>
          <div className="profile-account-stats">
            <div><span>Entries</span><strong>—</strong></div>
            <div><span>Months tracked</span><strong>—</strong></div>
            <div><span>Statements</span><strong>—</strong></div>
          </div>
        </section>

        <div className="profile-account-list" aria-label="Profile and security options">
          <ProfileRow icon="↗" title="Connected accounts" detail="Manage the statements and accounts in your journal.">
            <p>Bring bank or UPI statements into one clear money trail.</p><Link to="/import">Go to Import →</Link>
          </ProfileRow>
          <ProfileRow icon="@" title="Username" detail="Choose how your name appears in RupeeFlow.">
            <label className="profile-detail-field">Username<input name="username" placeholder="Choose a username" /></label>
          </ProfileRow>
          <ProfileRow icon="✉" title="Email address" detail="Your sign-in email is kept private.">
            <label className="profile-detail-field">Email address<input name="email" type="email" placeholder="you@example.com" autoComplete="email" /></label>
          </ProfileRow>
          <ProfileRow icon="•••" title="Password" detail="Change your password to keep your account secure.">
            <div className="profile-password-fields"><label className="profile-detail-field">Current password<input type="password" autoComplete="current-password" /></label><label className="profile-detail-field">New password<input type="password" autoComplete="new-password" /></label></div>
            <button className="profile-action-button" type="button">Update password</button>
          </ProfileRow>
          <ProfileRow icon="◇" title="Recovery options" detail="Add a way to get back into your account if you lose access.">
            <p>Set up a recovery method to help protect access to your financial journal.</p><button className="profile-action-button" type="button">Set up recovery</button>
          </ProfileRow>
          <ProfileRow icon="▣" title="Two-step sign-in" detail="Add an extra check when signing in on a new device.">
            <label className="profile-two-step"><span>Authenticator app</span><input className="settings-toggle" type="checkbox" aria-label="Enable two-step sign-in" /></label>
          </ProfileRow>
          <ProfileRow icon="↗" title="Sign out other devices" detail="End sessions on other browsers and phones.">
            <p>You can sign out of other sessions while keeping this device signed in.</p><button className="profile-action-button" type="button">Sign out other devices</button>
          </ProfileRow>
          <ProfileRow icon="−" title="Disable account" detail="Pause access to your account. Your data will not be deleted." danger>
            <p>Your account will be unavailable until you contact support to restore access.</p><button className="profile-action-button profile-action-danger" type="button">Disable account</button>
          </ProfileRow>
          <ProfileRow icon="×" title="Delete account" detail="Permanently remove your profile, transactions, and imports." danger>
            <p>This action is permanent. Export your entries from <Link to="/settings">Settings</Link> before continuing.</p><button className="profile-action-button profile-action-danger" type="button">Delete account</button>
          </ProfileRow>
        </div>

        <footer className="profile-footer"><strong>rupeeflow.</strong><span>Clarity for the everyday.</span><Link to="/journal">Back to Journal →</Link></footer>
      </main>
    </div>
  )
}
