import { Link } from 'react-router'
import {useState,useEffect} from 'react'
import AuthArtwork from './AuthArtwork.jsx'
import './login.css'
import { supabase } from '../lib/supabase.js'
import RupeeFlowLogo from '../components/brand/RupeeFlowLogo.jsx'

export default function Signup() {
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
    setisSigningUp(true)
    setError('')
    try {
      const { error: signUpError } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { name } }
      })
      if (signUpError) {
        setError(signUpError.message)
        return
      }
      const { error: insertError } = await supabase
        .from('user')
        .insert([{ user_name: name, user_email: email }])
      if (insertError) {
        setError(insertError.message)
        return
      }
      setPassword('')
    } finally {
      setisSigningUp(false)
    }
  }
  return (
    <main className="auth-layout min-h-screen bg-paper text-ink">
      <section className="auth-form-side flex flex-col">
        <a className="auth-logo font-semibold tracking-tight" href="/" aria-label="RupeeFlow home"><RupeeFlowLogo size={24} />rupeeflow<span>.</span></a>
        <div className="auth-form-wrap signup-form-wrap">
          <p className="auth-eyebrow">A clearer relationship with money</p>
          <h1>Make room for clarity.</h1>
          <p className="auth-intro">Create an account to bring your money into perspective.</p>
          <form className="auth-form">
            <label>Your name<input value={name} onChange={handlename} name="name" placeholder='Enter your name' autoComplete="name" required /></label>
            <label>Email address<input onChange={handleEmail} name="email" placeholder='You know your mail Id right? Right?' type="email" autoComplete="email" required /></label>
            <label>Password<input onChange={handlepas} placeholder='Enter your password' name="password" type="password" autoComplete="new-password" minLength={8} required /><small>Use at least 8 characters.</small></label>
            <button
              onClick={handleSignUp}
              type="button"
              disabled={isSigningUp}
            >
              {isSigningUp ? 'Creating account...' : <>Create account <span aria-hidden="true">→</span></>}
            </button>
          </form>
          <p className="auth-switch">Already have an account? <Link to="/login">Log in</Link></p>
          <p className="auth-footnote">Your financial data stays yours.</p>
        </div>
      </section>
      <AuthArtwork />
    </main>
  )
}
