'use client'
import { useEffect, useState } from 'react'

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
    <section style={{ padding: isMobile ? '56px 24px' : '96px 80px', background: '#0d1e36' }}>
      <style>{`@keyframes fcPayoutIn { from { opacity: 0; transform: translateY(8px) } to { opacity: 1; transform: none } }
@keyframes fcPayoutBar { from { width: 0 } to { width: 100% } }`}</style>
      <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
        <div style={{ fontFamily: 'var(--font-inter)', fontSize: '10px', color: '#7aaee8', letterSpacing: '0.18em', textTransform: 'uppercase' as const, marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ width: '28px', height: '1px', background: '#7aaee8' }} />The Payout Wall
        </div>
        <h2 style={{ fontFamily: 'var(--font-playfair)', fontSize: isMobile ? '30px' : '42px', fontWeight: 700, color: '#ffffff', letterSpacing: '-1px', lineHeight: 1.1, margin: '0 0 12px' }}>{title}</h2>
        <p style={{ fontFamily: 'var(--font-playfair)', fontStyle: 'italic', fontSize: '15px', color: 'rgba(255,255,255,0.55)', margin: '0 0 36px', maxWidth: '560px' }}>{subtitle}</p>

        <div onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}
          style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : 'minmax(0, 1.6fr) minmax(0, 1fr)', border: '0.5px solid rgba(255,255,255,0.1)', background: 'rgba(255,255,255,0.03)' }}>
          <button onClick={() => setZoom(true)} aria-label="View full size"
            style={{ padding: 0, border: 'none', background: '#0a1729', cursor: 'zoom-in', height: isMobile ? '240px' : '420px', overflow: 'hidden', display: 'block', width: '100%' }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img key={p.id} src={p.image} alt={`${p.name} payout`} style={{ width: '100%', height: '100%', objectFit: 'contain', display: 'block', animation: 'fcPayoutIn 0.6s ease' }} />
          </button>

          <div style={{ padding: isMobile ? '24px' : '40px', display: 'flex', flexDirection: 'column' as const, justifyContent: 'space-between', gap: '28px' }}>
            <div key={p.id} style={{ animation: 'fcPayoutIn 0.6s ease' }}>
              <div style={{ fontFamily: 'var(--font-inter)', fontSize: '10px', color: 'rgba(255,255,255,0.45)', letterSpacing: '0.16em', textTransform: 'uppercase' as const, marginBottom: '12px' }}>{p.amount ? 'Certified payout' : 'Certificate'}</div>
              <div className="fc-num" style={{ fontFamily: 'var(--font-inter)', fontSize: isMobile ? '40px' : '56px', fontWeight: 700, color: '#7aaee8', lineHeight: 1, letterSpacing: '-1px', marginBottom: '16px' }}>{p.amount ? `+${usd(p.amount)}` : 'Certified'}</div>
              <div style={{ fontFamily: 'var(--font-playfair)', fontSize: '20px', fontWeight: 700, color: '#ffffff' }}>{p.name}</div>
              <div style={{ fontFamily: 'var(--font-inter)', fontSize: '13px', color: 'rgba(255,255,255,0.55)', marginTop: '4px' }}>{monthYear(p.date)}</div>
            </div>

            {payouts.length > 1 && (
              <div>
                <div style={{ height: '2px', background: 'rgba(255,255,255,0.1)', marginBottom: '18px', overflow: 'hidden' }}>
                  <div key={`${p.id}-${tick}`} style={{ height: '100%', background: '#7aaee8', animation: `fcPayoutBar ${SLIDE_MS}ms linear forwards`, animationPlayState: paused || zoom ? 'paused' : 'running' }} />
                </div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span style={{ fontFamily: 'var(--font-inter)', fontSize: '12px', color: 'rgba(255,255,255,0.45)' }}>{(index % payouts.length) + 1} / {payouts.length}</span>
                  <button onClick={next} style={{ background: '#2B5EA7', color: '#ffffff', border: 'none', fontFamily: 'var(--font-inter)', fontSize: '11px', fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase' as const, padding: '12px 22px', cursor: 'pointer' }}
                    onMouseEnter={e => e.currentTarget.style.background = '#1a4a8f'}
                    onMouseLeave={e => e.currentTarget.style.background = '#2B5EA7'}
                  >Next payout →</button>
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
