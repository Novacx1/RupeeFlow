import { useState } from 'react'
import { Link } from 'react-router'
import AuthArtwork from './AuthArtwork.jsx'
import { supabase } from '../lib/supabase.js'
import './login.css'
import RupeeFlowLogo from '../components/brand/RupeeFlowLogo.jsx'

export default function ForgotPassword() {
  const [email, setEmail] = useState('')
  const [status, setStatus] = useState('')
  const [error, setError] = useState('')
  const [isSending, setIsSending] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setStatus('')
    setError('')
    setIsSending(true)

    try {
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password`,
      })

      if (resetError) {
        setError(resetError.message)
        return
      }

      setStatus('If an account uses that email, a password reset link is on its way.')
    } finally {
      setIsSending(false)
    }
  }

  return (
    <main className="auth-layout min-h-screen bg-paper text-ink">
      <section className="auth-form-side flex flex-col">
        <Link className="auth-logo font-semibold tracking-tight" to="/" aria-label="RupeeFlow home"><RupeeFlowLogo size={24} />rupeeflow<span>.</span></Link>
        <div className="auth-form-wrap">
          <p className="auth-eyebrow">Account recovery</p>
          <h1>Reset your password.</h1>
          <p className="auth-intro">Enter your email and we’ll send you a link to choose a new password.</p>
          <form className="auth-form" onSubmit={handleSubmit}>
            <label>Email address<input value={email} onChange={(event) => setEmail(event.target.value)} name="email" placeholder="email@gmail.com" type="email" autoComplete="email" required /></label>
            {error && <p className="auth-message auth-message-error" role="alert">{error}</p>}
            {status && <p className="auth-message" role="status">{status}</p>}
            <button type="submit" disabled={isSending}>
              {isSending ? 'Sending link…' : <>Send reset link <span aria-hidden="true">→</span></>}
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
