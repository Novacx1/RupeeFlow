import { useState } from 'react'
import { useLocation } from 'react-router'
import { supabase } from '../lib/supabase.js'

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.5 12.27c0-.85-.08-1.68-.22-2.47H12v4.67h6.44a5.5 5.5 0 0 1-2.39 3.61v3h3.87c2.26-2.08 3.58-5.15 3.58-8.81Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.96-1.07 7.95-2.92l-3.87-3c-1.07.72-2.45 1.15-4.08 1.15-3.13 0-5.79-2.11-6.74-4.96H1.26v3.1A12 12 0 0 0 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.26 14.27a7.21 7.21 0 0 1 0-4.54V6.63H1.26a12 12 0 0 0 0 10.74l4-3.1Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.77c1.76 0 3.35.61 4.6 1.8l3.45-3.45C17.95 1.19 15.23 0 12 0A12 12 0 0 0 1.26 6.63l4 3.1C6.21 6.88 8.87 4.77 12 4.77Z"
      />
    </svg>
  )
}

function GitHubIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 .5C5.65.5.5 5.65.5 12a11.5 11.5 0 0 0 7.86 10.92c.58.11.79-.25.79-.55v-2.14c-3.2.7-3.87-1.36-3.87-1.36-.52-1.33-1.28-1.68-1.28-1.68-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.68 0-1.25.45-2.28 1.18-3.08-.12-.29-.51-1.46.11-3.04 0 0 .97-.31 3.17 1.18a10.9 10.9 0 0 1 5.76 0c2.2-1.49 3.17-1.18 3.17-1.18.62 1.58.23 2.75.11 3.04.74.8 1.18 1.83 1.18 3.08 0 4.41-2.69 5.39-5.26 5.67.41.36.78 1.07.78 2.15v3.19c0 .31.21.67.8.55A11.5 11.5 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
    </svg>
  )
}

export default function SocialAuthButtons({ disabled = false, onError }) {
  const location = useLocation()
  const [isConnecting, setIsConnecting] = useState(false)
  async function handleGoogleLogin() {
    if (disabled || isConnecting) return;
    onError?.('');
    setIsConnecting(true);
    const redirectPath = location.pathname === '/login'
      ? `/login${location.search}`
      : '/login';
    const redirectTo = typeof window !== 'undefined'
      ? `${window.location.origin}${redirectPath}`
      : undefined;
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: { redirectTo },
      });
      if (error) {
        onError?.(error.message);
        setIsConnecting(false);
      }
    } catch (error) {
      onError?.(error?.message || 'Could not start Google sign-in.');
      setIsConnecting(false);
    }
  }

  async function handleGitHubSignIn() {
    if (disabled || isConnecting) return
    onError?.('')
    setIsConnecting(true)
    const redirectPath = location.pathname === '/login'
      ? `/login${location.search}`
      : '/login'
    const redirectTo = typeof window !== 'undefined'
      ? `${window.location.origin}${redirectPath}`
      : undefined
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'github',
        options: { redirectTo },
      })
      if (error) {
        onError?.(error.message)
        setIsConnecting(false)
      }
    } catch (error) {
      onError?.(error?.message || 'Could not start GitHub sign-in.')
      setIsConnecting(false)
    }
  }

  return (
    <div className="auth-oauth-section">
      <div className="auth-oauth-divider" role="separator" aria-label="or continue with">
        <span>or continue with</span>
      </div>
      <div className="auth-oauth-grid">
        <button
          onClick={handleGoogleLogin}
          type="button"
          className="auth-oauth-button"
          disabled={disabled || isConnecting}
        >
          <GoogleIcon />
          <span>Google</span>
        </button>
        <button
          type="button"
          className="auth-oauth-button"
          onClick={handleGitHubSignIn}
          disabled={disabled || isConnecting}
          aria-busy={isConnecting}
        >
          <GitHubIcon />
          <span>{isConnecting ? 'Connecting…' : 'GitHub'}</span>
        </button>
      </div>
    </div>
  )
}
