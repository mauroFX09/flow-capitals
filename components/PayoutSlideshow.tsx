'use client'
import { useEffect, useState } from 'react'
import u from './site.module.css'

type Payout = { id: string; name: string; amount: number | null; type: 'payout' | 'certificate'; image: string; date: string }

const SLIDE_MS = 5000

function usd(n: number) {
  return '$' + n.toLocaleString('en-US', { maximumFractionDigits: 0 })
}

function monthYear(d: string) {
  return new Date(d).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
}

// Random order, different for every visitor.
function shuffle<T>(list: T[]) {
  const a = [...list]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

// Payout slideshow for the public site: one payout at a time, in random order,
// switching by itself every few seconds, with a Next button to skip ahead.
// Shows only Wall posts an admin approved for the website, and nothing at all until there is one.
export default function PayoutSlideshow({ title = 'Real payouts. Real traders.', subtitle = 'Every payout is posted on the Flow Capitals Payout Wall — by the founders and by our members.' }: { title?: string; subtitle?: string }) {
  const [payouts, setPayouts] = useState<Payout[]>([])
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const [zoom, setZoom] = useState(false)
  const [isMobile, setIsMobile] = useState(false)
  const [tick, setTick] = useState(0) // restarts the timer after a manual Next

  useEffect(() => {
    fetch('/api/public-payouts').then(r => r.json()).then(d => setPayouts(shuffle(d.payouts || []))).catch(() => {})
  }, [])

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768)
    check()
    window.addEventListener('resize', check)
    return () => window.removeEventListener('resize', check)
  }, [])

  useEffect(() => {
    if (paused || zoom || payouts.length < 2) return
    const t = setTimeout(() => setIndex(i => (i + 1) % payouts.length), SLIDE_MS)
    return () => clearTimeout(t)
  }, [index, paused, zoom, payouts.length, tick])

  if (payouts.length === 0) return null

  const p = payouts[index % payouts.length]
  const next = () => { setIndex(i => (i + 1) % payouts.length); setTick(t => t + 1) }

  return (
    <section className={u.section}>
      <style>{`@keyframes fcPayoutIn { from { opacity: 0; transform: translateY(8px) } to { opacity: 1; transform: none } }
@keyframes fcPayoutBar { from { width: 0 } to { width: 100% } }`}</style>
      <div className={u.wrap}>
        <div className={u.eyebrow}>The Payout Wall</div>
        <h2 className={u.h2}>{title}</h2>
        <p className={u.lead} style={{ marginBottom: '40px' }}>{subtitle}</p>

        <div onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}
          style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : 'minmax(0, 1.6fr) minmax(0, 1fr)', border: '1px solid rgba(13,30,54,0.08)', borderRadius: '20px', overflow: 'hidden', background: '#ffffff' }}>
          <button onClick={() => setZoom(true)} aria-label="View full size"
            style={{ padding: 0, border: 'none', background: '#eef3f9', cursor: 'zoom-in', height: isMobile ? '240px' : '420px', overflow: 'hidden', display: 'block', width: '100%' }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img key={p.id} src={p.image} alt={`${p.name} payout`} style={{ width: '100%', height: '100%', objectFit: 'contain', display: 'block', animation: 'fcPayoutIn 0.6s ease' }} />
          </button>

          <div style={{ padding: isMobile ? '24px' : '40px', display: 'flex', flexDirection: 'column' as const, justifyContent: 'space-between', gap: '28px' }}>
            <div key={p.id} style={{ animation: 'fcPayoutIn 0.6s ease' }}>
              <div style={{ fontFamily: 'var(--font-inter)', fontSize: '14px', color: '#56657a', marginBottom: '12px' }}>{p.amount ? 'Certified payout' : 'Certificate'}</div>
              <div className="fc-num" style={{ fontFamily: 'var(--font-inter)', fontSize: isMobile ? '40px' : '56px', fontWeight: 700, color: '#2B5EA7', lineHeight: 1, letterSpacing: '-1px', marginBottom: '16px' }}>{p.amount ? `+${usd(p.amount)}` : 'Certified'}</div>
              <div style={{ fontSize: '20px', fontWeight: 600, color: '#0d1e36' }}>{p.name}</div>
              <div style={{ fontFamily: 'var(--font-inter)', fontSize: '14px', color: '#56657a', marginTop: '4px' }}>{monthYear(p.date)}</div>
            </div>

            {payouts.length > 1 && (
              <div>
                <div style={{ height: '2px', background: 'rgba(13,30,54,0.1)', marginBottom: '18px', overflow: 'hidden' }}>
                  <div key={`${p.id}-${tick}`} style={{ height: '100%', background: '#2B5EA7', animation: `fcPayoutBar ${SLIDE_MS}ms linear forwards`, animationPlayState: paused || zoom ? 'paused' : 'running' }} />
                </div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span style={{ fontFamily: 'var(--font-inter)', fontSize: '14px', color: '#56657a' }}>{(index % payouts.length) + 1} / {payouts.length}</span>
                  <button onClick={next} className={`${u.btn} ${u.primary}`}>Next payout →</button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {zoom && (
        <div onClick={() => setZoom(false)} style={{ position: 'fixed', inset: 0, background: 'rgba(5,12,24,0.92)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px', cursor: 'zoom-out' }}>
          <div style={{ maxWidth: '900px', width: '100%' }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={p.image} alt={`${p.name} payout`} style={{ width: '100%', maxHeight: '80vh', objectFit: 'contain', display: 'block' }} />
            <div style={{ fontFamily: 'var(--font-inter)', fontSize: '13px', color: 'rgba(255,255,255,0.7)', marginTop: '12px', textAlign: 'center' as const }}>{p.amount ? `+${usd(p.amount)} · ` : ''}{p.name} · {monthYear(p.date)}</div>
          </div>
        </div>
      )}
    </section>
  )
}
