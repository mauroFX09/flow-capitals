'use client'
import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

export default function Login() {
  const router = useRouter()
  const [mode] = useState<'login'>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [isMobile, setIsMobile] = useState(false)

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768)
    check()
    window.addEventListener('resize', check)
    return () => window.removeEventListener('resize', check)
  }, [])

  async function handleSubmit() {
    setLoading(true)
    setError('')
    setMessage('')

    try {
      const res = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, deviceToken: localStorage.getItem('fc-session-token') }),
      })
      const result = await res.json()
      if (!res.ok) { setError(result.error || 'Login failed'); setLoading(false); return }

      if (result.deviceToken) localStorage.setItem('fc-session-token', result.deviceToken)
      const { error } = await supabase.auth.setSession({ access_token: result.access_token, refresh_token: result.refresh_token })
      if (error) { setError(error.message); setLoading(false); return }
    } catch {
      setError('Could not reach the server. Check your connection and try again.')
      setLoading(false)
      return
    }

    router.push('/dashboard')
    setLoading(false)
  }

  return (
    <div style={{ display: 'flex', minHeight: '100vh', fontFamily: 'var(--font-inter)', flexDirection: isMobile ? 'column' : 'row' }}>

      {/* Left — dark brand panel (hidden on mobile) */}
      {!isMobile && (
        <div style={{ flex: '1', background: '#0d1e36', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: '48px 56px', position: 'relative', overflow: 'hidden' }}>
          <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at 20% 50%, rgba(43,94,167,0.15) 0%, transparent 60%), radial-gradient(ellipse at 80% 20%, rgba(122,174,232,0.08) 0%, transparent 50%)', pointerEvents: 'none' }} />

          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', position: 'relative' }}>
            <div style={{ width: '32px', height: '32px', border: '1.5px solid #7aaee8', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <div style={{ width: '8px', height: '8px', background: '#7aaee8', borderRadius: '2px' }} />
            </div>
            <div style={{ fontFamily: 'var(--font-playfair)', fontSize: '16px', fontWeight: '700', letterSpacing: '0.5px', color: '#ffffff' }}>
              FLOW <span style={{ color: '#7aaee8' }}>CAPITALS</span>
            </div>
          </div>

          <div style={{ position: 'relative', maxWidth: '480px' }}>
            <blockquote style={{ fontFamily: 'var(--font-inter)', fontSize: '40px', fontWeight: '700', color: '#ffffff', lineHeight: '1.15', letterSpacing: '-0.025em', marginBottom: '24px' }}>
              &ldquo;Two mentors.<br />Two edges.<br />One standard:<br />consistency.&rdquo;
            </blockquote>
            <p style={{ fontFamily: 'var(--font-inter)', fontSize: '15px', color: 'rgba(255,255,255,0.75)' }}>
              — Mauro &amp; Oliwier, Co-founders
            </p>
          </div>

          <div style={{ display: 'flex', gap: '40px', position: 'relative' }}>
            {[{ value: '7', label: 'Stage Roadmap' }, { value: '$200K', label: 'Max Funded Capital' }, { value: '3+', label: 'Years of Research' }].map(stat => (
              <div key={stat.label}>
                <div className="fc-num" style={{ fontFamily: 'var(--font-inter)', fontSize: '22px', fontWeight: '700', color: '#ffffff', marginBottom: '2px' }}>{stat.value}</div>
                <div style={{ fontFamily: 'var(--font-inter)', fontSize: '14px', color: 'rgba(255,255,255,0.7)' }}>{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Right — login form */}
      <div style={{ width: isMobile ? '100%' : '480px', flexShrink: 0, background: 'radial-gradient(90% 60% at 100% 100%, rgba(122,174,232,0.28), transparent 70%), #ffffff', boxSizing: 'border-box' as const, display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: isMobile ? '48px 24px' : '48px 56px', minHeight: isMobile ? '100vh' : 'auto' }}>

        {/* Mobile logo */}
        {isMobile && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '40px' }}>
            <div style={{ width: '28px', height: '28px', border: '1.5px solid #2B5EA7', borderRadius: '7px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <div style={{ width: '7px', height: '7px', background: '#2B5EA7', borderRadius: '2px' }} />
            </div>
            <div style={{ fontFamily: 'var(--font-playfair)', fontSize: '14px', fontWeight: '700', letterSpacing: '0.5px', color: '#1a1a1a' }}>
              FLOW <span style={{ color: '#2B5EA7' }}>CAPITALS</span>
            </div>
          </div>
        )}

        <div style={{ marginBottom: '36px' }}>
          <div style={{ fontSize: '14px', fontWeight: 600, color: '#2B5EA7', marginBottom: '12px' }}>Member Portal</div>
          <h1 style={{ fontFamily: 'var(--font-inter)', fontSize: '40px', fontWeight: '700', color: '#0d1e36', letterSpacing: '-0.028em', lineHeight: 1.05, marginBottom: '12px' }}>
            Welcome back.
          </h1>
          <p style={{ fontFamily: 'var(--font-inter)', fontSize: '16px', color: '#56657a' }}>
            Sign in to access your dashboard.
          </p>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginBottom: '24px' }}>
          <div>
            <label style={{ display: 'block', fontFamily: 'var(--font-inter)', fontSize: '14px', fontWeight: 500, color: '#0d1e36', marginBottom: '8px' }}>Email Address</label>
            <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com"
              style={{ width: '100%', background: '#ffffff', border: '1px solid rgba(13,30,54,0.2)', borderRadius: '10px', padding: '13px 14px', fontFamily: 'var(--font-inter)', fontSize: '16px', color: '#0d1e36', outline: 'none', transition: 'border-color 0.2s', boxSizing: 'border-box' as const }}
              onFocus={e => e.target.style.borderColor = '#2B5EA7'}
              onBlur={e => e.target.style.borderColor = 'rgba(13,30,54,0.2)'}
            />
          </div>
          <div>
            <label style={{ display: 'block', fontFamily: 'var(--font-inter)', fontSize: '14px', fontWeight: 500, color: '#0d1e36', marginBottom: '8px' }}>Password</label>
            <input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••" onKeyDown={e => e.key === 'Enter' && handleSubmit()}
              style={{ width: '100%', background: '#ffffff', border: '1px solid rgba(13,30,54,0.2)', borderRadius: '10px', padding: '13px 14px', fontFamily: 'var(--font-inter)', fontSize: '16px', color: '#0d1e36', outline: 'none', transition: 'border-color 0.2s', boxSizing: 'border-box' as const }}
              onFocus={e => e.target.style.borderColor = '#2B5EA7'}
              onBlur={e => e.target.style.borderColor = 'rgba(13,30,54,0.2)'}
            />
          </div>
        </div>

        {error && (
          <div style={{ padding: '12px 14px', background: 'rgba(220,50,50,0.06)', border: '0.5px solid rgba(220,50,50,0.2)', borderRadius: '8px', marginBottom: '16px' }}>
            <p style={{ fontFamily: 'var(--font-inter)', fontSize: '12px', color: '#dc3232', margin: 0 }}>{error}</p>
          </div>
        )}
        {message && (
          <div style={{ padding: '12px 14px', background: 'rgba(34,197,94,0.06)', border: '0.5px solid rgba(34,197,94,0.2)', borderRadius: '8px', marginBottom: '16px' }}>
            <p style={{ fontFamily: 'var(--font-inter)', fontSize: '12px', color: '#22c55e', margin: 0 }}>{message}</p>
          </div>
        )}

        <button onClick={handleSubmit} disabled={loading}
          style={{ width: '100%', background: '#2B5EA7', color: '#ffffff', fontFamily: 'var(--font-inter)', fontSize: '16px', padding: '15px', border: 'none', cursor: loading ? 'not-allowed' : 'pointer', borderRadius: '10px', fontWeight: '500', opacity: loading ? 0.7 : 1, transition: 'all 0.2s', marginBottom: '20px' }}
          onMouseEnter={e => { if (!loading) e.currentTarget.style.background = '#1a4a8f' }}
          onMouseLeave={e => e.currentTarget.style.background = '#2B5EA7'}
        >
          {loading ? 'Please wait...' : 'Sign In →'}
        </button>

        <div style={{ textAlign: 'center' as const }}>
          <Link href="/" style={{ fontFamily: 'var(--font-inter)', fontSize: '14px', color: '#56657a', textDecoration: 'none', transition: 'color 0.2s' }}
            onMouseEnter={e => e.currentTarget.style.color = '#2B5EA7'}
            onMouseLeave={e => e.currentTarget.style.color = '#56657a'}
          >← Back to Flow Capitals</Link>
        </div>
      </div>
    </div>
  )
}