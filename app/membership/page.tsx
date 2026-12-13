'use client'
import { useEffect, useState } from 'react'
import Nav from '@/components/Nav'
import Footer from '@/components/Footer'
import { TapList } from '@/components/MobileTap'

const INCLUDED = [
  { num: '01', title: 'Platform Access', desc: 'Your own personal trading dashboard. Log trades, track your edge, and analyse your behaviour over time — all in one place.' },
  { num: '02', title: 'Video Course Library', desc: 'A complete course that is always growing. New content added as the market evolves. You never stop learning.' },
  { num: '03', title: 'High-End Trade Journal', desc: 'Not just a spreadsheet. A professional journal with the tools serious traders use to build a real track record.' },
  { num: '04', title: 'Discord Community', desc: 'A private network of driven traders. The people around you shape your results more than any strategy.' },
  { num: '05', title: 'Mentor Guidance', desc: 'Ask your questions and get direct answers from the mentors. Real feedback. Real accountability. No generic replies.' },
]

const GOALS = [
  { label: 'Consistent profitability', desc: 'Not one good month. A repeatable edge you can prove across hundreds of trades.' },
  { label: 'The right mindset', desc: 'Understanding how psychology drives every decision you make — and how to control it.' },
  { label: 'An environment to perform', desc: 'Structure, accountability, and the right people around you to bring out your best.' },
]

export default function Membership() {
  const [isMobile, setIsMobile] = useState(false)

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768)
    check()
    window.addEventListener('resize', check)
    return () => window.removeEventListener('resize', check)
  }, [])

  return (
    <div style={{ background: '#F5F2EC', minHeight: '100vh', fontFamily: 'var(--font-playfair)' }}>
      <Nav />

      {/* ── Hero ── */}
      <div style={{ background: '#071428', padding: isMobile ? '120px 24px 80px' : '160px 80px 100px', textAlign: 'center' }}>
        <div style={{ fontFamily: 'var(--font-inter)', fontSize: '10px', letterSpacing: '0.2em', textTransform: 'uppercase' as const, color: '#7aaee8', marginBottom: '28px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '14px' }}>
          <div style={{ width: '32px', height: '0.5px', background: 'rgba(122,174,232,0.4)' }} />
          One Program · One Year
          <div style={{ width: '32px', height: '0.5px', background: 'rgba(122,174,232,0.4)' }} />
        </div>
        <h1 style={{ fontFamily: 'var(--font-playfair)', fontSize: isMobile ? '42px' : '76px', fontWeight: '700', color: '#ffffff', letterSpacing: isMobile ? '-2px' : '-3px', lineHeight: '1.0', margin: '0 auto 28px', maxWidth: '900px' }}>
          The last trading program<br />you will ever need.
        </h1>
        <p style={{ fontFamily: 'var(--font-inter)', fontStyle: 'italic', fontSize: isMobile ? '15px' : '17px', color: 'rgba(255,255,255,0.45)', lineHeight: '1.8', maxWidth: '480px', margin: '0 auto 48px' }}>
          Flow Capitals is not a course. It is a structured environment built to make you a consistently profitable trader — in twelve months.
        </p>
        <a href="#included" style={{ fontFamily: 'var(--font-inter)', fontSize: '11px', letterSpacing: '0.14em', textTransform: 'uppercase' as const, color: '#ffffff', border: '0.5px solid rgba(255,255,255,0.25)', padding: '16px 44px', textDecoration: 'none', display: 'inline-block', transition: 'all 0.2s' }}
          onMouseEnter={e => { e.currentTarget.style.borderColor = '#7aaee8'; e.currentTarget.style.color = '#7aaee8' }}
          onMouseLeave={e => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.25)'; e.currentTarget.style.color = '#ffffff' }}
        >
          See what is included
        </a>
      </div>

      {/* ── What is included ── */}
      <div id="included" style={{ background: '#F5F2EC', padding: isMobile ? '60px 24px' : '100px 80px' }}>
        <div style={{ maxWidth: '960px', margin: '0 auto' }}>
          <div style={{ marginBottom: isMobile ? '48px' : '64px' }}>
            <div style={{ fontFamily: 'var(--font-inter)', fontSize: '10px', letterSpacing: '0.2em', textTransform: 'uppercase' as const, color: '#2B5EA7', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div style={{ width: '24px', height: '1px', background: '#2B5EA7' }} />
              What is included
            </div>
            <h2 style={{ fontSize: isMobile ? '32px' : '48px', fontWeight: '700', color: '#1a1a1a', letterSpacing: '-2px', lineHeight: '1.05', margin: 0, maxWidth: '600px' }}>
              Everything you need.<br />Nothing you do not.
            </h2>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', gap: '2px' }}>
            {isMobile ? (
              <div style={{ background: '#ffffff', padding: '4px 24px' }}>
                <TapList items={INCLUDED.map(item => ({ key: item.num, kicker: item.num, title: item.title, body: item.desc }))} />
              </div>
            ) : INCLUDED.map((item, i) => (
              <div key={i} style={{ background: '#ffffff', padding: isMobile ? '28px 24px' : '36px 40px' }}>
                <div style={{ fontFamily: 'var(--font-inter)', fontSize: '10px', color: '#2B5EA7', letterSpacing: '0.08em', marginBottom: '12px' }}>{item.num}</div>
                <div style={{ fontSize: isMobile ? '20px' : '22px', fontWeight: '700', color: '#1a1a1a', letterSpacing: '-0.5px', marginBottom: '10px' }}>{item.title}</div>
                <p style={{ fontFamily: 'var(--font-inter)', fontSize: '14px', color: '#8a8070', lineHeight: '1.7', margin: 0, fontStyle: 'italic' }}>{item.desc}</p>
              </div>
            ))}
            <div style={{ background: '#0d1e36', padding: isMobile ? '28px 24px' : '36px 40px', display: 'flex', flexDirection: 'column' as const, justifyContent: 'center' }}>
              <div style={{ fontSize: isMobile ? '20px' : '22px', fontWeight: '700', color: '#ffffff', letterSpacing: '-0.5px', marginBottom: '16px' }}>
                Ready to find out<br />if this is for you?
              </div>
              <a href="/contact" style={{ fontFamily: 'var(--font-inter)', fontSize: '11px', letterSpacing: '0.12em', textTransform: 'uppercase' as const, color: '#7aaee8', textDecoration: 'none', transition: 'opacity 0.2s' }}
                onMouseEnter={e => { e.currentTarget.style.opacity = '0.7' }}
                onMouseLeave={e => { e.currentTarget.style.opacity = '1' }}
              >
                Get in touch →
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* ── Our goal for you ── */}
      <div style={{ background: '#071428', padding: isMobile ? '60px 24px' : '100px 80px' }}>
        <div style={{ maxWidth: '960px', margin: '0 auto' }}>
          <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', gap: isMobile ? '48px' : '80px', alignItems: 'center' }}>
            <div>
              <div style={{ fontFamily: 'var(--font-inter)', fontSize: '10px', letterSpacing: '0.2em', textTransform: 'uppercase' as const, color: '#7aaee8', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{ width: '24px', height: '0.5px', background: '#7aaee8' }} />
                What we are building together
              </div>
              <h2 style={{ fontSize: isMobile ? '34px' : '50px', fontWeight: '700', color: '#ffffff', letterSpacing: '-2px', lineHeight: '1.05', margin: '0 0 20px' }}>
                The goal is not to learn.<br />The goal is to <span style={{ color: '#7aaee8', fontStyle: 'italic' }}>perform.</span>
              </h2>
              <p style={{ fontFamily: 'var(--font-inter)', fontSize: '15px', color: 'rgba(255,255,255,0.4)', lineHeight: '1.8', margin: 0, fontStyle: 'italic' }}>
                Anyone can learn how to read a chart. We are here to build something harder — the discipline, the mindset, and the environment where your best trading can actually emerge.
              </p>
            </div>
            {isMobile ? (
              <TapList dark items={GOALS.map(item => ({ key: item.label, title: item.label, body: item.desc }))} />
            ) : (
            <div style={{ display: 'flex', flexDirection: 'column' as const, gap: '2px' }}>
              {GOALS.map((item, i) => (
                <div key={i} style={{ background: 'rgba(255,255,255,0.04)', padding: '28px 32px', borderLeft: '2px solid #2B5EA7' }}>
                  <div style={{ fontSize: '18px', fontWeight: '700', color: '#ffffff', letterSpacing: '-0.5px', marginBottom: '8px' }}>{item.label}</div>
                  <p style={{ fontFamily: 'var(--font-inter)', fontSize: '13px', color: 'rgba(255,255,255,0.4)', lineHeight: '1.7', margin: 0, fontStyle: 'italic' }}>{item.desc}</p>
                </div>
              ))}
            </div>
            )}
          </div>
        </div>
      </div>

      {/* ── Be honest ── */}
      <div style={{ background: '#F5F2EC', padding: isMobile ? '60px 0' : '100px 0' }}>
        <div style={{ maxWidth: '960px', margin: '0 auto', padding: '0 24px' }}>
          <div style={{ textAlign: 'center' as const, marginBottom: '48px' }}>
            <h2 style={{ fontSize: isMobile ? '30px' : '44px', fontWeight: '700', color: '#1a1a1a', letterSpacing: '-2px', margin: '0 0 10px' }}>Be honest with yourself.</h2>
            <p style={{ fontFamily: 'var(--font-inter)', fontStyle: 'italic', fontSize: '15px', color: '#8a8070', margin: 0 }}>We are selective. Not everyone is the right fit — and that is intentional.</p>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', gap: '2px' }}>
            <div style={{ background: '#ffffff', padding: isMobile ? '36px 24px' : '48px 44px' }}>
              <div style={{ fontFamily: 'var(--font-inter)', fontSize: '9px', letterSpacing: '0.16em', textTransform: 'uppercase' as const, color: '#22c55e', marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                <div style={{ width: '4px', height: '4px', borderRadius: '50%', background: '#22c55e' }} />
                This is for you
              </div>
              {[
                'You are ready to commit fully for one year.',
                'You want a proven system — not random tips.',
                'You are prepared to study and log your trades every day.',
                'You take full responsibility for your own results.',
                'You understand that consistency takes time to build.',
              ].map((item, i) => (
                <div key={i} style={{ display: 'flex', gap: '14px', marginBottom: '16px', alignItems: 'flex-start' }}>
                  <span style={{ fontFamily: 'var(--font-inter)', color: '#22c55e', fontSize: '11px', marginTop: '2px', flexShrink: 0 }}>✓</span>
                  <p style={{ fontFamily: 'var(--font-inter)', fontStyle: 'italic', fontSize: '14px', color: '#3a3530', lineHeight: '1.6', margin: 0 }}>{item}</p>
                </div>
              ))}
            </div>
            <div style={{ background: '#0d1e36', padding: isMobile ? '36px 24px' : '48px 44px' }}>
              <div style={{ fontFamily: 'var(--font-inter)', fontSize: '9px', letterSpacing: '0.16em', textTransform: 'uppercase' as const, color: '#dc3232', marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                <div style={{ width: '4px', height: '4px', borderRadius: '50%', background: '#dc3232' }} />
                This is not for you
              </div>
              {[
                'You are looking for a shortcut to quick profits.',
                'You expect someone else to trade for you.',
                'You are not willing to put in time every single day.',
                'You cannot handle losses without blaming the system.',
                'You want guaranteed results without doing the work.',
              ].map((item, i) => (
                <div key={i} style={{ display: 'flex', gap: '14px', marginBottom: '16px', alignItems: 'flex-start' }}>
                  <span style={{ fontFamily: 'var(--font-inter)', color: '#dc3232', fontSize: '11px', marginTop: '2px', flexShrink: 0 }}>✕</span>
                  <p style={{ fontFamily: 'var(--font-inter)', fontStyle: 'italic', fontSize: '14px', color: 'rgba(255,255,255,0.65)', lineHeight: '1.6', margin: 0 }}>{item}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ── CTA ── */}
      <div style={{ background: '#ffffff', padding: isMobile ? '60px 24px' : '100px 80px' }}>
        <div style={{ maxWidth: '720px', margin: '0 auto', textAlign: 'center' as const }}>
          <div style={{ fontFamily: 'var(--font-inter)', fontSize: '10px', letterSpacing: '0.2em', textTransform: 'uppercase' as const, color: '#2B5EA7', marginBottom: '20px' }}>One year. One decision.</div>
          <h2 style={{ fontSize: isMobile ? '34px' : '54px', fontWeight: '700', color: '#1a1a1a', letterSpacing: '-2px', lineHeight: '1.05', marginBottom: '20px' }}>
            If you are serious,<br />we want to hear from you.
          </h2>
          <p style={{ fontFamily: 'var(--font-inter)', fontStyle: 'italic', fontSize: isMobile ? '15px' : '16px', color: '#8a8070', lineHeight: '1.8', maxWidth: '520px', margin: '0 auto 44px' }}>
            There is no price on this page. Because the first step is a conversation. We want to understand where you are and what you are looking for before you commit to anything.
          </p>
          <a href="/contact" style={{ display: 'inline-block', background: '#2B5EA7', color: '#ffffff', fontFamily: 'var(--font-inter)', fontSize: '12px', letterSpacing: '0.12em', textTransform: 'uppercase' as const, padding: '18px 56px', textDecoration: 'none', fontWeight: '700', transition: 'background 0.2s' }}
            onMouseEnter={e => { e.currentTarget.style.background = '#1a4a8f' }}
            onMouseLeave={e => { e.currentTarget.style.background = '#2B5EA7' }}
          >
            Get in touch →
          </a>
          <p style={{ fontFamily: 'var(--font-inter)', fontSize: '11px', color: '#c0b8a8', marginTop: '16px' }}>We reply personally within 24 hours.</p>
        </div>
      </div>

      {/* ── Quote ── */}
      <div style={{ background: '#071428', padding: isMobile ? '56px 24px' : '80px 80px' }}>
        <div style={{ maxWidth: '640px', margin: '0 auto', textAlign: 'center' as const }}>
          <div style={{ width: '32px', height: '0.5px', background: '#2B5EA7', margin: '0 auto 32px' }} />
          <p style={{ fontSize: isMobile ? '20px' : '26px', fontWeight: '700', color: '#ffffff', letterSpacing: '-0.5px', lineHeight: '1.55', fontStyle: 'italic', margin: '0 0 20px' }}>
            &ldquo;You are not buying a course. You are buying your freedom. The difference is in how seriously you treat what you are given.&rdquo;
          </p>
          <div style={{ fontFamily: 'var(--font-inter)', fontSize: '10px', letterSpacing: '0.14em', textTransform: 'uppercase' as const, color: 'rgba(255,255,255,0.25)' }}>— Mauro &amp; Oliwier, Flow Capitals</div>
        </div>
      </div>

      <Footer />
    </div>
  )
}