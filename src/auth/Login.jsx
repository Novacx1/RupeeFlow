import './login.css'
import { Link,useNavigate  } from 'react-router'
import AuthArtwork from './AuthArtwork.jsx'
import { useState,useEffect } from 'react'
import { supabase } from '../lib/supabase.js'
export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [session, setSession] = useState("");
  const [loading, setLoading] = useState(false);
const navigate = useNavigate()
  const handleEmail = (e) => setEmail(e.target.value)
  const handlePassword = (e) => setPassword(e.target.value)
  useEffect(() => {
    // 1. check if there's already a session (e.g. after page refresh)
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session)
      setLoading(false)
    })
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        setSession(session)
      }
    )
    return () => subscription.unsubscribe()
  }, [])
  useEffect(() => {
    session ? navigate('/journal', { replace: true }) : "";
  },[session,navigate])
  const handlelogin = async (e) => {
    const { data, error } =await supabase.auth.signInWithPassword({
      email,password
    })
    if (error)
    {
      console.log(error)
      return;
    }
    alert("signed in :>")
    navigate('/journal', { replace: true })
    console.log(data);
  }
  return (
    <main className="auth-layout min-h-screen bg-paper text-ink">
      <section className="auth-form-side flex flex-col">
        <a className="auth-logo font-semibold tracking-tight" href="/" aria-label="RupeeFlow home">rupeeflow<span>.</span></a>
        <div className="auth-form-wrap">
          <p className="auth-eyebrow">Welcome back</p>
          <h1>Your money, in perspective.</h1>
          <p className="auth-intro">Log in to continue to your journal.</p>
          <form className="auth-form">
            <label>Email address<input value={email} onChange={handleEmail} name="email" placeholder='email@gmail.com' type="email" autoComplete="email" required /></label>
            <div className="auth-password-field">
              <div className="auth-password-heading">
                <label htmlFor="login-password">Password</label>
              </div>
              <input id="login-password" value={password} onChange={handlePassword} name="password" placeholder='Enter your password' type="password" autoComplete="current-password" required />
              <Link className="auth-forgot-link" to="/forgot-password">Forgot password?</Link>
            </div>
            <button onClick={handlelogin} type="button">Log in <span aria-hidden="true">→</span></button>
          </form>
          <p className="auth-switch">New to RupeeFlow? <Link to="/signup">Create an account</Link></p>
          <p className="auth-footnote">Your financial data stays yours.</p>
        </div>
      </section>
      <AuthArtwork />
    </main>
  )
}
