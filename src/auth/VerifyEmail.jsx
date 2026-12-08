import { useState } from 'react'
import { Link, useLocation } from 'react-router'
import AuthArtwork from './AuthArtwork.jsx'
import RupeeFlowLogo from '../components/brand/RupeeFlowLogo.jsx'
import { supabase } from '../lib/supabase.js'
import './login.css'

export default function VerifyEmail() {
  const location = useLocation()
  const email = typeof location.state?.email === 'string' ? location.state.email : ''
  const [resendStatus, setResendStatus] = useState('')
  const [resendError, setResendError] = useState('')
  const [isResending, setIsResending] = useState(false)

  async function handleResend() {
    if (!email || isResending) return
    setIsResending(true)
    setResendStatus('')
    setResendError('')
    try {
      const { error } = await supabase.auth.resend({
        type: 'signup',
        email,
        options: {
          emailRedirectTo: typeof window !== 'undefined' ? `${window.location.origin}/login` : undefined,
        },
      })
      if (error) {
        setResendError(error.message)
        return
      }
      setResendStatus('Verification email sent again. Check your inbox.')
    } finally {
      setIsResending(false)
    }
  }

  return (
    <main className="auth-layout min-h-screen bg-paper text-ink">
      <section className="auth-form-side flex flex-col">
        <Link className="auth-logo font-semibold tracking-tight" to="/" aria-label="RupeeFlow home">
          <RupeeFlowLogo size={24} />rupeeflow<span>.</span>
        </Link>
        <div className="auth-form-wrap">
          <p className="auth-eyebrow">Verification email sent</p>
          <h1>Check your inbox.</h1>
          <p className="auth-intro">
            {email
              ? <>You’ve received an email verification link at <strong className="auth-highlight">{email}</strong> after signing up. Click that link to confirm your account — you can close this page now.</>
              : 'You’ve received an email verification link after signing up. Click that link to confirm your account — you can close this page now.'}
          </p>
          <div className="auth-verify-note">
            <strong>You can close this tab</strong>
            <p>Once you click the verification link in your email, your account will open directly into your journal.</p>
          </div>
          <div className="auth-form">
            {resendStatus && <p className="auth-message" role="status">{resendStatus}</p>}
            {resendError && <p className="auth-message auth-message-error" role="alert">{resendError}</p>}
            {email && (
              <button type="button" onClick={handleResend} disabled={isResending}>
                <span>{isResending ? 'Sending verification email…' : 'Resend verification email'}</span>
                <span aria-hidden="true">→</span>
              </button>
            )}
          </div>
          <p className="auth-switch">
            Already verified? <Link to="/login">Log in</Link>
          </p>
          <p className="auth-switch">
            Wrong email? <Link to="/signup">Back to sign up</Link>
          </p>
          <p className="auth-footnote">Check your spam or promotions folder if you don’t see it within a minute.</p>
        </div>
      </section>
      <AuthArtwork />
    </main>
  )
}
