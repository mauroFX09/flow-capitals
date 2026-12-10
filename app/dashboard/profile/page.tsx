'use client'
import { useEffect, useState, useRef } from 'react'
import { supabase } from '@/lib/supabase'
import { useRouter } from 'next/navigation'
import { PropAccount, PROP_PHASES, loadPropAccounts, sizeLabel } from '@/lib/propAccounts'

const BRAND = '#2B5EA7'
const GREEN = '#22c55e'
const RED = '#dc3232'

const EXPERIENCE_OPTIONS = ['Beginner', 'Intermediate', 'Advanced', 'Professional']
const PAIR_GROUPS = [
  { label: 'Forex, metals & indices', pairs: ['EUR/USD', 'GBP/USD', 'XAU/USD', 'NAS100', 'US500', 'GBP/JPY', 'USD/JPY', 'AUD/USD', 'BTC/USD', 'USOIL'] },
  { label: 'Futures', pairs: ['NQ/MNQ', 'ES/MES', 'GC', 'CL'] },
]
const SIZE_OPTIONS = [5000, 10000, 25000, 50000, 100000, 150000, 200000]

export default function ProfilePage() {
  const router = useRouter()
  const [dark, setDark] = useState(false)
  const [isMobile, setIsMobile] = useState(false)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [saved, setSaved] = useState(false)
  const [saveError, setSaveError] = useState('')
  const [userId, setUserId] = useState<string | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)

  const [profile, setProfile] = useState({
    email: '',
    full_name: '',
    country: '',
    experience: '',
    goals: '',
    preferred_pairs: [] as string[],
    bio: '',
    avatar_url: '',
    role: '',
    created_at: '',
  })

  // Password change
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [savingPassword, setSavingPassword] = useState(false)
  const [passwordSaved, setPasswordSaved] = useState(false)
  const [passwordError, setPasswordError] = useState('')

  // Prop accounts
  const [accounts, setAccounts] = useState<PropAccount[]>([])
  const [accountsAvailable, setAccountsAvailable] = useState(true)
  const [newFirm, setNewFirm] = useState('')
  const [newSize, setNewSize] = useState('100000')
  const [newPhase, setNewPhase] = useState<string>('Phase 1')
  const [accountBusy, setAccountBusy] = useState(false)
  const [accountError, setAccountError] = useState('')

  useEffect(() => {
    const savedDark = localStorage.getItem('fc-dark-mode')
    if (savedDark === 'true') setDark(true)
    const handler = () => setDark(localStorage.getItem('fc-dark-mode') === 'true')
    window.addEventListener('storage', handler)
    window.addEventListener('fc-theme-change', handler)
    const checkMobile = () => setIsMobile(window.innerWidth < 768)
    checkMobile()
    window.addEventListener('resize', checkMobile)
    return () => {
      window.removeEventListener('storage', handler)
      window.removeEventListener('fc-theme-change', handler)
      window.removeEventListener('resize', checkMobile)
    }
  }, [])

  useEffect(() => {
    supabase.auth.getSession().then(async ({ data: { session } }) => {
      if (!session) { router.push('/login'); return }
      setUserId(session.user.id)
      const [{ data }, props] = await Promise.all([
        supabase.from('profiles').select('*').eq('id', session.user.id).single(),
        loadPropAccounts(session.user.id),
      ])
      if (data) {
        setProfile({
          email: session.user.email || '',
          full_name: data.full_name || '',
          country: data.country || '',
          experience: data.experience || '',
          goals: data.goals || '',
          preferred_pairs: data.preferred_pairs || [],
          bio: data.bio || '',
          avatar_url: data.avatar_url || '',
          role: data.role || 'standard',
          created_at: data.created_at || session.user.created_at || '',
        })
      }
      setAccounts(props.accounts)
      setAccountsAvailable(props.available)
      setLoading(false)
    })
  }, [router])

  async function uploadAvatar(file: File) {
    if (!userId) return
    setUploading(true)
    const ext = file.name.split('.').pop()
    const path = `${userId}/avatar.${ext}`
    const { error } = await supabase.storage.from('avatars').upload(path, file, { upsert: true })
    if (!error) {
      const { data } = supabase.storage.from('avatars').getPublicUrl(path)
      setProfile(p => ({ ...p, avatar_url: data.publicUrl + '?t=' + Date.now() }))
    }
    setUploading(false)
  }

  async function saveProfile() {
    if (!userId) return
    setSaving(true)
    setSaveError('')
    const { error } = await supabase.from('profiles').update({
      full_name: profile.full_name,
      country: profile.country,
      experience: profile.experience,
      goals: profile.goals,
      preferred_pairs: profile.preferred_pairs,
      bio: profile.bio,
      avatar_url: profile.avatar_url,
    }).eq('id', userId)
    setSaving(false)
    if (error) { setSaveError('Could not save: ' + error.message); return }
    setSaved(true)
    setTimeout(() => setSaved(false), 3000)
  }

  async function changePassword() {
    setPasswordError('')
    if (newPassword.length < 8) { setPasswordError('Password must be at least 8 characters.'); return }
    if (newPassword !== confirmPassword) { setPasswordError('Passwords do not match.'); return }
    setSavingPassword(true)
    const { error } = await supabase.auth.updateUser({ password: newPassword })
    if (error) { setPasswordError(error.message); setSavingPassword(false); return }
    setNewPassword('')
    setConfirmPassword('')
    setPasswordSaved(true)
    setSavingPassword(false)
    setTimeout(() => setPasswordSaved(false), 3000)
  }

  async function addAccount() {
    if (!userId || !newFirm.trim()) return
    setAccountBusy(true)
    setAccountError('')
    const { data, error } = await supabase.from('prop_accounts')
      .insert({ user_id: userId, firm: newFirm.trim(), size: parseFloat(newSize) || null, phase: newPhase })
      .select().single()
    setAccountBusy(false)
    if (error) { setAccountError('Could not add account: ' + error.message); return }
    setAccounts(a => [...a, data as PropAccount])
    setNewFirm('')
  }

  async function updatePhase(id: string, phase: string) {
    setAccounts(a => a.map(x => x.id === id ? { ...x, phase } : x))
    const { error } = await supabase.from('prop_accounts').update({ phase }).eq('id', id)
    if (error) setAccountError('Could not update phase: ' + error.message)
  }

  async function removeAccount(id: string) {
    const { error } = await supabase.from('prop_accounts').delete().eq('id', id)
    if (error) { setAccountError('Could not remove account: ' + error.message); return }
    setAccounts(a => a.filter(x => x.id !== id))
  }

  function togglePair(pair: string) {
    setProfile(p => ({
      ...p,
      preferred_pairs: p.preferred_pairs.includes(pair)
        ? p.preferred_pairs.filter(x => x !== pair)
        : [...p.preferred_pairs, pair],
    }))
  }

  const bg = dark ? '#080d14' : '#F5F2EC'
  const cardBg = dark ? '#0f1825' : '#ffffff'
  const cardBorder = dark ? 'rgba(255,255,255,0.07)' : 'rgba(26,26,26,0.08)'
  const cardShadow = dark ? '0 4px 20px rgba(0,0,0,0.4), 0 1px 0 rgba(255,255,255,0.04) inset' : '0 4px 20px rgba(0,0,0,0.06), 0 1px 0 rgba(255,255,255,0.9) inset'
  const textPrimary = dark ? '#e0ecf8' : '#1a1a1a'
  const textMuted = dark ? 'rgba(255,255,255,0.4)' : '#8a8070'
  const accent = dark ? '#7aaee8' : BRAND
  const inputBg = dark ? '#0a1018' : '#F5F2EC'
  const inputBorder = dark ? 'rgba(255,255,255,0.1)' : 'rgba(26,26,26,0.12)'
  const divider = dark ? 'rgba(255,255,255,0.06)' : 'rgba(26,26,26,0.06)'
  const card = { background: cardBg, border: `0.5px solid ${cardBorder}`, borderRadius: '16px', boxShadow: cardShadow }

  const inputStyle = { width: '100%', background: inputBg, border: `0.5px solid ${inputBorder}`, borderRadius: '10px', padding: '10px 12px', fontFamily: 'var(--font-inter)', fontSize: '13px', color: textPrimary, outline: 'none', boxSizing: 'border-box' as const }
  const labelStyle = { display: 'block', fontFamily: 'var(--font-inter)', fontSize: '9px', color: textMuted, letterSpacing: '0.1em', textTransform: 'uppercase' as const, marginBottom: '6px' }
  const sectionTitle = { fontFamily: 'var(--font-playfair)', fontSize: '18px', fontWeight: 700, color: textPrimary, marginBottom: '4px' }
  const sectionHint = { fontFamily: 'var(--font-inter)', fontSize: '12px', color: textMuted, marginBottom: '18px' }
  const chip = (on: boolean) => ({
    padding: isMobile ? '8px 14px' : '7px 15px',
    background: on ? BRAND : 'transparent',
    border: `1px solid ${on ? BRAND : inputBorder}`,
    borderRadius: '20px',
    color: on ? '#ffffff' : textMuted,
    fontFamily: 'var(--font-inter)',
    fontSize: '12px',
    fontWeight: on ? 600 : 400,
    cursor: 'pointer',
    transition: 'all 0.15s',
  })
  const primaryButton = (enabled: boolean, done = false) => ({
    background: done ? GREEN : enabled ? BRAND : 'transparent',
    color: done || enabled ? '#ffffff' : textMuted,
    border: `1px solid ${done ? GREEN : enabled ? BRAND : inputBorder}`,
    fontFamily: 'var(--font-inter)',
    fontSize: '11px',
    fontWeight: 700,
    letterSpacing: '0.1em',
    textTransform: 'uppercase' as const,
    padding: '12px 22px',
    borderRadius: '10px',
    cursor: enabled ? 'pointer' : 'not-allowed',
    transition: 'all 0.2s',
  })

  const isAdmin = profile.role === 'admin'
  const plan = isAdmin || profile.role === 'premium' ? 'Premium' : 'Standard'
  const roleLabel = isAdmin ? 'Admin' : 'Member'
  const memberSince = profile.created_at ? new Date(profile.created_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) : '—'
  const passwordReady = !!newPassword && !!confirmPassword && !savingPassword

  if (loading) return (
    <div style={{ background: bg, minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ fontFamily: 'var(--font-playfair)', fontStyle: 'italic', color: textMuted }}>Loading...</div>
    </div>
  )

  return (
    <div style={{ padding: isMobile ? '20px 16px' : '40px 48px', background: bg, minHeight: '100vh', boxSizing: 'border-box' }}>

      {/* Header */}
      <div style={{ marginBottom: isMobile ? '18px' : '28px' }}>
        <div style={{ fontFamily: 'var(--font-inter)', fontSize: '10px', color: accent, letterSpacing: '0.18em', textTransform: 'uppercase' as const, marginBottom: isMobile ? '6px' : '10px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div style={{ width: isMobile ? '16px' : '24px', height: '1px', background: accent }} />Profile
        </div>
        <h1 style={{ fontFamily: 'var(--font-playfair)', fontSize: isMobile ? '28px' : '40px', fontWeight: 700, color: textPrimary, letterSpacing: isMobile ? '-1px' : '-1.5px', lineHeight: 1, margin: 0 }}>Your Profile.</h1>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: isMobile ? 'minmax(0, 1fr)' : '280px minmax(0, 1fr)', gap: '12px', alignItems: 'start' }}>

        {/* ── Left column ── */}
        <div style={{ display: 'flex', flexDirection: 'column' as const, gap: '12px', minWidth: 0 }}>

          {/* Avatar */}
          <div style={{ ...card, padding: isMobile ? '20px' : '28px', display: 'flex', flexDirection: isMobile ? 'row' : 'column' as const, alignItems: 'center', gap: isMobile ? '16px' : '0', textAlign: isMobile ? 'left' : 'center' as const }}>
            <div style={{ position: 'relative', display: 'inline-block', marginBottom: isMobile ? '0' : '16px', flexShrink: 0 }}>
              {profile.avatar_url ? (
                <img src={profile.avatar_url} alt="avatar" style={{ width: isMobile ? '64px' : '80px', height: isMobile ? '64px' : '80px', borderRadius: '50%', objectFit: 'cover', border: `2px solid ${BRAND}` }} />
              ) : (
                <div style={{ width: isMobile ? '64px' : '80px', height: isMobile ? '64px' : '80px', borderRadius: '50%', background: BRAND, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <span style={{ fontFamily: 'var(--font-playfair)', fontSize: isMobile ? '22px' : '28px', color: '#ffffff', fontWeight: 700 }}>
                    {(profile.full_name || profile.email || 'M')[0].toUpperCase()}
                  </span>
                </div>
              )}
              <button onClick={() => fileRef.current?.click()} disabled={uploading} title="Change photo" style={{ position: 'absolute', bottom: '0', right: '0', width: '26px', height: '26px', background: BRAND, color: '#ffffff', border: `2px solid ${cardBg}`, borderRadius: '50%', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '11px' }}>
                {uploading ? '…' : '✎'}
              </button>
            </div>
            <input ref={fileRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={async e => { const file = e.target.files?.[0]; if (file) await uploadAvatar(file) }} />
            <div style={{ minWidth: 0 }}>
              <div style={{ fontFamily: 'var(--font-playfair)', fontSize: isMobile ? '15px' : '17px', fontWeight: 700, color: textPrimary, marginBottom: '4px' }}>{profile.full_name || 'Your Name'}</div>
              <div style={{ fontFamily: 'var(--font-inter)', fontSize: '11px', color: textMuted, overflow: 'hidden', textOverflow: 'ellipsis' }}>{profile.email}</div>
              <div style={{ display: 'flex', gap: '6px', marginTop: '10px', justifyContent: isMobile ? 'flex-start' : 'center', flexWrap: 'wrap' as const }}>
                <span style={{ fontFamily: 'var(--font-inter)', fontSize: '10px', fontWeight: 700, color: '#ffffff', background: plan === 'Premium' ? BRAND : '#64748b', padding: '3px 10px', borderRadius: '20px' }}>{plan}</span>
                {isAdmin && <span style={{ fontFamily: 'var(--font-inter)', fontSize: '10px', fontWeight: 700, color: accent, border: `1px solid ${accent}`, padding: '2px 9px', borderRadius: '20px' }}>Admin</span>}
              </div>
            </div>
          </div>

          {/* Account info */}
          <div style={{ ...card, padding: '20px 24px' }}>
            <div style={{ ...labelStyle, fontSize: '9px', letterSpacing: '0.12em', marginBottom: '14px' }}>Account</div>
            {[
              { label: 'Email', value: profile.email },
              { label: 'Plan', value: plan },
              { label: 'Role', value: roleLabel },
              { label: 'Member since', value: memberSince },
            ].map((item, i, arr) => (
              <div key={item.label} style={{ display: 'flex', justifyContent: 'space-between', gap: '12px', padding: '9px 0', borderBottom: i < arr.length - 1 ? `0.5px solid ${divider}` : 'none' }}>
                <span style={{ fontFamily: 'var(--font-inter)', fontSize: '12px', color: textMuted, flexShrink: 0 }}>{item.label}</span>
                <span style={{ fontFamily: 'var(--font-inter)', fontSize: '12px', fontWeight: 600, color: textPrimary, textAlign: 'right' as const, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' as const, minWidth: 0 }}>{item.value}</span>
              </div>
            ))}
          </div>

          {/* Password */}
          <div style={{ ...card, padding: '20px 24px' }}>
            <div style={{ ...labelStyle, fontSize: '9px', letterSpacing: '0.12em', marginBottom: '14px' }}>Change password</div>
            <div style={{ display: 'flex', flexDirection: 'column' as const, gap: '10px' }}>
              <div>
                <label style={labelStyle}>New password</label>
                <input type="password" value={newPassword} onChange={e => setNewPassword(e.target.value)} placeholder="Min. 8 characters" autoComplete="new-password" style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>Confirm password</label>
                <input type="password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} placeholder="Repeat new password" autoComplete="new-password" onKeyDown={e => e.key === 'Enter' && passwordReady && changePassword()} style={inputStyle} />
              </div>
              {passwordError && <p style={{ fontFamily: 'var(--font-inter)', fontSize: '11px', color: RED, margin: 0 }}>{passwordError}</p>}
              <button onClick={changePassword} disabled={!passwordReady} style={{ ...primaryButton(passwordReady, passwordSaved), width: '100%' }}>
                {savingPassword ? 'Updating…' : passwordSaved ? '✓ Password updated' : 'Update password'}
              </button>
            </div>
          </div>
        </div>

        {/* ── Right column ── */}
        <div style={{ display: 'flex', flexDirection: 'column' as const, gap: '12px', minWidth: 0 }}>

          {/* Profile form */}
          <div style={{ ...card, padding: isMobile ? '20px' : '28px 32px' }}>
            <div style={sectionTitle}>Personal information</div>
            <div style={sectionHint}>How you appear to mentors and other members.</div>
            <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', gap: '12px', marginBottom: '26px' }}>
              <div>
                <label style={labelStyle}>Full name</label>
                <input style={inputStyle} value={profile.full_name} onChange={e => setProfile(p => ({ ...p, full_name: e.target.value }))} placeholder="Your full name" />
              </div>
              <div>
                <label style={labelStyle}>Country</label>
                <input style={inputStyle} value={profile.country} onChange={e => setProfile(p => ({ ...p, country: e.target.value }))} placeholder="Belgium" />
              </div>
            </div>

            <div style={{ borderTop: `0.5px solid ${divider}`, paddingTop: '22px' }}>
              <div style={sectionTitle}>Trading profile</div>
              <div style={sectionHint}>Helps your mentor tailor feedback to you.</div>

              <div style={{ marginBottom: '18px' }}>
                <label style={labelStyle}>Experience level</label>
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' as const }}>
                  {EXPERIENCE_OPTIONS.map(exp => (
                    <button key={exp} onClick={() => setProfile(p => ({ ...p, experience: exp }))} style={chip(profile.experience === exp)}>{exp}</button>
                  ))}
                </div>
              </div>

              <div style={{ marginBottom: '18px' }}>
                <label style={labelStyle}>Preferred markets</label>
                {PAIR_GROUPS.map(group => (
                  <div key={group.label} style={{ marginBottom: '10px' }}>
                    <div style={{ fontFamily: 'var(--font-inter)', fontSize: '11px', color: textMuted, marginBottom: '6px' }}>{group.label}</div>
                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' as const }}>
                      {group.pairs.map(pair => (
                        <button key={pair} onClick={() => togglePair(pair)} style={chip(profile.preferred_pairs.includes(pair))}>{pair}</button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              <div style={{ marginBottom: '16px' }}>
                <label style={labelStyle}>Trading goals</label>
                <textarea value={profile.goals} onChange={e => setProfile(p => ({ ...p, goals: e.target.value }))} rows={3} placeholder="What do you want to achieve? What is your target monthly income from trading?" style={{ ...inputStyle, resize: 'vertical' as const }} />
              </div>

              <div>
                <label style={labelStyle}>Bio <span style={{ opacity: 0.6, textTransform: 'none' as const, letterSpacing: 0 }}>(optional)</span></label>
                <textarea value={profile.bio} onChange={e => setProfile(p => ({ ...p, bio: e.target.value }))} rows={2} placeholder="A short description about yourself..." style={{ ...inputStyle, resize: 'vertical' as const }} />
              </div>
            </div>

            {/* The one Save button for everything above */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '14px', marginTop: '22px', paddingTop: '18px', borderTop: `0.5px solid ${divider}`, flexWrap: 'wrap' as const }}>
              {saveError && <span style={{ fontFamily: 'var(--font-inter)', fontSize: '12px', color: RED, marginRight: 'auto' }}>{saveError}</span>}
              <button onClick={saveProfile} disabled={saving} style={{ ...primaryButton(!saving, saved), width: isMobile ? '100%' : 'auto' }}>
                {saving ? 'Saving…' : saved ? '✓ Saved' : 'Save profile'}
              </button>
            </div>
          </div>

          {/* Prop accounts */}
          <div style={{ ...card, padding: isMobile ? '20px' : '28px 32px' }}>
            <div style={sectionTitle}>Prop accounts</div>
            <div style={sectionHint}>The accounts you trade. They show up as suggestions in the Trade Log&apos;s Account field.</div>

            {!accountsAvailable ? (
              <div style={{ fontFamily: 'var(--font-inter)', fontSize: '12px', color: textMuted, fontStyle: 'italic' }}>Prop accounts are being set up and will be available soon.</div>
            ) : (
              <>
                {accounts.length > 0 && (
                  <div style={{ marginBottom: '16px', border: `0.5px solid ${divider}`, borderRadius: '12px', overflow: 'hidden' }}>
                    {accounts.map((a, i) => (
                      <div key={a.id} style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px 16px', borderBottom: i < accounts.length - 1 ? `0.5px solid ${divider}` : 'none', flexWrap: isMobile ? 'wrap' as const : 'nowrap' as const }}>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ fontFamily: 'var(--font-inter)', fontSize: '13px', fontWeight: 600, color: textPrimary }}>{a.firm}</div>
                          <div style={{ fontFamily: 'var(--font-inter)', fontSize: '11px', color: textMuted }}>{sizeLabel(a.size) || 'Size not set'}</div>
                        </div>
                        <select value={a.phase || 'Phase 1'} onChange={e => updatePhase(a.id, e.target.value)} style={{ ...inputStyle, width: 'auto', padding: '6px 10px', fontSize: '12px', fontWeight: 600, color: a.phase === 'Funded' ? GREEN : textPrimary, cursor: 'pointer' }}>
                          {PROP_PHASES.map(p => <option key={p} value={p}>{p}</option>)}
                        </select>
                        <button onClick={() => removeAccount(a.id)} title="Remove account" style={{ background: 'none', border: 'none', color: textMuted, cursor: 'pointer', fontSize: '16px', padding: '4px 6px' }}>×</button>
                      </div>
                    ))}
                  </div>
                )}

                <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : 'minmax(0, 1.4fr) minmax(0, 1fr) minmax(0, 1fr) auto', gap: '10px', alignItems: 'end' }}>
                  <div>
                    <label style={labelStyle}>Prop firm</label>
                    <input style={inputStyle} value={newFirm} onChange={e => setNewFirm(e.target.value)} onKeyDown={e => e.key === 'Enter' && addAccount()} placeholder="e.g. FTMO, Topstep, Apex" maxLength={40} />
                  </div>
                  <div>
                    <label style={labelStyle}>Account size</label>
                    <select style={{ ...inputStyle, cursor: 'pointer' }} value={newSize} onChange={e => setNewSize(e.target.value)}>
                      {SIZE_OPTIONS.map(s => <option key={s} value={s}>{sizeLabel(s)}</option>)}
                    </select>
                  </div>
                  <div>
                    <label style={labelStyle}>Phase</label>
                    <select style={{ ...inputStyle, cursor: 'pointer' }} value={newPhase} onChange={e => setNewPhase(e.target.value)}>
                      {PROP_PHASES.map(p => <option key={p} value={p}>{p}</option>)}
                    </select>
                  </div>
                  <button onClick={addAccount} disabled={!newFirm.trim() || accountBusy} style={{ ...primaryButton(!!newFirm.trim() && !accountBusy), padding: '11px 18px' }}>
                    {accountBusy ? 'Adding…' : '+ Add'}
                  </button>
                </div>
                {accountError && <p style={{ fontFamily: 'var(--font-inter)', fontSize: '11px', color: RED, margin: '10px 0 0' }}>{accountError}</p>}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
