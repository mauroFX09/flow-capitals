'use client'
import { useEffect, useState } from 'react'
import Nav from '@/components/Nav'
import Footer from '@/components/Footer'
import { TapList, ReadMore } from '@/components/MobileTap'

const STORY = [
  'Flow Capitals started with a question Mauro Steenhoudt kept asking himself: <strong>why is good trading education so hard to find?</strong> He dropped out of International Business at 20, researched every online business model, and chose trading. Numbers, data, markets. It matched who he is.',
  'Over the next two years he invested more than <strong>$15,000 in trading education</strong>. Multiple mentors, multiple programs. He picked up risk management and journaling, but none of it gave him a foundation that fit his personality.',
  'Then he found <strong>ICT</strong> and studied it like a university degree, until he had built a strategy entirely his own. He moved to live capital too soon and lost everything. He went back to work, saved, started over, and this time trusted the process. It worked: consistent payouts, funded accounts, a real track record.',
  'From the very beginning, Mauro was not alone. <strong>Oliwier Kowal</strong> was there from day one, and together they founded Flow Capitals. Mauro came up with the idea; Oliwier helped build it into what it is today. Mauro now teaches quant trading for prop firms, Oliwier teaches the ICT approach.',
  '<strong>Flow Capitals exists so nobody has to pay what we paid or lose what we lost to find what we found.</strong>',
]

const TIMELINE = [
  { year: '2021', title: 'The decision', desc: 'Mauro dropped out of International Business, refused the corporate path and researched every online business model. Trading was the one that fit.', milestone: false },
  { year: '2022', title: 'First investment', desc: 'Went back to work and saved. Invested the first $5,000+ into trading education. The strategy never clicked — but the foundation of risk management and journaling was laid.', milestone: false },
  { year: '2023', title: '$15,000+ spent. Still searching.', desc: 'Total invested in mentors and programs passed $15,000. Found ICT on YouTube. Studied it with the intensity of a university degree. The missing piece was finally found.', milestone: false },
  { year: '2023', title: 'The expensive lesson', desc: 'Built a personalised strategy and moved to live capital too soon. Lost everything. Back to working for a boss. Saved again. But this time, the blueprint existed.', milestone: false },
  { year: '2024', title: 'Flow Capitals founded.', desc: 'Returned with patience and followed the blueprint exactly. Consistent payouts, multiple funded accounts, a verified track record. Mauro came up with the idea for Flow Capitals, and Oliwier Kowal was there from the very beginning as co-founder. Together they launched it to give every serious trader the path they had to build alone.', milestone: true },
  { year: '2025', title: 'First members. First payouts.', desc: 'The first students joined the blueprint. Mauro and Oliwier began mentoring members side by side, each with his own approach: quant trading for prop firms (Mauro) and ICT (Oliwier).', milestone: false },
  { year: '2026', title: 'The community grows.', desc: 'More members, more payouts, more proof — every payout posted on the Wall. The platform you are on right now is the result of every lesson learned since 2021.', milestone: true },
]

const WHAT_WE_ARE = [
  { num: 'I', title: 'Real methodology', desc: 'Built from years of live trading, not from a course someone else sold. Every concept is battle-tested in real markets with real money.' },
  { num: 'II', title: 'Psychology first', desc: 'The strategy is 30% of the game. Psychology is 70%. We spend as much time on the mind as on the chart — because that is where trading is won or lost.' },
  { num: 'III', title: 'Journal-driven', desc: 'Every member tracks every trade. Performance is measured by data, not feelings. This is how you find your edge and keep it.' },
  { num: 'IV', title: 'Real mentorship', desc: 'Premium members get a real human being in their corner every week. Not a bot, not a pre-recorded course. A mentor who has done it and is still doing it.' },
  { num: 'V', title: 'Proof, not promises', desc: '$150K+ in certified payouts from real members. Every payout posted publicly. We do not ask you to trust us — we show you the results.' },
  { num: 'VI', title: 'The flow state', desc: 'Flow Capitals is named for the state where performance becomes effortless. That is what we are building toward — not a winning trade, but a way of trading.' },
]

const VALUES = [
  { title: 'Honesty', desc: 'We tell you what trading actually takes. No overnight success stories. No magic strategies. Just the truth about the work required.' },
  { title: 'Data', desc: 'Every decision is backed by data. Your journal, your backtest, your live results. Never feelings, never hope.' },
  { title: 'Patience', desc: 'The biggest edge in trading is time. We build slow and we build right. Rushing has cost everyone here — we do not let it cost you.' },
  { title: 'Flow', desc: 'The end goal is effortless performance. When your process is so ingrained that execution becomes natural — that is the flow state.' },
]

export default function Discovery() {
  const [isMobile, setIsMobile] = useState(false)
  const [openStep, setOpenStep] = useState<number | null>(null)

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768)
    check()
    window.addEventListener('resize', check)
    return () => window.removeEventListener('resize', check)
  }, [])

  const p = isMobile ? '48px 24px' : '80px'

  return (
    <div style={{ background: '#F5F2EC', fontFamily: 'var(--font-playfair)', paddingTop: '88px' }}>
      <Nav />

      {/* PAGE HEADER */}
      <section style={{ padding: isMobile ? '40px 24px 32px' : '80px 80px 60px', background: '#ffffff', borderBottom: '0.5px solid rgba(26,26,26,0.08)' }}>
        <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
          <div style={{ fontFamily: 'var(--font-inter)', fontSize: '10px', color: '#2B5EA7', letterSpacing: '0.18em', textTransform: 'uppercase' as const, marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ width: '28px', height: '1px', background: '#2B5EA7' }} />Discovery
          </div>
          <h1 style={{ fontFamily: 'var(--font-playfair)', fontSize: isMobile ? '40px' : '64px', fontWeight: '700', lineHeight: '1.05', letterSpacing: isMobile ? '-1px' : '-2px', color: '#1a1a1a', marginBottom: '0', maxWidth: '700px' }}>
            Who we are.<br /><span style={{ color: '#2B5EA7', fontStyle: 'italic' }}>Why we exist.</span>
          </h1>
          <div style={{ width: '60px', height: '3px', background: '#2B5EA7', margin: '28px 0 0' }} />
        </div>
      </section>

      {/* FOUNDER STORY */}
      <section style={{ padding: p, background: '#F5F2EC' }}>
        <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
          <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', gap: isMobile ? '40px' : '80px', alignItems: 'start' }}>
            <div>
              <div style={{ fontFamily: 'var(--font-inter)', fontSize: '10px', color: '#2B5EA7', letterSpacing: '0.18em', textTransform: 'uppercase' as const, marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{ width: '28px', height: '1px', background: '#2B5EA7' }} />How it started
              </div>
              <h2 style={{ fontFamily: 'var(--font-playfair)', fontSize: isMobile ? '32px' : '44px', fontWeight: '700', lineHeight: '1.05', letterSpacing: '-1.5px', color: '#1a1a1a', marginBottom: '0' }}>
                Built from failure.<br /><span style={{ color: '#2B5EA7', fontStyle: 'italic' }}>Proven by results.</span>
              </h2>
              <div style={{ width: '40px', height: '3px', background: '#2B5EA7', margin: '24px 0 28px' }} />
              {/* Founders panel — swap for a real photo of Mauro & Oliwier once it arrives */}
              <div style={{ background: '#0d1e36', padding: isMobile ? '28px 24px' : '36px 36px', marginBottom: '2px' }}>
                <div style={{ fontFamily: 'var(--font-inter)', fontSize: '10px', color: '#7aaee8', letterSpacing: '0.18em', textTransform: 'uppercase' as const, marginBottom: '20px' }}>The co-founders</div>
                {[
                  { name: 'Mauro Steenhoudt', role: 'Quant trading for prop firms' },
                  { name: 'Oliwier Kowal', role: 'ICT trading' },
                ].map((f, i) => (
                  <div key={f.name} style={{ display: 'flex', alignItems: 'center', gap: '16px', paddingTop: i ? '16px' : 0, marginTop: i ? '16px' : 0, borderTop: i ? '0.5px solid rgba(255,255,255,0.1)' : 'none' }}>
                    <div style={{ width: '48px', height: '48px', borderRadius: '50%', border: '1px solid rgba(122,174,232,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      <span style={{ fontFamily: 'var(--font-playfair)', fontSize: '20px', fontWeight: '700', color: '#ffffff' }}>{f.name[0]}</span>
                    </div>
                    <div>
                      <div style={{ fontFamily: 'var(--font-playfair)', fontSize: '18px', fontWeight: '700', color: '#ffffff' }}>{f.name}</div>
                      <div style={{ fontFamily: 'var(--font-inter)', fontSize: '12px', color: 'rgba(255,255,255,0.55)', marginTop: '2px' }}>{f.role}</div>
                    </div>
                  </div>
                ))}
              </div>
              <div style={{ padding: '20px 24px', background: '#ffffff', borderLeft: '3px solid #2B5EA7' }}>
                <p style={{ fontFamily: 'var(--font-playfair)', fontStyle: 'italic', fontSize: '15px', color: '#2B5EA7', lineHeight: '1.7', margin: '0 0 10px' }}>
                  &ldquo;The blueprint cost us years of failure to build. We are giving it to you — with the mentorship we wish we had.&rdquo;
                </p>
                <div style={{ fontFamily: 'var(--font-inter)', fontSize: '10px', color: '#8a8070', letterSpacing: '0.1em', textTransform: 'uppercase' as const }}>— Mauro &amp; Oliwier, Co-founders</div>
              </div>
            </div>

            <ReadMore isMobile={isMobile} height={210}>
              {STORY.map((text, i) => (
                <p key={i} style={{ fontFamily: 'var(--font-playfair)', fontSize: '16px', color: '#3a3530', lineHeight: '1.9', marginBottom: '22px' }} dangerouslySetInnerHTML={{ __html: text }} />
              ))}
            </ReadMore>
          </div>
        </div>
      </section>

      {/* TIMELINE */}
      <section style={{ padding: p, background: '#ffffff' }}>
        <div style={{ maxWidth: '800px', margin: '0 auto' }}>
          <div style={{ fontFamily: 'var(--font-inter)', fontSize: '10px', color: '#2B5EA7', letterSpacing: '0.18em', textTransform: 'uppercase' as const, marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ width: '28px', height: '1px', background: '#2B5EA7' }} />The Journey
          </div>
          <h2 style={{ fontFamily: 'var(--font-playfair)', fontSize: isMobile ? '28px' : '40px', fontWeight: '700', color: '#1a1a1a', marginBottom: '0', letterSpacing: '-1px' }}>Every step that led here.</h2>
          <div style={{ width: '40px', height: '3px', background: '#2B5EA7', margin: '24px 0 48px' }} />

          {TIMELINE.map((item, i, arr) => (
            <div key={i} style={{ display: 'flex', gap: isMobile ? '16px' : '28px' }}>
              {/* Dot + line: the line stretches to the next dot, however long the text is */}
              <div style={{ width: '20px', flexShrink: 0, display: 'flex', flexDirection: 'column' as const, alignItems: 'center', paddingTop: '3px' }}>
                <div style={{ width: item.milestone ? '16px' : '12px', height: item.milestone ? '16px' : '12px', boxSizing: 'border-box' as const, borderRadius: '50%', background: item.milestone ? '#2B5EA7' : '#ffffff', border: '2px solid #2B5EA7', flexShrink: 0, boxShadow: item.milestone ? '0 0 0 4px rgba(43,94,167,0.1)' : 'none' }} />
                {i < arr.length - 1 && <div style={{ width: '1px', flex: 1, minHeight: '24px', background: 'rgba(43,94,167,0.2)', marginTop: '6px' }} />}
              </div>
              <div style={{ flex: 1, minWidth: 0, paddingBottom: i < arr.length - 1 ? (isMobile ? '24px' : '36px') : '0' }}>
                <div style={{ fontFamily: 'var(--font-inter)', fontSize: '10px', color: item.milestone ? '#2B5EA7' : '#8a8070', letterSpacing: '0.1em', marginBottom: '4px', textTransform: 'uppercase' as const, fontWeight: item.milestone ? '700' : '400' }}>{item.year}{item.milestone ? ' — Milestone' : ''}</div>
                {isMobile ? (
                  <button onClick={() => setOpenStep(openStep === i ? null : i)} aria-expanded={openStep === i}
                    style={{ width: '100%', background: 'none', border: 'none', padding: 0, textAlign: 'left' as const, cursor: 'pointer', display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '12px' }}>
                    <span style={{ fontFamily: 'var(--font-playfair)', fontSize: '16px', fontWeight: '700', color: item.milestone ? '#2B5EA7' : '#1a1a1a', lineHeight: 1.35 }}>{item.title}</span>
                    <span style={{ fontFamily: 'var(--font-inter)', fontSize: '18px', lineHeight: 1, color: '#2B5EA7', transform: openStep === i ? 'rotate(45deg)' : 'none', transition: 'transform 0.25s', flexShrink: 0 }}>+</span>
                  </button>
                ) : (
                  <div style={{ fontFamily: 'var(--font-playfair)', fontSize: '17px', fontWeight: '700', color: item.milestone ? '#2B5EA7' : '#1a1a1a', marginBottom: '6px' }}>{item.title}</div>
                )}
                {(!isMobile || openStep === i) && (
                  <div style={{ fontFamily: 'var(--font-playfair)', fontSize: isMobile ? '14px' : '15px', color: '#6a6060', lineHeight: '1.75', marginTop: isMobile ? '8px' : 0 }}>{item.desc}</div>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* TEAM */}
      <section style={{ padding: p, background: '#F5F2EC' }}>
        <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
          <div style={{ fontFamily: 'var(--font-inter)', fontSize: '10px', color: '#2B5EA7', letterSpacing: '0.18em', textTransform: 'uppercase' as const, marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ width: '28px', height: '1px', background: '#2B5EA7' }} />The Team
          </div>
          <h2 style={{ fontFamily: 'var(--font-playfair)', fontSize: isMobile ? '32px' : '44px', fontWeight: '700', color: '#1a1a1a', marginBottom: '0', letterSpacing: '-1px' }}>
            Two traders.<br /><span style={{ color: '#2B5EA7', fontStyle: 'italic' }}>One blueprint.</span>
          </h2>
          <div style={{ width: '40px', height: '3px', background: '#2B5EA7', margin: '24px 0 40px' }} />

          <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : 'repeat(2, 1fr)', gap: '2px', background: 'rgba(26,26,26,0.06)' }}>
            {[
              { name: 'Mauro Steenhoudt', role: 'Co-founder · Quant trading for props', desc: "Dropped out of business school, spent more than $15K on trading education that didn't work, and found his own path through years of obsessive study. Came up with the idea for Flow Capitals so no one else has to pay that price. Teaches quant trading for prop firms.", quote: 'Every rule in the blueprint was paid for with a mistake. You do not have to make them.' },
              { name: 'Oliwier Kowal', role: 'Co-founder · ICT trading', desc: 'Co-founder of Flow Capitals, there from the very beginning. Teaches the ICT approach. Oliwier brings a methodical and analytical approach to mentorship — breaking down complex concepts into clear, actionable frameworks.', quote: 'Consistency is not a talent. It is a system. We teach you the system.' },
            ].map((member) => (
              <div key={member.name} style={{ background: '#ffffff', padding: isMobile ? '32px 24px' : '44px 40px' }}>
                <div style={{ width: '80px', height: '80px', borderRadius: '50%', background: '#0d1e36', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '20px' }}>
                  <span style={{ fontFamily: 'var(--font-playfair)', fontSize: '28px', fontWeight: '700', color: '#ffffff' }}>{member.name[0]}</span>
                </div>
                <div style={{ fontFamily: 'var(--font-inter)', fontSize: '9px', color: '#2B5EA7', letterSpacing: '0.14em', textTransform: 'uppercase' as const, marginBottom: '6px' }}>{member.role}</div>
                <div style={{ fontFamily: 'var(--font-playfair)', fontSize: '22px', fontWeight: '700', color: '#1a1a1a', marginBottom: '16px', lineHeight: '1.2' }}>{member.name}</div>
                <div style={{ marginBottom: '20px' }}>
                  <ReadMore isMobile={isMobile} height={92} fade="#ffffff">
                    <p style={{ fontFamily: 'var(--font-inter)', fontSize: '13px', color: '#6a6060', lineHeight: '1.75', margin: 0 }}>{member.desc}</p>
                  </ReadMore>
                </div>
                <div style={{ padding: '16px 20px', background: '#F5F2EC', borderLeft: '2px solid #2B5EA7' }}>
                  <p style={{ fontFamily: 'var(--font-playfair)', fontStyle: 'italic', fontSize: '13px', color: '#2B5EA7', lineHeight: '1.6', margin: 0 }}>&ldquo;{member.quote}&rdquo;</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* WHAT IS FLOW CAPITALS */}
      <section style={{ padding: p, background: '#ffffff' }}>
        <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
          <div style={{ fontFamily: 'var(--font-inter)', fontSize: '10px', color: '#2B5EA7', letterSpacing: '0.18em', textTransform: 'uppercase' as const, marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ width: '28px', height: '1px', background: '#2B5EA7' }} />What We Are
          </div>
          <h2 style={{ fontFamily: 'var(--font-playfair)', fontSize: isMobile ? '32px' : '44px', fontWeight: '700', color: '#1a1a1a', marginBottom: '0', letterSpacing: '-1px', maxWidth: '700px', lineHeight: '1.1' }}>
            The trading education<br /><span style={{ color: '#2B5EA7', fontStyle: 'italic' }}>we wish existed when we started.</span>
          </h2>
          <div style={{ width: '40px', height: '3px', background: '#2B5EA7', margin: '24px 0 40px' }} />

          {isMobile ? (
            <TapList items={WHAT_WE_ARE.map(item => ({ key: item.num, kicker: item.num, title: item.title, body: item.desc }))} />
          ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '2px', background: 'rgba(26,26,26,0.06)' }}>
            {WHAT_WE_ARE.map((item) => (
              <div key={item.title}
                style={{ padding: isMobile ? '28px 24px' : '44px 36px', background: '#F5F2EC', position: 'relative', overflow: 'hidden', cursor: 'default', transition: 'background 0.25s' }}
                onMouseEnter={e => {
                  e.currentTarget.style.background = '#0d1e36'
                  const title = e.currentTarget.querySelector('.card-title') as HTMLElement
                  const desc = e.currentTarget.querySelector('.card-desc') as HTMLElement
                  const num = e.currentTarget.querySelector('.card-num') as HTMLElement
                  const line = e.currentTarget.querySelector('.card-line') as HTMLElement
                  if (title) title.style.color = '#ffffff'
                  if (desc) desc.style.color = 'rgba(255,255,255,0.55)'
                  if (num) num.style.color = 'rgba(122,174,232,0.12)'
                  if (line) line.style.background = '#7aaee8'
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.background = '#F5F2EC'
                  const title = e.currentTarget.querySelector('.card-title') as HTMLElement
                  const desc = e.currentTarget.querySelector('.card-desc') as HTMLElement
                  const num = e.currentTarget.querySelector('.card-num') as HTMLElement
                  const line = e.currentTarget.querySelector('.card-line') as HTMLElement
                  if (title) title.style.color = '#1a1a1a'
                  if (desc) desc.style.color = '#8a8070'
                  if (num) num.style.color = 'rgba(43,94,167,0.06)'
                  if (line) line.style.background = '#2B5EA7'
                }}
              >
                <div className="card-num" style={{ fontFamily: 'var(--font-playfair)', fontSize: isMobile ? '64px' : '96px', fontWeight: '700', color: 'rgba(43,94,167,0.06)', lineHeight: 1, position: 'absolute', top: '12px', right: '20px', letterSpacing: '-2px', userSelect: 'none' as const, transition: 'color 0.25s', pointerEvents: 'none' }}>{item.num}</div>
                <div className="card-line" style={{ width: '28px', height: '2px', background: '#2B5EA7', marginBottom: '20px', transition: 'background 0.25s' }} />
                <div className="card-title" style={{ fontFamily: 'var(--font-playfair)', fontSize: '18px', fontWeight: '700', color: '#1a1a1a', marginBottom: '10px', transition: 'color 0.25s' }}>{item.title}</div>
                <div className="card-desc" style={{ fontFamily: 'var(--font-inter)', fontSize: '13px', color: '#8a8070', lineHeight: '1.75', transition: 'color 0.25s' }}>{item.desc}</div>
              </div>
            ))}
          </div>
          )}
        </div>
      </section>

      {/* VALUES */}
      <section style={{ padding: p, background: '#1a2a4a' }}>
        <div style={{ maxWidth: '1100px', margin: '0 auto', textAlign: 'center' as const }}>
          <div style={{ fontFamily: 'var(--font-inter)', fontSize: '10px', color: '#7aaee8', letterSpacing: '0.18em', textTransform: 'uppercase' as const, marginBottom: '20px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '12px' }}>
            <div style={{ width: '28px', height: '1px', background: '#7aaee8' }} />Our Values<div style={{ width: '28px', height: '1px', background: '#7aaee8' }} />
          </div>
          <h2 style={{ fontFamily: 'var(--font-playfair)', fontSize: isMobile ? '28px' : '44px', fontWeight: '700', color: '#ffffff', marginBottom: '0', letterSpacing: '-1px' }}>What Flow Capitals stands for.</h2>
          <div style={{ width: '40px', height: '3px', background: '#2B5EA7', margin: '24px auto 48px' }} />
          {isMobile ? (
            <div style={{ textAlign: 'left' as const }}>
              <TapList dark items={VALUES.map(item => ({ key: item.title, title: item.title, body: item.desc }))} />
            </div>
          ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: '24px', textAlign: 'left' as const }}>
            {VALUES.map(item => (
              <div key={item.title} style={{ padding: isMobile ? '20px 16px' : '28px 24px', background: 'rgba(255,255,255,0.04)', border: '0.5px solid rgba(255,255,255,0.08)' }}>
                <div style={{ fontFamily: 'var(--font-playfair)', fontSize: isMobile ? '16px' : '18px', fontWeight: '700', color: '#ffffff', marginBottom: '10px' }}>{item.title}</div>
                <div style={{ fontFamily: 'var(--font-inter)', fontSize: '13px', color: 'rgba(255,255,255,0.5)', lineHeight: '1.7' }}>{item.desc}</div>
              </div>
            ))}
          </div>
          )}
        </div>
      </section>

      {/* CTA */}
      <section style={{ padding: isMobile ? '48px 24px' : '80px', background: '#F5F2EC', display: 'flex', flexDirection: isMobile ? 'column' : 'row', alignItems: isMobile ? 'flex-start' : 'center', justifyContent: 'space-between', gap: isMobile ? '28px' : '0' }}>
        <div>
          <h2 style={{ fontFamily: 'var(--font-playfair)', fontSize: isMobile ? '26px' : '32px', fontWeight: '700', color: '#1a1a1a', marginBottom: '8px' }}>Ready to join Flow Capitals?</h2>
          <p style={{ fontFamily: 'var(--font-playfair)', fontStyle: 'italic', fontSize: '15px', color: '#8a8070' }}>See the full roadmap or choose your membership today.</p>
        </div>
        <div style={{ display: 'flex', flexDirection: isMobile ? 'column' : 'row', gap: '12px', width: isMobile ? '100%' : 'auto' }}>
          <a href="/membership" style={{ background: '#2B5EA7', color: '#ffffff', fontFamily: 'var(--font-inter)', fontSize: '11px', letterSpacing: '0.12em', textTransform: 'uppercase' as const, padding: '14px 32px', textDecoration: 'none', fontWeight: '700', textAlign: 'center' as const }}
            onMouseEnter={e => e.currentTarget.style.background = '#1a4a8f'}
            onMouseLeave={e => e.currentTarget.style.background = '#2B5EA7'}
          >View Membership →</a>
          <a href="/method" style={{ background: 'none', border: '1.5px solid #2B5EA7', color: '#2B5EA7', fontFamily: 'var(--font-inter)', fontSize: '11px', letterSpacing: '0.12em', textTransform: 'uppercase' as const, padding: '13px 28px', textDecoration: 'none', textAlign: 'center' as const }}
            onMouseEnter={e => { e.currentTarget.style.background = '#2B5EA7'; e.currentTarget.style.color = '#fff' }}
            onMouseLeave={e => { e.currentTarget.style.background = 'none'; e.currentTarget.style.color = '#2B5EA7' }}
          >Our Method</a>
        </div>
      </section>

      <Footer />
    </div>
  )
}