import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import AuthArtwork from './AuthArtwork.jsx'
import { supabase } from '../lib/supabase.js'
import './login.css'
import RupeeFlowLogo from '../components/brand/RupeeFlowLogo.jsx'

export default function ResetPassword() {
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [status, setStatus] = useState('')
  const [error, setError] = useState('')
  const [isSaving, setIsSaving] = useState(false)
  const navigate = useNavigate()

  async function handleSubmit(event) {
    event.preventDefault()
    setStatus('')
    setError('')

    if (password.length < 8) {
      setError('Use at least 8 characters for your password.')
      return
    }
    if (password !== confirmPassword) {
      setError('The passwords do not match.')
      return
    }

    setIsSaving(true)
    try {
      const { error: updateError } = await supabase.auth.updateUser({ password })
      if (updateError) {
        setError(updateError.message)
        return
      }

      setStatus('Your password has been updated. Taking you to log in…')
      window.setTimeout(() => navigate('/login', { replace: true }), 1200)
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <main className="auth-layout min-h-screen bg-paper text-ink">
      <section className="auth-form-side flex flex-col">
        <Link className="auth-logo font-semibold tracking-tight" to="/" aria-label="RupeeFlow home"><RupeeFlowLogo size={24} />rupeeflow<span>.</span></Link>
        <div className="auth-form-wrap">
          <p className="auth-eyebrow">One last step</p>
          <h1>Choose a new password.</h1>
          <p className="auth-intro">Make it something only you know.</p>
          <form className="auth-form" onSubmit={handleSubmit}>
            <label>New password<input value={password} onChange={(event) => setPassword(event.target.value)} name="password" type="password" autoComplete="new-password" minLength={8} required /></label>
            <label>Confirm new password<input value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} name="confirmPassword" type="password" autoComplete="new-password" minLength={8} required /></label>
            {error && <p className="auth-message auth-message-error" role="alert">{error}</p>}
            {status && <p className="auth-message" role="status">{status}</p>}
            <button type="submit" disabled={isSaving}>
              {isSaving ? 'Updating password…' : <>Update password <span aria-hidden="true">→</span></>}
            </button>
          </form>
          <p className="auth-switch"><Link to="/login">Back to log in</Link></p>
          <p className="auth-footnote">Your financial data stays yours.</p>
        </div>
      </section>
      <AuthArtwork />
    </main>
  )
}
