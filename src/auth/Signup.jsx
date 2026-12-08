import { Link, useNavigate } from 'react-router'
import { useState } from 'react'
import AuthArtwork from './AuthArtwork.jsx'
import './login.css'
import { supabase } from '../lib/supabase.js'
import RupeeFlowLogo from '../components/brand/RupeeFlowLogo.jsx'
import SocialAuthButtons from './SocialAuthButtons.jsx'

export default function Signup() {
  const navigate = useNavigate()
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSigningUp, setisSigningUp] = useState(false);
  const handleEmail = (e) => {
    setEmail(e.target.value);
  }
  const handlepas = (e) => {
    setPassword(e.target.value);
  }
  const handlename = (e) => {
    setName(e.target.value);
  }
  const [error, setError] = useState("");
  const handleSignUp = async (e) => {
    e.preventDefault()
    if (isSigningUp) return
    const trimmedName = name.trim()
    const trimmedEmail = email.trim()
    setisSigningUp(true)
    setError('')
    try {
      const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
        email: trimmedEmail,
        password,
        options: {
          data: { name: trimmedName },
          emailRedirectTo: typeof window !== 'undefined' ? `${window.location.origin}/login` : undefined,
        }
      })
      if (signUpError) {
        setError(signUpError.message)
        return
      }
      if (signUpData?.user && Array.isArray(signUpData.user.identities) && signUpData.user.identities.length === 0) {
        setError('An account with this email already exists.')
        return
      }
      const { error: insertError } = await supabase
        .from('user')
        .insert([{ user_name: trimmedName, user_email: trimmedEmail }])
      if (insertError && insertError.code !== '23505') {
        setError(insertError.message)
        return
      }
      if (signUpData?.session) {
        await supabase.auth.signOut()
      }
      setPassword('')
      navigate('/verify-email', {
        replace: true,
        state: { email: trimmedEmail },
      })
    } catch (err) {
      setError(err?.message || 'Could not create your account. Please try again.')
    } finally {
      setisSigningUp(false)
    }
  }
  return (
    <main className="auth-layout min-h-screen bg-paper text-ink">
      <section className="auth-form-side flex flex-col">
        <Link className="auth-logo font-semibold tracking-tight" to="/" aria-label="RupeeFlow home"><RupeeFlowLogo size={24} />rupeeflow<span>.</span></Link>
        <div className="auth-form-wrap signup-form-wrap">
          <p className="auth-eyebrow">A clearer relationship with money</p>
          <h1>Make room for clarity.</h1>
          <p className="auth-intro">Create an account to bring your money into perspective.</p>
          <form className="auth-form" onSubmit={handleSignUp}>
            <label>Your name<input value={name} onChange={handlename} name="name" placeholder='Enter your name' autoComplete="name" required /></label>
            <label>Email address<input value={email} onChange={handleEmail} name="email" placeholder='You know your mail Id right? Right?' type="email" autoComplete="email" required /></label>
            <label>Password<input value={password} onChange={handlepas} placeholder='Enter your password' name="password" type="password" autoComplete="new-password" minLength={8} required /><small>Use at least 8 characters.</small></label>
            {error && <p className="auth-message auth-message-error" role="alert">{error}</p>}
            <button
              type="submit"
              disabled={isSigningUp}
            >
              {isSigningUp ? 'Creating account...' : <>Create account <span aria-hidden="true">→</span></>}
            </button>
          </form>
          <SocialAuthButtons disabled={isSigningUp} onError={setError} />
          <p className="auth-switch">Already have an account? <Link to="/login">Log in</Link></p>
          <p className="auth-footnote">Your financial data stays yours.</p>
        </div>
      </section>
      <AuthArtwork />
    </main>
  )
}
