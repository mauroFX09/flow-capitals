'use client'
import { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import Nav from '@/components/Nav'
import Footer from '@/components/Footer'
import PayoutSlideshow from '@/components/PayoutSlideshow'
import { TapList, ReadMore } from '@/components/MobileTap'
import u from '@/components/site.module.css'
import s from './method.module.css'

const ROADMAP = [
  { num: '01', title: 'Market Foundations', sub: 'Understanding the world you are entering', points: ['How the global economy is structured and what drives it', 'The different markets — Forex, Indices, Commodities explained clearly', 'How central banks and institutions move price', 'Market sessions, liquidity windows, and timing', 'Price action fundamentals — reading charts without indicators', 'Market structure, order flow, and ICT core concepts', 'Premium: weekly 1-on-1 call to guide your foundation personally'] },
  { num: '02', title: 'Build Your Edge', sub: 'A strategy built on data, not feelings', points: ['Identify the concepts that match your personality and schedule', 'Swing, intraday or scalping — find what fits your life', 'Build a fully rules-based trading plan from scratch', 'Backtest your strategy across 100+ historical setups', 'Risk management framework — protect capital above everything', 'Journal setup — every trade logged and analysed from day one', 'Premium: weekly 1-on-1 call to build your personal edge together'] },
  { num: '03', title: 'Demo Trading', sub: 'Build confidence before risking a single dollar', points: ['Execute your plan in real market conditions with zero risk', 'Collect live data — what works, what does not, and why', 'Track every entry, exit, emotion, and result meticulously', 'Refine and optimise based on real performance data', 'Build the habits and discipline of a professional trader', 'Only advance when your data proves consistency', 'Premium: weekly 1-on-1 call to review your demo performance and accelerate progress'] },
  { num: '04', title: 'Go Live — Your Choice', sub: 'Prop firm or own capital — both paths fully mapped', points: ['Option A: Prop Firm — trade up to $200K with zero personal risk', 'Option B: Live capital — trade your own account with full control', 'Prop firm evaluation strategy — how to pass on the first attempt', 'Risk/reward on funded accounts is unmatched when executed correctly', 'Capital allocation and position sizing rules for live trading', 'The psychological shift when real money is on the line', 'Premium: weekly 1-on-1 call to prepare you for going live with confidence'] },
  { num: '05', title: 'Consistency Phase', sub: 'Where real traders are built', points: ['Managing the psychological pressure of real capital', 'Every mistake studied, documented, and eliminated — no exceptions', 'Weekly 1-on-1 trade reviews for Premium members', 'Emotional control under drawdown — the hardest and most important skill', 'Drawdown management and recovery protocols', 'Building the daily routine that elite traders follow', 'Premium: weekly 1-on-1 call — every mistake turned into a lesson'] },
  { num: '06', title: 'First Payout', sub: 'The moment the blueprint is proven', points: ['Your first certified withdrawal — proof that the system works', 'Payout posted on the Flow Capitals Trading Wall', 'Full performance review — what got you here and how to repeat it', 'Refining the edge for larger and more consistent returns', 'Community recognition and accountability', 'This is the beginning of your verified track record', 'Premium: weekly 1-on-1 call to lock in what worked and scale it'] },
  { num: '07', title: 'Scale & Grow', sub: 'Now we go to the next level', points: ['Scaling funded accounts from $50K to $200K and beyond', 'Managing multiple prop firm accounts simultaneously', 'Portfolio thinking — diversify across markets and strategies', 'Building trading as a real sustainable income stream', 'Advanced psychology for high-capital high-pressure trading', 'The life the top 1% of traders live — within reach', 'Premium: weekly 1-on-1 call to build your scaling strategy together'] },
]

// What each membership gets every week. No fixed days here: exact days and times live in the member calendar.
const PRINCIPLES = [
  { num: '01', title: 'Data over feelings', desc: 'Every decision is based on your journal data, your backtest results, your real performance — never on how you feel about a trade.' },
  { num: '02', title: 'Gates between stages', desc: 'You earn the right to move to the next stage. No rushing, no skipping. Each gate protects your capital and your psychology.' },
  { num: '03', title: 'Psychology first', desc: 'The strategy is the easy part. The hard part is executing it under pressure. We spend as much time on the mind as on the chart.' },
  { num: '04', title: 'Personalised path', desc: 'Your trading plan is built around your life — your schedule, your personality, your risk tolerance. Not a one-size-fits-all system.' },
]

const WEEK = {
  standard: {
    name: 'Standard',
    tagline: 'Learn at your own pace.',
    items: [
      { title: '1 live group call per week', desc: 'Market reading, key levels and live Q&A with the mentors.' },
      { title: 'Your trading platform', desc: 'Trade journal, performance analytics and your own track record.' },
      { title: 'The Payout Wall', desc: 'See every certified payout and post your own.' },
    ],
  },
  premium: {
    name: 'Premium',
    tagline: 'A mentor in your corner, every week.',
    items: [
      { title: 'Weekly prep call + weekly group call', desc: 'Prep for the trading week every weekend, plus a live group call between Friday and Sunday, hosted by Mauro or Oliwier.' },
      { title: 'Weekly 1-on-1 with your mentor', desc: 'Your trades, your journal and your questions, answered directly.' },
      { title: 'Both technical tracks + full course library', desc: 'Every lesson, both approaches, always growing.' },
      { title: 'Private Discord + mentor access', desc: 'Analysis, setups and direct answers from Mauro and Oliwier.' },
    ],
  },
}

const STANDARD = ['1 live group call per week', 'Pre-market analysis every session', 'Full trading journal access', 'Wall of payouts — community proof']
const PREMIUM = ['Everything in Standard', 'Full course library — both technical tracks', 'Weekly prep call + group call', 'Weekly 1-on-1 personal call', 'Private Discord community', 'Direct access to your mentor']

// The points of one stage. The Premium line is set apart at the bottom.
function StagePoints({ points }: { points: string[] }) {
  return (
    <ul className={u.list} style={{ marginTop: 0 }}>
      {points.map(point => <li key={point} className={point.startsWith('Premium:') ? s.premiumPoint : undefined}>{point}</li>)}
    </ul>
  )
}

// Larger screens: the chart draws itself while you scroll through the stages.
function RoadmapChart({ stages }: { stages: typeof ROADMAP }) {
  const [scrollProgress, setScrollProgress] = useState(0)
  const containerRef = useRef<HTMLDivElement>(null)
  const svgRef = useRef<SVGPathElement>(null)
  const [pathLength, setPathLength] = useState(1200)

  const W = 420
  const H = 520
  const padX = 50
  const padY = 50

  const pts = stages.map((_, i) => ({
    x: padX + (i / (stages.length - 1)) * (W - padX * 2),
    y: H - padY - (i / (stages.length - 1)) * (H - padY * 2),
  }))

  function bezierPath(points: { x: number; y: number }[]) {
    if (points.length < 2) return ''
    let d = `M ${points[0].x} ${points[0].y}`
    for (let i = 1; i < points.length; i++) {
      const prev = points[i - 1]; const curr = points[i]
      const cpx = (prev.x + curr.x) / 2
      d += ` C ${cpx} ${prev.y} ${cpx} ${curr.y} ${curr.x} ${curr.y}`
    }
    return d
  }

  const fullPath = bezierPath(pts)

  useEffect(() => {
    if (svgRef.current) setPathLength(svgRef.current.getTotalLength())
  }, [])

  useEffect(() => {
    function onScroll() {
      if (!containerRef.current) return
      const rect = containerRef.current.getBoundingClientRect()
      const totalHeight = containerRef.current.offsetHeight - window.innerHeight
      const scrolled = -rect.top
      const progress = Math.max(0, Math.min(1, scrolled / totalHeight))
      setScrollProgress(progress)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    onScroll()
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const activeIdx = Math.min(stages.length - 1, Math.floor(scrollProgress * stages.length))
  const active = stages[activeIdx]
  const drawnLength = scrollProgress * pathLength

  return (
    <div ref={containerRef} className={s.track} style={{ height: `${stages.length * 75}vh` }}>
      <div className={s.stick}>
        <div className={s.chart}>
          <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', maxWidth: '380px', height: 'auto', overflow: 'visible', position: 'relative', zIndex: 1 }}>
            <defs>
              <linearGradient id="lineGrad" x1="0" y1="1" x2="1" y2="0">
                <stop offset="0%" stopColor="#1a3a6a" />
                <stop offset="50%" stopColor="#2B5EA7" />
                <stop offset="100%" stopColor="#7aaee8" />
              </linearGradient>
              <linearGradient id="glowGrad" x1="0" y1="1" x2="1" y2="0">
                <stop offset="0%" stopColor="#2B5EA7" stopOpacity="0" />
                <stop offset="100%" stopColor="#7aaee8" stopOpacity="0.4" />
              </linearGradient>
              <filter id="dotGlow"><feGaussianBlur stdDeviation="6" result="blur" /><feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
              <filter id="lineGlow"><feGaussianBlur stdDeviation="3" result="blur" /><feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
            </defs>
            {[0, 1, 2, 3, 4].map(i => (
              <line key={i} x1={padX} y1={padY + (i / 4) * (H - padY * 2)} x2={W - padX} y2={padY + (i / 4) * (H - padY * 2)} stroke="rgba(122,174,232,0.05)" strokeWidth="1" strokeDasharray="4,6" />
            ))}
            <path d={fullPath} fill="none" stroke="rgba(122,174,232,0.08)" strokeWidth="2" />
            <path ref={svgRef} d={fullPath} fill="none" stroke="url(#glowGrad)" strokeWidth="8" strokeLinecap="round" strokeDasharray={`${drawnLength} ${pathLength}`} filter="url(#lineGlow)" />
            <path d={fullPath} fill="none" stroke="url(#lineGrad)" strokeWidth="2.5" strokeLinecap="round" strokeDasharray={`${drawnLength} ${pathLength}`} />
            {pts.map((pt, i) => {
              const dotThreshold = i / (stages.length - 1)
              const reached = scrollProgress >= dotThreshold - 0.02
              const isActive = i === activeIdx
              return (
                <g key={i}>
                  {isActive && <circle cx={pt.x} cy={pt.y} r="20" fill="rgba(122,174,232,0.06)" stroke="rgba(122,174,232,0.15)" strokeWidth="1" />}
                  {reached && <circle cx={pt.x} cy={pt.y} r={isActive ? 12 : 7} fill="rgba(43,94,167,0.4)" filter="url(#dotGlow)" />}
                  <circle cx={pt.x} cy={pt.y} r={isActive ? 9 : reached ? 6 : 4} fill={reached ? (isActive ? '#7aaee8' : '#2B5EA7') : 'rgba(255,255,255,0.1)'} stroke={reached ? (isActive ? '#ffffff' : '#7aaee8') : 'rgba(122,174,232,0.3)'} strokeWidth={isActive ? '2' : '1.5'} style={{ transition: 'all 0.4s ease' }} />
                  {reached && <text x={pt.x} y={pt.y + 1} textAnchor="middle" dominantBaseline="middle" fontFamily="var(--font-inter)" fontSize={isActive ? '8' : '6'} fontWeight="700" fill="#ffffff">{i + 1}</text>}
                  {reached && !isActive && <text x={pt.x} y={i % 2 === 0 ? pt.y - 14 : pt.y + 18} textAnchor="middle" fontFamily="var(--font-inter)" fontSize="8" fill="rgba(122,174,232,0.5)">{stages[i].title.split(' ')[0]}</text>}
                </g>
              )
            })}
            {scrollProgress > 0 && scrollProgress < 1 && (() => {
              const currentPtIdx = Math.min(stages.length - 2, activeIdx)
              const nextPtIdx = Math.min(stages.length - 1, currentPtIdx + 1)
              const segProgress = (scrollProgress * stages.length) - currentPtIdx
              const cx = pts[currentPtIdx].x + (pts[nextPtIdx].x - pts[currentPtIdx].x) * Math.min(1, segProgress)
              const cy = pts[currentPtIdx].y + (pts[nextPtIdx].y - pts[currentPtIdx].y) * Math.min(1, segProgress)
              return <circle cx={cx} cy={cy} r="3" fill="#ffffff" opacity="0.8"><animate attributeName="opacity" values="0.8;0.2;0.8" dur="1.5s" repeatCount="indefinite" /></circle>
            })()}
          </svg>
        </div>
        <div>
          <div className={u.eyebrow}>Stage {active.num} of 07</div>
          <h3 className={u.h2}>{active.title}</h3>
          <p className={u.lead} style={{ margin: '10px 0 22px' }}>{active.sub}</p>
          <StagePoints points={active.points} />
          <div className={s.dots} aria-hidden="true">
            {stages.map((stage, i) => <i key={stage.num} className={i === activeIdx ? s.dotOn : i < activeIdx ? s.dotDone : undefined} />)}
          </div>
        </div>
      </div>
    </div>
  )
}

export default function Method() {
  return (
    <div className={u.page}>
      <Nav />

      {/* HEADER + ROADMAP */}
      <section className={u.head}>
        <div className={u.wrap}>
          <h1 className={u.h1}>The blueprint. <span className={`${u.accent} ${u.line}`}>Step by step.</span></h1>
        </div>
      </section>
      <section className={s.roadmap}>
        <div className={u.wrap}>
          <h2 className={u.h2}>7-Stage Roadmap</h2>
          <p className={u.lead}>From knowing nothing to scaling funded accounts. No guessing. No wasted money.</p>
          <div className={`${u.mobileOnly} ${s.rows}`}>
            <TapList defaultOpen={0} items={ROADMAP.map((st, i) => ({ key: st.num, kicker: String(i + 1), title: st.title, sub: st.sub, body: <StagePoints points={st.points} /> }))} />
          </div>
          <div className={u.desktopOnly}><RoadmapChart stages={ROADMAP} /></div>
        </div>
      </section>

      {/* PAYOUTS — approved Wall posts (hidden until at least one is switched on in Admin → Wall) */}
      <PayoutSlideshow title="Where the roadmap leads." subtitle="Real payouts from the founders and our members, straight from the Flow Capitals Payout Wall." />

      {/* YOUR WEEK — larger screens only; on phones the membership cards below already list this */}
      <section className={`${u.section} ${u.desktopOnly}`}>
        <div className={u.wrap}>
          <h2 className={u.h2}>Your Week</h2>
          <p className={u.lead}>Live calls with the mentors every week. Exact days and times are posted in the member calendar.</p>
          <div className={u.grid2}>
            {(['standard', 'premium'] as const).map(key => (
              <div key={key} className={`${u.card} ${u.cardLarge} ${key === 'premium' ? u.cardLit : ''}`}>
                <div className={u.kicker}>{WEEK[key].name}</div>
                <h3 className={u.h3}>{WEEK[key].tagline}</h3>
                <ul className={u.list}>
                  {WEEK[key].items.map(item => <li key={item.title}><strong>{item.title}</strong><br />{item.desc}</li>)}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* STANDARD VS PREMIUM */}
      <section className={u.section}>
        <div className={u.wrap}>
          <div className={u.eyebrow}>Your Membership</div>
          <h2 className={u.h2}>Two ways to learn. <span className={`${u.accent} ${u.line}`}>One blueprint.</span></h2>
          <div className={u.grid2}>
            <div className={`${u.card} ${u.cardLarge}`}>
              <div className={u.kicker}>Standard</div>
              <h3 className={s.planTitle}>The Self-Directed Path.</h3>
              <ReadMore height={110}>
                <p className={u.body}>As a Standard member you are the observer — and that is a position of strength. You move at your own pace, in a context where clarity grows without pressure.</p>
                <p className={u.body}>You watch. You learn. You apply. You build your own rhythm. For the self-motivated trader who knows how to take information and work with it independently — this is your path.</p>
              </ReadMore>
              <ul className={u.list}>{STANDARD.map(item => <li key={item}>{item}</li>)}</ul>
              <p className={u.quote}>&ldquo;The right environment, the right tools, the right analysis — at your own pace.&rdquo;</p>
            </div>
            <div className={`${u.card} ${u.cardLarge} ${u.cardLit}`}>
              <div className={u.kicker}>Premium</div>
              <h3 className={s.planTitle}>Personal Guidance.</h3>
              <ReadMore height={110}>
                <p className={u.body}>As a Premium member you have a mentor in your corner every single week. Not a recording. Not a chatbot. A real trader who has walked this path.</p>
                <p className={u.body}>The weekly 1-on-1 call is the core of this membership. Every week you sit down with your mentor and go through exactly where you are — what is working, what is not, and what to focus on next.</p>
              </ReadMore>
              <ul className={u.list}>{PREMIUM.map(item => <li key={item}>{item}</li>)}</ul>
              <p className={u.quote}>&ldquo;Every week, someone who has done this is in your corner. That changes everything.&rdquo;</p>
            </div>
          </div>
          <div className={s.nudge}>
            <p className={u.quote}>&ldquo;Not everyone needs a mentor. But everyone who has one moves faster.&rdquo;</p>
            <Link href="/membership" className={`${u.btn} ${u.primary}`}>Choose your path →</Link>
          </div>
        </div>
      </section>

      {/* PHILOSOPHY */}
      <section className={u.section}>
        <div className={`${u.wrap} ${u.split} ${u.top}`}>
          <div>
            <div className={u.eyebrow}>The Philosophy</div>
            <h2 className={u.h2} style={{ marginBottom: '24px' }}>Slow down to <span className={`${u.accent} ${u.line}`}>go faster.</span></h2>
            <ReadMore height={130}>
              <p className={u.body}>Every mistake I made — losing my entire account, paying more than $15K for the wrong education, moving to live capital too soon — happened because I rushed.</p>
              <p className={u.body}>The Flow Capitals method is built on the opposite principle. Each stage has a gate. You do not move forward until your data proves you are ready. Not your feelings — your data.</p>
              <p className={u.body}>This is how you build a trading career that lasts. Not a winning streak — a career.</p>
            </ReadMore>
          </div>
          <div className={u.mobileOnly}>
            <TapList items={PRINCIPLES.map(item => ({ key: item.num, kicker: item.num, title: item.title, body: item.desc }))} />
          </div>
          <div className={u.desktopOnly}>
            <div className={u.stack}>
              {PRINCIPLES.map(item => (
                <div key={item.num} className={u.card} style={{ padding: '24px 28px' }}>
                  <h3 className={u.h3}>{item.title}</h3>
                  <p className={u.body}>{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className={`${u.section} ${u.flushTop}`}>
        <div className={`${u.wrap} ${u.cta}`}>
          <div>
            <h2 className={u.h2}>Ready to follow the blueprint?</h2>
            <p className={u.lead}>Choose your membership and start your journey today.</p>
          </div>
          <div className={u.btnRow}>
            <Link href="/membership" className={`${u.btn} ${u.primary}`}>View Membership →</Link>
            <Link href="/discovery" className={`${u.btn} ${u.glass}`}>Our Story</Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  )
}
