'use client'
import { useEffect, useState, useRef, type CSSProperties } from 'react'
import { supabase } from '@/lib/supabase'
import { ListSkeleton } from '@/components/Loaders'

type PostType = 'payout' | 'certificate'

type WallPost = {
  id: string
  user_id: string
  screenshot_url: string | null
  amount: number
  caption: string | null
  is_public: boolean
  created_at: string
  post_type: PostType | null
}

const BRAND = '#2B5EA7'
const GREEN = '#22c55e'

// ── Money formatting: all payouts are in dollars, e.g. $54,920 ──
function formatMoney(amount: number) {
  return `$${Math.round(amount).toLocaleString('en-US')}`
}

// A post without a real dollar amount is a certificate, even if it was saved as a payout (older posts), so it never shows "+$0".
function postType(p: WallPost): PostType { return p.post_type === 'certificate' || !(Number(p.amount) > 0) ? 'certificate' : 'payout' }

// ── Line icons (replace emojis) ──
function Icon({ name, size = 14, color = 'currentColor', style }: { name: 'globe' | 'lock' | 'camera' | 'trash' | 'close' | 'award' | 'loader' | 'layers'; size?: number; color?: string; style?: CSSProperties }) {
  const common = { width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: color, strokeWidth: 1.75, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, style: { display: 'block', flexShrink: 0, ...style } }
  switch (name) {
    case 'globe': return <svg {...common}><circle cx="12" cy="12" r="9" /><path d="M3 12h18" /><path d="M12 3a14 14 0 0 1 0 18a14 14 0 0 1 0-18" /></svg>
    case 'lock': return <svg {...common}><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></svg>
    case 'camera': return <svg {...common}><path d="M4 8h3l2-3h6l2 3h3a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z" /><circle cx="12" cy="13.5" r="3.5" /></svg>
    case 'trash': return <svg {...common}><path d="M4 7h16" /><path d="M10 11v6M14 11v6" /><path d="M6 7l1 13h10l1-13" /><path d="M9 7V4h6v3" /></svg>
    case 'close': return <svg {...common}><path d="M6 6l12 12M18 6L6 18" /></svg>
    case 'award': return <svg {...common}><circle cx="12" cy="9" r="6" /><path d="M8.5 14L7 22l5-3 5 3-1.5-8" /></svg>
    case 'layers': return <svg {...common}><path d="M12 3l9 5-9 5-9-5 9-5z" /><path d="M3 13l9 5 9-5" /></svg>
    case 'loader': return <svg {...common}><path d="M12 3a9 9 0 1 0 9 9" /></svg>
  }
}

function SegmentedControl({ options, value, onChange, dark }: {
  options: { label: string; value: string; count?: number }[]
  value: string
  onChange: (v: string) => void
  dark: boolean
}) {
  const cardBg = dark ? '#0f1825' : '#ffffff'
  const cardBorder = dark ? 'rgba(255,255,255,0.07)' : 'rgba(26,26,26,0.08)'
  const inactive = dark ? 'rgba(255,255,255,0.62)' : '#5c5448'
  const activeIdx = Math.max(0, options.findIndex(o => o.value === value))
  return (
    <div style={{ position: 'relative', display: 'flex', background: dark ? 'rgba(255,255,255,0.06)' : 'rgba(26,26,26,0.06)', borderRadius: '10px', padding: '3px' }}>
      <div style={{ position: 'absolute', top: '3px', left: `calc(3px + ${activeIdx} * (100% - 6px) / ${options.length})`, width: `calc((100% - 6px) / ${options.length})`, height: 'calc(100% - 6px)', background: cardBg, borderRadius: '7px', boxShadow: dark ? '0 2px 8px rgba(0,0,0,0.4)' : '0 2px 8px rgba(0,0,0,0.12)', border: `0.5px solid ${cardBorder}`, transition: 'left 0.2s cubic-bezier(0.4, 0, 0.2, 1)', zIndex: 0 }} />
      {options.map(opt => (
        <button key={opt.value} onClick={() => onChange(opt.value)} style={{ flex: 1, padding: '7px 14px', background: 'transparent', border: 'none', color: value === opt.value ? (dark ? '#e0ecf8' : '#1a1a1a') : inactive, fontFamily: 'var(--font-inter)', fontSize: '11px', cursor: 'pointer', position: 'relative', zIndex: 1, fontWeight: value === opt.value ? '600' : '500', transition: 'color 0.2s ease', borderRadius: '7px', whiteSpace: 'nowrap' as const, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
          {opt.label}
          {opt.count !== undefined && (
            <span style={{ background: value === opt.value ? (dark ? 'rgba(122,174,232,0.2)' : 'rgba(43,94,167,0.1)') : (dark ? 'rgba(255,255,255,0.1)' : 'rgba(26,26,26,0.08)'), color: value === opt.value ? (dark ? '#7aaee8' : BRAND) : inactive, fontSize: '9px', fontWeight: '700', padding: '1px 6px', borderRadius: '10px', lineHeight: '14px' }}>{opt.count}</span>
          )}
        </button>
      ))}
    </div>
  )
}

type FormState = { post_type: PostType; amount: string; caption: string; is_public: boolean }
const EMPTY_FORM: FormState = { post_type: 'payout', amount: '', caption: '', is_public: true }

function ChoiceButton({ selected, onClick, children, inputBg, inputBorder, textMuted }: { selected: boolean; onClick: () => void; children: React.ReactNode; inputBg: string; inputBorder: string; textMuted: string }) {
  return (
    <button type="button" onClick={onClick} style={{ flex: 1, padding: '12px', background: selected ? BRAND : inputBg, border: `0.5px solid ${selected ? BRAND : inputBorder}`, borderRadius: '10px', color: selected ? '#ffffff' : textMuted, fontFamily: 'var(--font-inter)', fontSize: '12px', cursor: 'pointer', fontWeight: '600', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
      {children}
    </button>
  )
}

function PostForm({ form, setForm, screenshotUrl, setScreenshotUrl, uploading, saving, isMobile, dark, cardBg, cardBorder, textPrimary, textMuted, inputBg, inputBorder, fileRef, onUpload, onSave, onClose }: {
  form: FormState
  setForm: (f: FormState) => void
  screenshotUrl: string
  setScreenshotUrl: (u: string) => void
  uploading: boolean
  saving: boolean
  isMobile: boolean
  dark: boolean
  cardBg: string
  cardBorder: string
  textPrimary: string
  textMuted: string
  inputBg: string
  inputBorder: string
  fileRef: React.RefObject<HTMLInputElement | null>
  onUpload: (file: File) => void
  onSave: () => void
  onClose: () => void
}) {
  const isPayout = form.post_type === 'payout'
  const canSave = isPayout ? !!form.amount && parseFloat(form.amount) > 0 : !!screenshotUrl
  const label: CSSProperties = { display: 'block', fontFamily: 'var(--font-inter)', fontSize: '9px', color: textMuted, letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: '8px' }
  const choice = { inputBg, inputBorder, textMuted }

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 200, display: 'flex', flexDirection: isMobile ? 'column' : 'row' as const, background: 'rgba(0,0,0,0.35)' }} onClick={onClose}>
      <div style={{ flex: 1 }} />
      <div
        style={{ width: isMobile ? '100%' : '440px', height: isMobile ? 'auto' : 'calc(100vh - 24px)', margin: isMobile ? 0 : '12px', maxHeight: isMobile ? '92vh' : undefined, background: cardBg, boxShadow: '0 8px 40px rgba(0,0,0,0.3)', padding: isMobile ? '20px 20px calc(20px + env(safe-area-inset-bottom))' : '36px 32px', overflowY: 'auto' as const, display: 'flex', flexDirection: 'column' as const, gap: '18px', borderRadius: isMobile ? '16px 16px 0 0' : '16px', boxSizing: 'border-box' as const }}
        onClick={e => e.stopPropagation()}
      >
        {isMobile && (
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '-6px', marginTop: '-4px' }}>
            <div style={{ width: '36px', height: '4px', background: dark ? 'rgba(255,255,255,0.15)' : 'rgba(26,26,26,0.12)', borderRadius: '2px' }} />
          </div>
        )}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ fontFamily: 'var(--font-playfair)', fontSize: isMobile ? '20px' : '22px', fontWeight: '700', color: textPrimary }}>Post to the Wall</div>
          <button onClick={onClose} aria-label="Close" style={{ background: 'none', border: 'none', color: textMuted, cursor: 'pointer', padding: '4px' }}><Icon name="close" size={18} /></button>
        </div>

        {/* Type */}
        <div>
          <label style={label}>What are you posting?</label>
          <div style={{ display: 'flex', gap: '8px' }}>
            <ChoiceButton {...choice} selected={isPayout} onClick={() => setForm({ ...form, post_type: 'payout' })}>Payout</ChoiceButton>
            <ChoiceButton {...choice} selected={!isPayout} onClick={() => setForm({ ...form, post_type: 'certificate' })}><Icon name="award" size={14} />Eval certificate</ChoiceButton>
          </div>
        </div>

        <div style={{ fontFamily: 'var(--font-inter)', fontSize: '12px', color: textMuted, lineHeight: '1.6', padding: '12px 16px', background: dark ? 'rgba(43,94,167,0.10)' : 'rgba(43,94,167,0.05)', border: '0.5px solid rgba(43,94,167,0.25)', borderRadius: '10px' }}>
          {isPayout ? 'Share your payout with the community. Every post is proof that the blueprint works.' : 'Passed a phase? Post your certificate so the community sees your progress.'}
        </div>

        {/* Screenshot */}
        <div>
          <label style={label}>{isPayout ? 'Screenshot' : 'Certificate'}</label>
          {screenshotUrl ? (
            <div style={{ position: 'relative', width: '100%', height: '160px', borderRadius: '10px', overflow: 'hidden', border: `0.5px solid ${cardBorder}` }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={screenshotUrl} alt="upload" style={{ width: '100%', height: '100%', objectFit: 'contain', background: dark ? '#0d1e36' : 'rgba(0,0,0,0.04)' }} />
              <button onClick={() => setScreenshotUrl('')} aria-label="Remove" style={{ position: 'absolute', top: '8px', right: '8px', background: 'rgba(0,0,0,0.7)', border: 'none', borderRadius: '50%', width: '28px', height: '28px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Icon name="close" size={12} color="#ffffff" /></button>
            </div>
          ) : (
            <button onClick={() => fileRef.current?.click()} disabled={uploading} style={{ width: '100%', height: '130px', background: inputBg, border: `1.5px dashed ${inputBorder}`, borderRadius: '10px', cursor: 'pointer', display: 'flex', flexDirection: 'column' as const, alignItems: 'center', justifyContent: 'center', gap: '10px', color: textMuted }}>
              <Icon name={uploading ? 'loader' : 'camera'} size={26} />
              <span style={{ fontFamily: 'var(--font-inter)', fontSize: '12px' }}>{uploading ? 'Uploading...' : isPayout ? 'Upload payout screenshot' : 'Upload certificate (required)'}</span>
            </button>
          )}
          <input ref={fileRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={e => { const file = e.target.files?.[0]; if (file) onUpload(file) }} />
        </div>

        {/* Amount in dollars (payouts only) */}
        {isPayout && (
          <div>
            <label style={label}>Payout amount ($)</label>
            <div style={{ display: 'flex', gap: '8px' }}>
              <input className="fc-num" type="number" step="any" min="0" placeholder="1250" value={form.amount} onChange={e => setForm({ ...form, amount: e.target.value })} style={{ flex: 1, minWidth: 0, background: inputBg, border: `0.5px solid ${inputBorder}`, borderRadius: '10px', padding: '12px 14px', fontFamily: 'var(--font-inter)', fontSize: '20px', color: parseFloat(form.amount) > 0 ? GREEN : textPrimary, outline: 'none', boxSizing: 'border-box' as const }} />
            </div>
          </div>
        )}

        <div>
          <label style={label}>Caption <span style={{ opacity: 0.5 }}>(optional)</span></label>
          <textarea value={form.caption} onChange={e => setForm({ ...form, caption: e.target.value })} rows={3} placeholder={isPayout ? 'First funded payout. The blueprint works.' : 'Phase 1 passed on the 100K challenge.'} style={{ width: '100%', background: inputBg, border: `0.5px solid ${inputBorder}`, borderRadius: '10px', padding: '12px 14px', fontFamily: 'var(--font-playfair)', fontStyle: 'italic', fontSize: '14px', color: textPrimary, outline: 'none', resize: 'none' as const, boxSizing: 'border-box' as const }} />
        </div>

        <div>
          <label style={label}>Visibility</label>
          <div style={{ display: 'flex', gap: '8px' }}>
            <ChoiceButton {...choice} selected={form.is_public} onClick={() => setForm({ ...form, is_public: true })}><Icon name="globe" />Public</ChoiceButton>
            <ChoiceButton {...choice} selected={!form.is_public} onClick={() => setForm({ ...form, is_public: false })}><Icon name="lock" />Private</ChoiceButton>
          </div>
        </div>

        <button onClick={onSave} disabled={saving || !canSave} style={{ background: BRAND, color: '#ffffff', fontFamily: 'var(--font-inter)', fontSize: '12px', letterSpacing: '0.1em', textTransform: 'uppercase' as const, padding: '14px', border: 'none', cursor: saving || !canSave ? 'not-allowed' : 'pointer', borderRadius: '10px', fontWeight: '700', opacity: saving || !canSave ? 0.6 : 1, marginTop: 'auto' }}>
          {saving ? 'Posting...' : 'Post to Wall →'}
        </button>
      </div>
    </div>
  )
}

export default function TradingWall() {
  const [dark, setDark] = useState(false)
  const [isMobile, setIsMobile] = useState(false)
  const [tab, setTab] = useState('public')
  const [typeFilter, setTypeFilter] = useState<'both' | PostType>('both')
  const [allPublic, setAllPublic] = useState<WallPost[]>([])
  const [myPosts, setMyPosts] = useState<WallPost[]>([])
  const [loading, setLoading] = useState(true)
  const [userId, setUserId] = useState<string | null>(null)
  const [profileNames, setProfileNames] = useState<Record<string, string>>({})
  const [showForm, setShowForm] = useState(false)
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [screenshotUrl, setScreenshotUrl] = useState('')
  const [form, setForm] = useState<FormState>(EMPTY_FORM)
  const [postError, setPostError] = useState('')
  const [lightbox, setLightbox] = useState<string | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)

  // Close the full-size certificate view with Escape
  useEffect(() => {
    if (!lightbox) return
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setLightbox(null) }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [lightbox])

  useEffect(() => {
    const saved = localStorage.getItem('fc-dark-mode')
    if (saved === 'true') setDark(true)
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
      if (!session) return
      setUserId(session.user.id)
      loadAll(session.user.id)
    })
  }, [])

  async function loadAll(uid: string) {
    setLoading(true)
    const [{ data: pub }, { data: mine }] = await Promise.all([
      supabase.from('wall_posts').select('*').eq('is_public', true).order('created_at', { ascending: false }),
      supabase.from('wall_posts').select('*').eq('user_id', uid).order('created_at', { ascending: false }),
    ])
    setAllPublic(pub || [])
    setMyPosts(mine || [])
    const allPosts = [...(pub || []), ...(mine || [])]
    const userIds = [...new Set(allPosts.map(p => p.user_id))]
    if (userIds.length > 0) {
      let { data: profiles, error: viewError } = await supabase.from('public_profiles').select('id, full_name').in('id', userIds)
      // Fallback for before the database update is run.
      if (viewError) ({ data: profiles } = await supabase.from('profiles').select('id, full_name').in('id', userIds))
      if (profiles) {
        const nameMap: Record<string, string> = {}
        profiles.forEach(p => { nameMap[p.id] = p.full_name?.split(' ')[0] || 'Member' })
        setProfileNames(nameMap)
      }
    }
    setLoading(false)
  }

  async function uploadScreenshot(file: File) {
    if (!userId) return
    setUploading(true)
    const ext = file.name.split('.').pop()
    const path = `${userId}/${Date.now()}.${ext}`
    const { data: uploadData, error } = await supabase.storage.from('wall-screenshots').upload(path, file)
    if (!error && uploadData) {
      const { data: urlData } = supabase.storage.from('wall-screenshots').getPublicUrl(uploadData.path)
      setScreenshotUrl(urlData.publicUrl)
    }
    setUploading(false)
  }

  async function savePost() {
    if (!userId) return
    const isPayout = form.post_type === 'payout'
    if (isPayout && !(parseFloat(form.amount) > 0)) return
    if (!isPayout && !screenshotUrl) return
    setSaving(true)
    setPostError('')
    const base = {
      user_id: userId,
      screenshot_url: screenshotUrl || null,
      amount: isPayout ? parseFloat(form.amount) : 0,
      caption: form.caption,
      is_public: form.is_public,
    }
    let { error } = await supabase.from('wall_posts').insert({ ...base, post_type: form.post_type })
    // If the database update (supabase/security.sql) hasn't been run yet, the new columns don't exist: save a plain payout instead.
    if (error && /post_type/.test(error.message) && isPayout) {
      ({ error } = await supabase.from('wall_posts').insert(base))
    }
    setSaving(false)
    if (error) { setPostError(error.message); return }
    setForm(EMPTY_FORM)
    setScreenshotUrl('')
    setShowForm(false)
    loadAll(userId)
  }

  async function deletePost(id: string) {
    await supabase.from('wall_posts').delete().eq('id', id)
    if (userId) loadAll(userId)
  }

  async function togglePublic(post: WallPost) {
    await supabase.from('wall_posts').update({ is_public: !post.is_public }).eq('id', post.id)
    if (userId) loadAll(userId)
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

  // ── What's shown: the wall (public / mine) then the type filter ──
  const wallPosts = tab === 'public' ? allPublic : myPosts
  const posts = typeFilter === 'both' ? wallPosts : wallPosts.filter(p => postType(p) === typeFilter)

  // ── Stats follow the selected wall ──
  const countedPayouts = wallPosts.filter(p => postType(p) === 'payout')
  const totalPayouts = countedPayouts.reduce((s, p) => s + (p.amount || 0), 0)
  const biggest = countedPayouts.reduce<WallPost | null>((best, p) => (!best || p.amount > best.amount ? p : best), null)
  const certificateCount = wallPosts.filter(p => postType(p) === 'certificate').length
  const totalLabel = formatMoney(totalPayouts)

  const stats = tab === 'public'
    ? [
        { label: 'Total Payouts', value: totalLabel, color: GREEN },
        { label: 'Members Posted', value: `${new Set(wallPosts.map(p => p.user_id)).size}`, color: '#ffffff' },
        { label: 'Biggest Payout', value: biggest ? formatMoney(biggest.amount) : '—', color: '#7aaee8' },
        { label: 'Certificates', value: certificateCount.toLocaleString('en-US'), color: '#ffffff' },
      ]
    : [
        { label: 'Your Payouts', value: totalLabel, color: GREEN },
        { label: 'Payout Posts', value: `${countedPayouts.length}`, color: '#ffffff' },
        { label: 'Your Biggest', value: biggest ? formatMoney(biggest.amount) : '—', color: '#7aaee8' },
        { label: 'Certificates', value: certificateCount.toLocaleString('en-US'), color: '#ffffff' },
      ]

  const typeOptions = [
    { label: 'Both', value: 'both' },
    { label: 'Payouts', value: 'payout', count: wallPosts.filter(p => postType(p) === 'payout').length },
    { label: 'Certificates', value: 'certificate', count: certificateCount },
  ]

  const postButton = (label: string, small = false) => (
    <button onClick={() => { setPostError(''); setShowForm(true) }} style={{ background: BRAND, color: '#ffffff', fontFamily: 'var(--font-inter)', fontSize: '11px', letterSpacing: small ? '0.08em' : '0.1em', textTransform: 'uppercase' as const, padding: small ? '10px 14px' : '10px 20px', border: 'none', cursor: 'pointer', borderRadius: '10px', fontWeight: '700', whiteSpace: 'nowrap' as const, flexShrink: 0 }}>{label}</button>
  )

  const emptyText = typeFilter === 'certificate'
    ? (tab === 'public' ? 'No certificates posted yet.' : 'You have not posted any certificates yet.')
    : (tab === 'public' ? 'Nothing posted yet.' : 'You have not posted anything yet.')

  return (
    <div style={{ padding: isMobile ? '20px 16px' : '40px 48px', background: bg, minHeight: '100vh' }}>

      {showForm && (
        <PostForm
          form={form} setForm={setForm} screenshotUrl={screenshotUrl} setScreenshotUrl={setScreenshotUrl}
          uploading={uploading} saving={saving} isMobile={isMobile} dark={dark}
          cardBg={cardBg} cardBorder={cardBorder} textPrimary={textPrimary} textMuted={textMuted}
          inputBg={inputBg} inputBorder={inputBorder} fileRef={fileRef}
          onUpload={uploadScreenshot} onSave={savePost} onClose={() => setShowForm(false)}
        />
      )}

      {/* Header */}
      <div style={{ marginBottom: isMobile ? '16px' : '24px' }}>
        <div style={{ fontFamily: 'var(--font-inter)', fontSize: '10px', color: accent, letterSpacing: '0.18em', textTransform: 'uppercase' as const, marginBottom: isMobile ? '6px' : '10px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div style={{ width: isMobile ? '16px' : '24px', height: '1px', background: accent }} />Trading Wall
        </div>
        {isMobile ? (
          <>
            <h1 style={{ fontFamily: 'var(--font-playfair)', fontSize: '28px', fontWeight: '700', color: textPrimary, letterSpacing: '-1px', lineHeight: 1, marginBottom: '12px' }}>Wall of Proof.</h1>
            <div style={{ display: 'flex', gap: '8px', marginBottom: '8px' }}>
              <div style={{ flex: 1 }}>
                <SegmentedControl options={[{ label: 'Public', value: 'public', count: allPublic.length }, { label: 'My Posts', value: 'personal', count: myPosts.length }]} value={tab} onChange={setTab} dark={dark} />
              </div>
              {postButton('+ Post', true)}
            </div>
            <SegmentedControl options={typeOptions} value={typeFilter} onChange={v => setTypeFilter(v as 'both' | PostType)} dark={dark} />
          </>
        ) : (
          <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: '16px', flexWrap: 'wrap' as const }}>
            <h1 style={{ fontFamily: 'var(--font-playfair)', fontSize: '40px', fontWeight: '700', color: textPrimary, letterSpacing: '-1.5px', lineHeight: 1 }}>Wall of Proof.</h1>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' as const }}>
              <SegmentedControl options={[{ label: 'Public Wall', value: 'public', count: allPublic.length }, { label: 'My Wall', value: 'personal', count: myPosts.length }]} value={tab} onChange={setTab} dark={dark} />
              <SegmentedControl options={typeOptions} value={typeFilter} onChange={v => setTypeFilter(v as 'both' | PostType)} dark={dark} />
              {postButton('+ Post to Wall')}
            </div>
          </div>
        )}
      </div>

      {postError && (
        <div style={{ marginBottom: '16px', padding: '12px 16px', borderRadius: '10px', background: 'rgba(220,50,50,0.08)', border: '0.5px solid rgba(220,50,50,0.3)', fontFamily: 'var(--font-inter)', fontSize: '12px', color: '#dc3232' }}>Could not post: {postError}</div>
      )}

      {/* Stats banner (follows Public Wall / My Wall) */}
      <div style={{ background: '#0d1e36', borderRadius: '16px', padding: isMobile ? '16px' : '20px 28px', marginBottom: isMobile ? '16px' : '24px', boxShadow: '0 4px 24px rgba(0,0,0,0.3)', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at 30% 50%, rgba(34,197,94,0.08) 0%, transparent 60%)', pointerEvents: 'none' }} />
        <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr 1fr' : 'repeat(4, 1fr)', gap: isMobile ? '14px' : '0', position: 'relative' }}>
          {stats.map((stat, i) => (
            <div key={i} style={{ textAlign: 'center' as const }}>
              <div className="fc-num" style={{ fontFamily: 'var(--font-inter)', fontSize: isMobile ? '20px' : '28px', fontWeight: '700', color: stat.color, lineHeight: 1.1, marginBottom: '4px' }}>{stat.value}</div>
              <div style={{ fontFamily: 'var(--font-inter)', fontSize: isMobile ? '9px' : '10px', color: 'rgba(255,255,255,0.45)', letterSpacing: '0.08em', textTransform: 'uppercase' as const }}>{stat.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Posts */}
      {loading ? (
        <ListSkeleton dark={dark} rows={6} height={260} grid />
      ) : posts.length === 0 ? (
        <div style={{ background: '#0d1e36', borderRadius: '16px', padding: isMobile ? '48px 24px' : '80px', textAlign: 'center' as const }}>
          <div style={{ fontFamily: 'var(--font-playfair)', fontStyle: 'italic', fontSize: isMobile ? '16px' : '20px', color: 'rgba(255,255,255,0.6)', marginBottom: '8px' }}>{emptyText}</div>
          <div style={{ fontFamily: 'var(--font-inter)', fontSize: '12px', color: 'rgba(255,255,255,0.35)', marginBottom: '28px' }}>
            {tab === 'public' ? 'Be the first to prove the blueprint works.' : 'Post your first payout or certificate and inspire the community.'}
          </div>
          {postButton('+ Post to Wall')}
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : 'repeat(3, 1fr)', gap: '16px', alignItems: 'stretch' }}>
          {posts.map(post => {
            const isOwner = post.user_id === userId
            const name = profileNames[post.user_id] || 'Member'
            const type = postType(post)
            const isCert = type === 'certificate'
            const color = isCert ? (dark ? '#7aaee8' : BRAND) : GREEN
            const tint = isCert ? (dark ? 'rgba(122,174,232,0.06)' : 'rgba(43,94,167,0.03)') : (dark ? 'rgba(34,197,94,0.04)' : 'rgba(34,197,94,0.02)')
            const headerLabel = isCert ? 'Eval Certificate' : 'Certified Payout'
            return (
              <div key={post.id} style={{
                background: cardBg,
                borderTop: `3px solid ${color}`,
                borderRight: `0.5px solid ${cardBorder}`,
                borderBottom: `0.5px solid ${cardBorder}`,
                borderLeft: `0.5px solid ${cardBorder}`,
                borderRadius: '16px',
                boxShadow: cardShadow,
                overflow: 'hidden',
                display: 'flex',
                flexDirection: 'column' as const,
                height: '100%',
              }}>
                {/* Header: fixed height so every card lines up */}
                <div style={{ padding: isMobile ? '16px 16px 12px' : '20px 20px 14px', background: tint, minHeight: isMobile ? '64px' : '74px', boxSizing: 'border-box' as const }}>
                  <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '8px' }}>
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontFamily: 'var(--font-inter)', fontSize: '9px', color, letterSpacing: '0.1em', textTransform: 'uppercase' as const, marginBottom: '6px' }}>{headerLabel}</div>
                      {isCert ? (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontFamily: 'var(--font-playfair)', fontSize: isMobile ? '20px' : '22px', fontWeight: '700', color: textPrimary, lineHeight: 1.1 }}>
                          <Icon name="award" size={isMobile ? 20 : 22} color={color} />Challenge passed
                        </div>
                      ) : (
                        <div className="fc-num" style={{ fontFamily: 'var(--font-inter)', fontSize: isMobile ? '28px' : '34px', fontWeight: '700', color, lineHeight: 1, textShadow: dark ? '0 0 20px rgba(34,197,94,0.3)' : 'none' }}>
                          +{formatMoney(post.amount)}
                        </div>
                      )}
                    </div>
                    {isOwner && (
                      <div style={{ display: 'flex', gap: '4px', flexShrink: 0 }}>
                        <button onClick={() => togglePublic(post)} style={{ background: 'none', border: `0.5px solid ${cardBorder}`, borderRadius: '6px', padding: '5px 7px', cursor: 'pointer', color: textMuted }} title={post.is_public ? 'Public: click to make private' : 'Private: click to make public'}>
                          <Icon name={post.is_public ? 'globe' : 'lock'} size={13} />
                        </button>
                        <button onClick={() => deletePost(post.id)} style={{ background: 'none', border: `0.5px solid ${cardBorder}`, borderRadius: '6px', padding: '5px 7px', cursor: 'pointer', color: textMuted }} title="Delete post">
                          <Icon name="trash" size={13} />
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {/* Screenshot */}
                {post.screenshot_url ? (
                  <button
                    onClick={() => setLightbox(post.screenshot_url)}
                    aria-label="Open full size"
                    title="Tap to view full size"
                    style={{ position: 'relative', width: '100%', aspectRatio: '16/9', overflow: 'hidden', flexShrink: 0, padding: 0, border: 'none', cursor: 'zoom-in', background: '#0d1e36', display: 'block' }}
                  >
                    {/* Blurred copy fills the empty space behind the full image */}
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={post.screenshot_url} alt="" aria-hidden="true" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', filter: 'blur(18px) brightness(0.55)', transform: 'scale(1.15)' }} />
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={post.screenshot_url} alt={isCert ? 'certificate' : 'payout'} style={{ position: 'relative', width: '100%', height: '100%', objectFit: 'contain', display: 'block' }} />
                  </button>
                ) : (
                  <div style={{ width: '100%', aspectRatio: '16/9', background: dark ? 'rgba(255,255,255,0.02)' : 'rgba(0,0,0,0.02)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <Icon name="camera" size={30} color={textMuted} style={{ opacity: 0.4 }} />
                  </div>
                )}

                {/* Footer: caption grows, author row stays at the bottom */}
                <div style={{ padding: isMobile ? '14px 16px' : '16px 20px', flex: 1, display: 'flex', flexDirection: 'column' as const, justifyContent: 'space-between', gap: '12px' }}>
                  {post.caption ? (
                    <p style={{ fontFamily: 'var(--font-playfair)', fontStyle: 'italic', fontSize: '13px', color: textPrimary, lineHeight: '1.6', margin: 0 }}>
                      &ldquo;{post.caption}&rdquo;
                    </p>
                  ) : <div />}
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <div style={{ width: '28px', height: '28px', background: `linear-gradient(135deg, ${BRAND}, #7aaee8)`, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                        <span style={{ fontFamily: 'var(--font-inter)', fontSize: '11px', color: '#ffffff', fontWeight: '700' }}>{name[0].toUpperCase()}</span>
                      </div>
                      <div>
                        <div style={{ fontFamily: 'var(--font-inter)', fontSize: '11px', color: textPrimary, fontWeight: '600' }}>{name}</div>
                        <div style={{ fontFamily: 'var(--font-inter)', fontSize: '9px', color: textMuted }}>{new Date(post.created_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</div>
                      </div>
                    </div>
                    {!post.is_public && isOwner && (
                      <span style={{ display: 'flex', alignItems: 'center', gap: '4px', fontFamily: 'var(--font-inter)', fontSize: '9px', color: textMuted, background: dark ? 'rgba(255,255,255,0.05)' : 'rgba(26,26,26,0.04)', padding: '3px 8px', borderRadius: '4px' }}><Icon name="lock" size={10} />Private</span>
                    )}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Full-size certificate / payout view */}
      {lightbox && (
        <div
          onClick={() => setLightbox(null)}
          style={{ position: 'fixed', inset: 0, zIndex: 1000, background: 'rgba(5,12,24,0.92)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: isMobile ? '16px' : '40px', cursor: 'zoom-out' }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={lightbox} alt="full size" style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain', borderRadius: '8px', boxShadow: '0 20px 60px rgba(0,0,0,0.5)' }} />
          <button onClick={() => setLightbox(null)} aria-label="Close" style={{ position: 'absolute', top: '16px', right: '16px', background: 'rgba(255,255,255,0.12)', border: 'none', borderRadius: '50%', width: '36px', height: '36px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Icon name="close" size={14} color="#ffffff" /></button>
        </div>
      )}
    </div>
  )
}
