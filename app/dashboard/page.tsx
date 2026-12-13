'use client'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { useDarkMode, useIncognito } from '@/lib/hooks'
import { getTheme } from '@/lib/styles'
import { usd } from '@/lib/money'
import { loadMemberSchedule, sessionTimeLabel, isRestType, sessionTitle, sessionDetail, Session, MemberSchedule } from '@/lib/schedule'

// Real time zones, so summer/winter time (GMT/BST, EST/EDT, AEST/AEDT) is always right.
// `label` is only used for zones without daylight saving, where browsers show "GMT+9" instead of a name.
const CLOCKS = [
  { city: 'London',   zone: 'Europe/London',    locale: 'en-GB', label: '',    openH: 8, closeH: 17 },
  { city: 'New York', zone: 'America/New_York', locale: 'en-US', label: '',    openH: 9, closeH: 17 },
  { city: 'Tokyo',    zone: 'Asia/Tokyo',       locale: 'en-US', label: 'JST', openH: 9, closeH: 18 },
  { city: 'Dubai',    zone: 'Asia/Dubai',       locale: 'en-US', label: 'GST', openH: 8, closeH: 17 },
  { city: 'Sydney',   zone: 'Australia/Sydney', locale: 'en-AU', label: '',    openH: 7, closeH: 16 },
]

type Clock = typeof CLOCKS[number]

function zoneParts(c: Clock) {
  const parts = new Intl.DateTimeFormat(c.locale, {
    timeZone: c.zone, hour: '2-digit', minute: '2-digit', hourCycle: 'h23', weekday: 'short', timeZoneName: 'short',
  }).formatToParts(new Date())
  const get = (type: string) => parts.find(p => p.type === type)?.value ?? ''
  return { hour: parseInt(get('hour'), 10) % 24, minute: parseInt(get('minute'), 10), weekday: get('weekday'), zoneName: get('timeZoneName') }
}

function getTime(c: Clock): string {
  const { hour, minute } = zoneParts(c)
  return `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`
}

function getZoneLabel(c: Clock): string {
  return c.label || zoneParts(c).zoneName
}

function isMarketOpen(c: Clock): boolean {
  const { hour, minute, weekday } = zoneParts(c)
  if (weekday === 'Sat' || weekday === 'Sun') return false
  const mins = hour * 60 + minute
  return mins >= c.openH * 60 && mins < c.closeH * 60
}

const QUOTES = [
  'The goal is not to be right. The goal is to follow the process.',
  'Patience is not passive. It is concentrated strength.',
  'Every mistake studied is a future profit protected.',
  'The market rewards discipline, not intelligence.',
  'Flow state is not found. It is built, one session at a time.',
  'Your journal is your edge. Read it more than your charts.',
  'Consistency is the only strategy that compounds.',
]

function CircleGauge({ value, max, color, label, dark }: { value: number; max: number; color: string; label: string; dark: boolean }) {
  const size = 72; const strokeWidth = 7; const radius = (size - strokeWidth) / 2
  const circumference = 2 * Math.PI * radius
  const fill = Math.min(value / max, 1) * circumference
  return (
    <div style={{ position: 'relative', width: size, height: size, flexShrink: 0 }}>
      <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
        <circle cx={size/2} cy={size/2} r={radius} fill="none" stroke={dark ? 'rgba(255,255,255,0.06)' : 'rgba(26,26,26,0.06)'} strokeWidth={strokeWidth} />
        <circle cx={size/2} cy={size/2} r={radius} fill="none" stroke={color} strokeWidth={strokeWidth} strokeDasharray={`${fill} ${circumference}`} strokeLinecap="round" />
      </svg>
      <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <span className="fc-num" style={{ fontFamily: 'var(--font-inter)', fontSize: '12px', fontWeight: '700', color }}>{label}</span>
      </div>
    </div>
  )
}

function WinRateCircle({ winRate, beRate, dark }: { winRate: number; beRate: number; dark: boolean }) {
  const size = 72; const strokeWidth = 7; const radius = (size - strokeWidth) / 2
  const circumference = 2 * Math.PI * radius
  const lossRate = Math.max(0, 100 - winRate - beRate)
  const winDash = (winRate / 100) * circumference
  const beDash = (beRate / 100) * circumference
  const lossDash = (lossRate / 100) * circumference
  return (
    <div style={{ position: 'relative', width: size, height: size, flexShrink: 0 }}>
      <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
        <circle cx={size/2} cy={size/2} r={radius} fill="none" stroke={dark ? 'rgba(255,255,255,0.06)' : 'rgba(26,26,26,0.06)'} strokeWidth={strokeWidth} />
        {winRate > 0 && <circle cx={size/2} cy={size/2} r={radius} fill="none" stroke="#22c55e" strokeWidth={strokeWidth} strokeDasharray={`${winDash} ${circumference - winDash}`} strokeLinecap="round" />}
        {beRate > 0 && <circle cx={size/2} cy={size/2} r={radius} fill="none" stroke="#94a3b8" strokeWidth={strokeWidth} strokeDasharray={`${beDash} ${circumference - beDash}`} strokeDashoffset={-winDash} strokeLinecap="round" />}
        {lossRate > 0 && <circle cx={size/2} cy={size/2} r={radius} fill="none" stroke="#dc3232" strokeWidth={strokeWidth} strokeDasharray={`${lossDash} ${circumference - lossDash}`} strokeDashoffset={-(winDash + beDash)} strokeLinecap="round" />}
      </svg>
      <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <span className="fc-num" style={{ fontFamily: 'var(--font-inter)', fontSize: '13px', fontWeight: '700', color: dark ? '#e0ecf8' : '#1a1a1a' }}>{winRate}%</span>
      </div>
    </div>
  )
}

export default function DashboardHome() {
  const dark = useDarkMode()
  const incognito = useIncognito()
  const [firstName, setFirstName] = useState('')
  const [times, setTimes] = useState<string[]>(CLOCKS.map(c => getTime(c)))
  const [allTrades, setAllTrades] = useState<any[]>([])
  const [stats, setStats] = useState({ total: 0, pnl: 0, winRate: 0, beRate: 0, profitFactor: 0, grossProfit: 0, grossLoss: 0 })
  const [todaySession, setTodaySession] = useState<Session | null>(null)
  const [nextCall, setNextCall] = useState<MemberSchedule['next']>(null)
  const [isMobile, setIsMobile] = useState(false)

  const today = new Date()

  const mask: React.CSSProperties = incognito
    ? { filter: 'blur(8px)', userSelect: 'none', transition: 'filter 0.2s', display: 'inline-block' }
    : { transition: 'filter 0.2s', display: 'inline-block' }

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768)
    check()
    window.addEventListener('resize', check)
    return () => window.removeEventListener('resize', check)
  }, [])

  useEffect(() => {
    supabase.auth.getSession().then(async ({ data: { session } }) => {
      if (!session) return
      const { data: profile } = await supabase.from('profiles').select('full_name').eq('id', session.user.id).single()
      if (profile?.full_name) setFirstName(profile.full_name.split(' ')[0])
      const { data: trades } = await supabase.from('trades').select('*').eq('user_id', session.user.id)
      if (trades && trades.length > 0) {
        setAllTrades(trades)
        const total = trades.length
        const pnl = trades.reduce((sum, t) => sum + (t.pnl || 0), 0)
        const wins = trades.filter(t => (t.pnl || 0) > 0).length
        const be = trades.filter(t => (t.pnl || 0) === 0).length
        const grossProfit = trades.filter(t => (t.pnl || 0) > 0).reduce((sum, t) => sum + t.pnl, 0)
        const grossLoss = Math.abs(trades.filter(t => (t.pnl || 0) < 0).reduce((sum, t) => sum + t.pnl, 0))
        const profitFactor = grossLoss > 0 ? grossProfit / grossLoss : grossProfit > 0 ? 999 : 0
        // Win rate leaves breakeven trades out, like most platforms.
        const losses = trades.filter(t => (t.pnl || 0) < 0).length
        void be
        setStats({ total, pnl, winRate: wins + losses > 0 ? Math.round((wins / (wins + losses)) * 100) : 0, beRate: 0, profitFactor, grossProfit, grossLoss })
      }
    })
    loadMemberSchedule().then(({ today, next }) => { setTodaySession(today); setNextCall(next) }).catch(() => {})
  }, [])

  useEffect(() => {
    const interval = setInterval(() => setTimes(CLOCKS.map(c => getTime(c))), 1000)
    return () => clearInterval(interval)
  }, [])

  const quote = QUOTES[today.getDate() % QUOTES.length]
  const dateStr = today.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })

  const sessionType = todaySession?.session_type?.toLowerCase() || 'rest'
  const isRest = isRestType(sessionType)
  const sessionTime = !isRest ? sessionTimeLabel(todaySession?.start_time, todaySession?.timezone) : ''
  const hasJoinLink = !isRest && !!todaySession?.discord_url
  // On a day without a call, show the next call instead
  const showNext = isRest && !!nextCall
  const cardTitle = showNext ? sessionTitle(nextCall) : isRest ? (todaySession?.session_type || 'Rest & Review') : sessionTitle(todaySession)
  const cardTime = showNext
    ? `${nextCall!.date.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'short' })}${nextCall!.start_time ? ' · ' + sessionTimeLabel(nextCall!.start_time, nextCall!.timezone, nextCall!.date) : ''}`
    : sessionTime
  const cardHost = showNext ? nextCall?.host : !isRest ? todaySession?.host : null
  const cardDetail = showNext ? sessionDetail(nextCall) : isRest ? (todaySession?.description || '') : sessionDetail(todaySession)

  const { bg, cardBg, cardBorder, cardShadow, textPrimary, textMuted, accent } = getTheme(dark)
  const card = { background: cardBg, border: `0.5px solid ${cardBorder}`, borderRadius: '16px', boxShadow: cardShadow, padding: '22px 24px' }

  function getSessionStyle(type: string) {
    const t = type.toLowerCase()
    if (t.includes('rest')) return { bg: dark ? 'rgba(255,255,255,0.02)' : 'rgba(26,26,26,0.02)', border: dark ? 'rgba(255,255,255,0.04)' : 'rgba(26,26,26,0.06)', label: dark ? 'rgba(255,255,255,0.2)' : '#c8c0b0' }
    if (t.includes('psychology') || t.includes('mindset')) return { bg: dark ? 'rgba(120,80,180,0.15)' : 'rgba(120,80,180,0.05)', border: dark ? 'rgba(120,80,180,0.3)' : 'rgba(120,80,180,0.2)', label: dark ? '#c4b5fd' : '#7850b4' }
    if (t.includes('review') || t.includes('personal')) return { bg: dark ? 'rgba(180,120,0,0.15)' : 'rgba(180,120,0,0.05)', border: dark ? 'rgba(180,120,0,0.3)' : 'rgba(180,120,0,0.2)', label: dark ? '#fbbf24' : '#b47800' }
    return { bg: dark ? 'rgba(43,94,167,0.15)' : 'rgba(43,94,167,0.06)', border: dark ? 'rgba(43,94,167,0.3)' : 'rgba(43,94,167,0.2)', label: dark ? '#7aaee8' : '#2B5EA7' }
  }

  const sc = getSessionStyle(todaySession?.session_type || 'rest')
  const pfColor = stats.profitFactor >= 2 ? '#22c55e' : stats.profitFactor >= 1 ? accent : stats.profitFactor === 0 ? textMuted : '#dc3232'

  const dayOfWeek = today.getDay()
  const monday = new Date(today)
  monday.setDate(today.getDate() - (dayOfWeek === 0 ? 6 : dayOfWeek - 1))
  const weekDays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((label, i) => {
    const date = new Date(monday)
    date.setDate(monday.getDate() + i)
    const dateKey = date.toISOString().split('T')[0]
    const dayTrades = allTrades.filter(t => (t.trade_date || '') === dateKey)
    const dayPnl = dayTrades.reduce((s, t) => s + (t.pnl || 0), 0)
    const hasTrades = dayTrades.length > 0
    const isToday = date.toDateString() === today.toDateString()
    return { label, date: date.getDate(), hasTrades, dayPnl, isToday }
  })

  if (isMobile) {
    return (
      <div style={{ padding: '20px 16px', background: bg, minHeight: '100vh' }}>
        <div style={{ marginBottom: '20px' }}>
          <p style={{ fontFamily: 'var(--font-inter)', fontSize: '11px', color: textMuted, marginBottom: '4px' }}>{dateStr}</p>
          <h1 style={{ fontFamily: 'var(--font-playfair)', fontSize: '28px', fontWeight: '700', color: textPrimary, letterSpacing: '-1px', lineHeight: 1.1 }}>
            {firstName ? `Hey, ${firstName}.` : 'Welcome back.'}
          </h1>
        </div>

        <div style={{ ...card, background: isRest ? cardBg : sc.bg, border: `0.5px solid ${isRest ? cardBorder : sc.border}`, marginBottom: '12px', opacity: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ flex: 1 }}>
              <div style={{ fontFamily: 'var(--font-inter)', fontSize: '9px', letterSpacing: '0.12em', textTransform: 'uppercase' as const, color: sc.label, marginBottom: '6px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                {!isRest && <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: sc.label, animation: 'sessionPulse 2s ease-in-out infinite' }} />}
                {showNext ? 'Next call' : isRest ? 'Today' : 'Live today'}
              </div>
              <div style={{ fontSize: '16px', fontWeight: '700', color: textPrimary, marginBottom: '3px' }}>{cardTitle}</div>
              {cardTime && <div className="fc-num" style={{ fontFamily: 'var(--font-inter)', fontSize: '12px', fontWeight: 600, color: showNext ? accent : sc.label, marginBottom: '3px' }}>{cardTime}</div>}
              {cardHost && <div style={{ fontFamily: 'var(--font-inter)', fontSize: '11px', fontWeight: 600, color: textPrimary, marginBottom: '3px' }}>with {cardHost}</div>}
              <div style={{ fontFamily: 'var(--font-inter)', fontSize: '11px', color: textMuted, lineHeight: '1.5' }}>{cardDetail || (isRest && !showNext ? 'Recovery and reflection' : '')}</div>
            </div>
            {hasJoinLink && (
              <a href={todaySession!.discord_url!} target="_blank" rel="noopener noreferrer"
                style={{ marginLeft: '16px', padding: '10px 16px', background: sc.label, color: '#ffffff', borderRadius: '10px', fontFamily: 'var(--font-inter)', fontSize: '11px', fontWeight: '700', textDecoration: 'none', flexShrink: 0 }}>
                Join →
              </a>
            )}
          </div>
        </div>

        <div style={{ ...card, marginBottom: '12px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <div style={{ fontFamily: 'var(--font-inter)', fontSize: '9px', letterSpacing: '0.12em', textTransform: 'uppercase' as const, color: textMuted, marginBottom: '6px' }}>Net P&L · All time</div>
            <div className="fc-num" style={{ fontFamily: 'var(--font-inter)', fontVariantNumeric: 'lining-nums tabular-nums', letterSpacing: '-0.02em', fontSize: '40px', fontWeight: '700', color: stats.pnl >= 0 ? '#22c55e' : '#dc3232', lineHeight: 1 }}>
              <span style={mask}>{usd(stats.pnl, { sign: true })}</span>
            </div>
          </div>
          <div className="fc-num" style={{ fontFamily: 'var(--font-inter)', fontSize: '11px', color: textMuted, background: dark ? 'rgba(255,255,255,0.05)' : 'rgba(26,26,26,0.04)', padding: '6px 12px', borderRadius: '20px' }}>
            {stats.total} trades
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '12px' }}>
          <div style={{ ...card }}>
            <div style={{ fontFamily: 'var(--font-inter)', fontSize: '9px', letterSpacing: '0.12em', textTransform: 'uppercase' as const, color: textMuted, marginBottom: '12px' }}>Win Rate</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <WinRateCircle winRate={stats.winRate} beRate={stats.beRate} dark={dark} />
              <div style={{ display: 'flex', flexDirection: 'column' as const, gap: '3px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '5px', fontFamily: 'var(--font-inter)', fontSize: '9px', color: textMuted }}><div style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#22c55e' }} />Win</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '5px', fontFamily: 'var(--font-inter)', fontSize: '9px', color: textMuted }}><div style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#dc3232' }} />Loss</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '5px', fontFamily: 'var(--font-inter)', fontSize: '9px', color: textMuted }}><div style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#94a3b8' }} />BE</div>
              </div>
            </div>
          </div>
          <div style={{ ...card }}>
            <div style={{ fontFamily: 'var(--font-inter)', fontSize: '9px', letterSpacing: '0.12em', textTransform: 'uppercase' as const, color: textMuted, marginBottom: '12px' }}>Profit Factor</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <CircleGauge value={stats.profitFactor} max={3} color={pfColor} label={stats.profitFactor === 0 ? '—' : stats.profitFactor >= 999 ? '∞' : stats.profitFactor.toFixed(2)} dark={dark} />
              <div style={{ display: 'flex', flexDirection: 'column' as const, gap: '3px' }}>
                <div className="fc-num" style={{ fontFamily: 'var(--font-inter)', fontSize: '9px', color: '#22c55e' }}><span style={mask}>+{usd(stats.grossProfit)}</span></div>
                <div className="fc-num" style={{ fontFamily: 'var(--font-inter)', fontSize: '9px', color: '#dc3232' }}><span style={mask}>-{usd(Math.abs(stats.grossLoss))}</span></div>
                <div style={{ fontFamily: 'var(--font-inter)', fontSize: '9px', color: textMuted }}>{stats.profitFactor >= 2 ? 'Excellent' : stats.profitFactor >= 1.5 ? 'Good' : stats.profitFactor >= 1 ? 'Profitable' : stats.profitFactor === 0 ? 'No data' : 'Needs work'}</div>
              </div>
            </div>
          </div>
        </div>

        <div style={{ ...card, marginBottom: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
            <div style={{ fontFamily: 'var(--font-inter)', fontSize: '9px', letterSpacing: '0.12em', textTransform: 'uppercase' as const, color: textMuted }}>This Week</div>
            <Link href="/dashboard/journal" style={{ fontFamily: 'var(--font-inter)', fontSize: '10px', color: accent, textDecoration: 'none' }}>Journal →</Link>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '4px' }}>
            {weekDays.map(({ label, date, hasTrades, dayPnl, isToday }) => {
              const isProfit = hasTrades && dayPnl > 0
              const isLoss = hasTrades && dayPnl < 0
              let bgColor = 'transparent'
              let borderColor = dark ? 'rgba(255,255,255,0.06)' : 'rgba(26,26,26,0.06)'
              let pnlColor = textMuted
              if (isProfit) { bgColor = dark ? 'rgba(34,197,94,0.1)' : 'rgba(34,197,94,0.06)'; borderColor = 'rgba(34,197,94,0.25)'; pnlColor = '#22c55e' }
              if (isLoss) { bgColor = dark ? 'rgba(220,50,50,0.1)' : 'rgba(220,50,50,0.06)'; borderColor = 'rgba(220,50,50,0.25)'; pnlColor = '#dc3232' }
              return (
                <div key={label} style={{ background: bgColor, border: `0.5px solid ${isToday ? accent : borderColor}`, borderRadius: '8px', padding: '8px 4px', textAlign: 'center' as const, boxShadow: isToday ? `0 0 0 1px ${accent}` : 'none' }}>
                  <div style={{ fontFamily: 'var(--font-inter)', fontSize: '8px', color: isToday ? accent : textMuted, marginBottom: '2px', fontWeight: isToday ? '700' : '400' }}>{label}</div>
                  <div className="fc-num" style={{ fontFamily: 'var(--font-inter)', fontSize: '10px', color: textMuted, marginBottom: '3px' }}>{date}</div>
                  {hasTrades && <div className="fc-num" style={{ fontFamily: 'var(--font-inter)', fontSize: '8px', fontWeight: '700', color: pnlColor }}><span style={mask}>{usd(dayPnl, { sign: true })}</span></div>}
                </div>
              )
            })}
          </div>
        </div>

        <div style={{ display: 'flex', gap: '10px', marginBottom: '12px', overflowX: 'auto' as const, paddingBottom: '4px' }}>
          {[
            { label: 'Journal', desc: 'Log trades', href: '/dashboard/journal', icon: '◫' },
            { label: 'Courses', desc: 'Learn', href: '/dashboard/courses', icon: '▤' },
            { label: 'Wall', desc: 'Community', href: '/dashboard/wall', icon: '◈' },
          ].map(c => (
            <a key={c.label} href={c.href} style={{ ...card, textDecoration: 'none', display: 'flex', flexDirection: 'column' as const, alignItems: 'flex-start', minWidth: '120px', padding: '16px', flexShrink: 0 }}>
              <span style={{ fontSize: '20px', color: accent, marginBottom: '8px' }}>{c.icon}</span>
              <div style={{ fontFamily: 'var(--font-inter)', fontSize: '12px', fontWeight: '700', color: textPrimary, marginBottom: '2px' }}>{c.label}</div>
              <div style={{ fontFamily: 'var(--font-inter)', fontSize: '10px', color: textMuted }}>{c.desc}</div>
            </a>
          ))}
        </div>

        <div style={{ background: '#0d1e36', padding: '20px', borderRadius: '16px' }}>
          <div style={{ fontFamily: 'var(--font-inter)', fontSize: '9px', letterSpacing: '0.14em', textTransform: 'uppercase' as const, color: '#7aaee8', marginBottom: '8px' }}>Daily reminder</div>
          <p style={{ fontStyle: 'italic', fontSize: '14px', color: '#ffffff', lineHeight: '1.6', margin: 0 }}>&ldquo;{quote}&rdquo;</p>
        </div>

        <style>{`
          @keyframes sessionPulse {
            0%, 100% { transform: scale(1); opacity: 1; }
            50% { transform: scale(2.5); opacity: 0; }
          }
        `}</style>
      </div>
    )
  }

  return (
    <div style={{ padding: '40px 48px', background: bg, minHeight: '100vh', boxSizing: 'border-box' }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '36px' }}>
        <div>
          <div style={{ fontFamily: 'var(--font-inter)', fontSize: '10px', color: accent, letterSpacing: '0.18em', textTransform: 'uppercase' as const, marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{ width: '24px', height: '1px', background: accent }} />Member Dashboard
          </div>
          <h1 style={{ fontFamily: 'var(--font-playfair)', fontSize: '40px', fontWeight: '700', color: textPrimary, letterSpacing: '-1.5px', lineHeight: 1, marginBottom: '6px' }}>
            Welcome back{firstName ? `, ${firstName}` : ''}.
          </h1>
          <p className="fc-num" style={{ fontSize: '14px', color: textMuted }}>{dateStr}</p>
        </div>

        {/* ── Market Clocks ── */}
        <div style={{ display: 'flex', alignItems: 'stretch', background: cardBg, border: `0.5px solid ${cardBorder}`, borderRadius: '16px', boxShadow: cardShadow, overflow: 'hidden' }}>
          {CLOCKS.map((c, i) => {
            const open = isMarketOpen(c)
            return (
              <div key={c.city} style={{ display: 'flex', flexDirection: 'column' as const, alignItems: 'center', justifyContent: 'center', padding: '12px 22px', borderRight: i < CLOCKS.length - 1 ? `0.5px solid ${cardBorder}` : 'none' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '5px', marginBottom: '5px' }}>
                  <div style={{ width: '5px', height: '5px', borderRadius: '50%', background: open ? '#22c55e' : dark ? 'rgba(255,255,255,0.15)' : 'rgba(0,0,0,0.15)', flexShrink: 0 }} />
                  <div style={{ fontFamily: 'var(--font-inter)', fontSize: '8px', color: textMuted, letterSpacing: '0.08em', textTransform: 'uppercase' as const, whiteSpace: 'nowrap' as const }}>{c.city}</div>
                </div>
                <div className="fc-num" style={{ fontFamily: 'var(--font-inter)', fontSize: '15px', fontWeight: 700, color: textPrimary, letterSpacing: '-0.03em', lineHeight: 1 }}>{times[i]}</div>
                <div style={{ fontFamily: 'var(--font-inter)', fontSize: '8px', color: open ? '#22c55e' : textMuted, marginTop: '4px', fontWeight: open ? 600 : 400, letterSpacing: '0.04em' }}>{getZoneLabel(c)}</div>
              </div>
            )
          })}
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1.4fr', gap: '12px', marginBottom: '20px' }}>
        <div style={{ ...card }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
            <div style={{ fontFamily: 'var(--font-inter)', fontSize: '9px', letterSpacing: '0.12em', textTransform: 'uppercase' as const, color: textMuted }}>Net P&L</div>
            <div className="fc-num" style={{ fontFamily: 'var(--font-inter)', fontSize: '10px', color: textMuted, background: dark ? 'rgba(255,255,255,0.05)' : 'rgba(26,26,26,0.04)', padding: '2px 8px', borderRadius: '10px' }}>{stats.total} trades</div>
          </div>
          <div className="fc-num" style={{ fontFamily: 'var(--font-inter)', fontVariantNumeric: 'lining-nums tabular-nums', letterSpacing: '-0.02em', fontSize: '36px', fontWeight: '700', color: stats.pnl >= 0 ? '#22c55e' : '#dc3232', lineHeight: 1, marginBottom: '10px' }}>
            <span style={mask}>{usd(stats.pnl, { sign: true })}</span>
          </div>
          <div style={{ fontFamily: 'var(--font-inter)', fontSize: '11px', color: textMuted }}>All time</div>
        </div>
        <div style={{ ...card }}>
          <div style={{ fontFamily: 'var(--font-inter)', fontSize: '9px', letterSpacing: '0.12em', textTransform: 'uppercase' as const, color: textMuted, marginBottom: '12px' }}>Profit Factor</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <CircleGauge value={stats.profitFactor} max={3} color={pfColor} label={stats.profitFactor === 0 ? '—' : stats.profitFactor >= 999 ? '∞' : stats.profitFactor.toFixed(2)} dark={dark} />
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <div className="fc-num" style={{ fontFamily: 'var(--font-inter)', fontSize: '10px', color: '#22c55e' }}><span style={mask}>+{usd(stats.grossProfit)}</span></div>
              <div className="fc-num" style={{ fontFamily: 'var(--font-inter)', fontSize: '10px', color: '#dc3232' }}><span style={mask}>-{usd(Math.abs(stats.grossLoss))}</span></div>
              <div style={{ fontFamily: 'var(--font-inter)', fontSize: '9px', color: textMuted }}>{stats.profitFactor >= 2 ? 'Excellent' : stats.profitFactor >= 1.5 ? 'Good' : stats.profitFactor >= 1 ? 'Profitable' : stats.profitFactor === 0 ? 'No data' : 'Needs work'}</div>
            </div>
          </div>
        </div>
        <div style={{ ...card }}>
          <div style={{ fontFamily: 'var(--font-inter)', fontSize: '9px', letterSpacing: '0.12em', textTransform: 'uppercase' as const, color: textMuted, marginBottom: '12px' }}>Win Rate</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <WinRateCircle winRate={stats.winRate} beRate={stats.beRate} dark={dark} />
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontFamily: 'var(--font-inter)', fontSize: '10px', color: textMuted }}><div style={{ width: '7px', height: '7px', borderRadius: '50%', background: '#22c55e' }} />Win</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontFamily: 'var(--font-inter)', fontSize: '10px', color: textMuted }}><div style={{ width: '7px', height: '7px', borderRadius: '50%', background: '#dc3232' }} />Loss</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontFamily: 'var(--font-inter)', fontSize: '10px', color: textMuted }}><div style={{ width: '7px', height: '7px', borderRadius: '50%', background: '#94a3b8' }} />BE</div>
            </div>
          </div>
        </div>
        <div style={{ ...card, background: isRest ? (dark ? 'rgba(255,255,255,0.02)' : 'rgba(26,26,26,0.02)') : sc.bg, border: `0.5px solid ${isRest ? (dark ? 'rgba(255,255,255,0.04)' : 'rgba(26,26,26,0.06)') : sc.border}`, opacity: 1, display: 'flex', flexDirection: 'column' as const, justifyContent: 'space-between' }}>
          <div>
            <div style={{ fontFamily: 'var(--font-inter)', fontSize: '9px', letterSpacing: '0.12em', textTransform: 'uppercase' as const, color: sc.label, marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              {!isRest && <div style={{ position: 'relative', width: '8px', height: '8px', flexShrink: 0 }}><div style={{ position: 'absolute', inset: 0, borderRadius: '50%', background: sc.label, animation: 'sessionPulse 2s ease-in-out infinite' }} /><div style={{ position: 'absolute', inset: 0, borderRadius: '50%', background: sc.label }} /></div>}
              {showNext ? 'Next call' : isRest ? '—' : 'Live today'}
            </div>
            <div style={{ fontSize: '18px', fontWeight: '700', color: textPrimary, marginBottom: '4px', lineHeight: 1.2 }}>{cardTitle}</div>
            {cardTime && <div className="fc-num" style={{ fontFamily: 'var(--font-inter)', fontSize: '12px', fontWeight: 600, color: showNext ? accent : sc.label, marginBottom: '4px' }}>{cardTime}</div>}
            {cardHost && <div style={{ fontFamily: 'var(--font-inter)', fontSize: '11px', fontWeight: 600, color: textPrimary, marginBottom: '4px' }}>with {cardHost}</div>}
            <div style={{ fontFamily: 'var(--font-inter)', fontSize: '11px', color: textMuted, lineHeight: '1.5' }}>{cardDetail || (isRest && !showNext ? 'Recovery, reflection, and preparation' : '')}</div>
          </div>
          {hasJoinLink && (
            <a href={todaySession!.discord_url!} target="_blank" rel="noopener noreferrer" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', marginTop: '14px', padding: '8px 16px', background: sc.label, color: '#ffffff', borderRadius: '8px', fontFamily: 'var(--font-inter)', fontSize: '11px', fontWeight: '700', letterSpacing: '0.06em', textDecoration: 'none', alignSelf: 'flex-start' as const }}>Join Now →</a>
          )}
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px', marginBottom: '20px' }}>
        {[
          { label: 'Trading Journal', desc: 'Log trades, track emotions, analyse performance', href: '/dashboard/journal', num: 'I' },
          { label: 'Courses', desc: 'Technical pillars, psychology, tape reading', href: '/dashboard/courses', num: 'II' },
          { label: 'Trading Wall', desc: 'Share payouts and community achievements', href: '/dashboard/wall', num: 'III' },
        ].map(c => (
          <a key={c.label} href={c.href} style={{ ...card, textDecoration: 'none', display: 'block', transition: 'all 0.2s', position: 'relative', overflow: 'hidden' }}
            onMouseEnter={e => { e.currentTarget.style.borderColor = accent; e.currentTarget.style.transform = 'translateY(-2px)' }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = cardBorder; e.currentTarget.style.transform = 'translateY(0)' }}
          >
            <div style={{ fontFamily: 'var(--font-playfair)', fontSize: '44px', fontWeight: '700', color: dark ? 'rgba(122,174,232,0.06)' : 'rgba(43,94,167,0.05)', lineHeight: 1, position: 'absolute', top: '8px', right: '14px' }}>{c.num}</div>
            <div style={{ fontFamily: 'var(--font-inter)', fontSize: '9px', letterSpacing: '0.12em', textTransform: 'uppercase' as const, color: accent, marginBottom: '6px' }}>Go to</div>
            <div style={{ fontSize: '15px', fontWeight: '600', color: textPrimary, marginBottom: '4px' }}>{c.label}</div>
            <div style={{ fontFamily: 'var(--font-inter)', fontSize: '11px', color: textMuted, lineHeight: '1.5' }}>{c.desc}</div>
          </a>
        ))}
      </div>

      <div style={{ ...card, marginBottom: '20px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
          <div style={{ fontFamily: 'var(--font-inter)', fontSize: '9px', letterSpacing: '0.12em', textTransform: 'uppercase' as const, color: textMuted }}>This Week</div>
          <a href="/dashboard/journal" style={{ fontFamily: 'var(--font-inter)', fontSize: '10px', color: accent, textDecoration: 'none' }}>Full calendar →</a>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '6px' }}>
          {weekDays.map(({ label, date, hasTrades, dayPnl, isToday }) => {
            const isProfit = hasTrades && dayPnl > 0
            const isLoss = hasTrades && dayPnl < 0
            let bgColor = 'transparent'
            let borderColor = dark ? 'rgba(255,255,255,0.06)' : 'rgba(26,26,26,0.06)'
            let pnlColor = textMuted
            if (isProfit) { bgColor = dark ? 'rgba(34,197,94,0.1)' : 'rgba(34,197,94,0.06)'; borderColor = 'rgba(34,197,94,0.25)'; pnlColor = '#22c55e' }
            if (isLoss) { bgColor = dark ? 'rgba(220,50,50,0.1)' : 'rgba(220,50,50,0.06)'; borderColor = 'rgba(220,50,50,0.25)'; pnlColor = '#dc3232' }
            return (
              <div key={label} style={{ background: bgColor, border: `0.5px solid ${isToday ? accent : borderColor}`, borderRadius: '8px', padding: '10px 8px', textAlign: 'center' as const, boxShadow: isToday ? `0 0 0 1px ${accent}` : 'none' }}>
                <div style={{ fontFamily: 'var(--font-inter)', fontSize: '9px', color: isToday ? accent : textMuted, marginBottom: '3px', fontWeight: isToday ? '700' : '400' }}>{label}</div>
                <div className="fc-num" style={{ fontFamily: 'var(--font-inter)', fontSize: '11px', color: textMuted, marginBottom: '4px' }}>{date}</div>
                {hasTrades && <div className="fc-num" style={{ fontFamily: 'var(--font-inter)', fontSize: '9px', fontWeight: '700', color: pnlColor }}><span style={mask}>{usd(dayPnl, { sign: true })}</span></div>}
              </div>
            )
          })}
        </div>
      </div>

      <div style={{ background: '#0d1e36', padding: '28px 36px', display: 'flex', alignItems: 'center', gap: '28px', borderRadius: '16px', boxShadow: '0 4px 20px rgba(0,0,0,0.2)' }}>
        <div style={{ width: '3px', height: '44px', background: '#2B5EA7', flexShrink: 0, borderRadius: '2px' }} />
        <div>
          <div style={{ fontFamily: 'var(--font-inter)', fontSize: '9px', letterSpacing: '0.14em', textTransform: 'uppercase' as const, color: '#7aaee8', marginBottom: '6px' }}>Daily reminder</div>
          <p style={{ fontStyle: 'italic', fontSize: '17px', color: '#ffffff', lineHeight: '1.6', margin: 0 }}>&ldquo;{quote}&rdquo;</p>
        </div>
      </div>

      <style>{`
        @keyframes sessionPulse {
          0%, 100% { transform: scale(1); opacity: 1; }
          50% { transform: scale(2.5); opacity: 0; }
        }
      `}</style>
    </div>
  )
}