import './login.css'
import { Link, useLocation } from 'react-router'
import AuthArtwork from './AuthArtwork.jsx'
import { useState } from 'react'
import { supabase } from '../lib/supabase.js'
import RupeeFlowLogo from '../components/brand/RupeeFlowLogo.jsx'
import SocialAuthButtons from './SocialAuthButtons.jsx'

function getOAuthCallbackError(location) {
  const searchError = new URLSearchParams(location.search).get('error_description')
  if (searchError) return searchError
  const hashError = new URLSearchParams(location.hash.replace(/^#/, '')).get('error_description')
  return hashError || ''
}

export default function Login() {
  const location = useLocation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [successMessage, setSuccessMessage] = useState(() => location.state?.signupMessage || '')
  const [errorMessage, setErrorMessage] = useState(() => getOAuthCallbackError(location))
  const [loading, setLoading] = useState(false)

  const handleEmail = (e) => setEmail(e.target.value)
  const handlePassword = (e) => setPassword(e.target.value)

  const handlelogin = async (e) => {
    e.preventDefault()
    if (loading) return

    setSuccessMessage('')
    setErrorMessage('')
    setLoading(true)
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      })
      if (error) {
        setErrorMessage(error.message)
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="auth-layout min-h-screen bg-paper text-ink">
      <section className="auth-form-side flex flex-col">
        <Link className="auth-logo font-semibold tracking-tight" to="/" aria-label="RupeeFlow home"><RupeeFlowLogo size={24} />rupeeflow<span>.</span></Link>
        <div className="auth-form-wrap">
          <p className="auth-eyebrow">Welcome back</p>
          <h1>Your money, in perspective.</h1>
          <p className="auth-intro">Log in to continue to your journal.</p>
          <form className="auth-form" onSubmit={handlelogin}>
            <label>Email address<input value={email} onChange={handleEmail} name="email" placeholder='email@gmail.com' type="email" autoComplete="email" required /></label>
            <div className="auth-password-field">
              <div className="auth-password-heading">
                <label htmlFor="login-password">Password</label>
              </div>
              <input id="login-password" value={password} onChange={handlePassword} name="password" placeholder='Enter your password' type="password" autoComplete="current-password" required />
              <Link className="auth-forgot-link" to="/forgot-password">Forgot password?</Link>
            </div>
            {successMessage && <p className="auth-message" role="status">{successMessage}</p>}
            {errorMessage && <p className="auth-message auth-message-error" role="alert">{errorMessage}</p>}
            <button type="submit" disabled={loading}>
              {loading ? 'Logging in…' : <>Log in <span aria-hidden="true">→</span></>}
            </button>
          </form>
          <SocialAuthButtons
            disabled={loading}
            onError={(message) => {
              setSuccessMessage('')
              setErrorMessage(message)
            }}
          />
          <p className="auth-switch">New to RupeeFlow? <Link to="/signup">Create an account</Link></p>
          <p className="auth-footnote">Your financial data stays yours.</p>
        </div>
      </section>
      <AuthArtwork />
    </main>
  )
}
