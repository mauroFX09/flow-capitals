'use client'
import { useEffect, useState, type MouseEvent } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import Nav from '@/components/Nav'
import Footer from '@/components/Footer'
import { TapList, ReadMore } from '@/components/MobileTap'
import { FOUNDERS } from '@/lib/founders'
import u from '@/components/site.module.css'
import s from './home.module.css'

// Real time zones, so summer/winter time is always right
const CLOCKS = [
  { city: 'LONDON', zone: 'Europe/London' },
  { city: 'NEW YORK', zone: 'America/New_York' },
  { city: 'TOKYO', zone: 'Asia/Tokyo' },
  { city: 'DUBAI', zone: 'Asia/Dubai' },
  { city: 'CHICAGO', zone: 'America/Chicago' },
  { city: 'HONG KONG', zone: 'Asia/Hong_Kong' },
  { city: 'SYDNEY', zone: 'Australia/Sydney' },
  { city: 'FRANKFURT', zone: 'Europe/Berlin' },
]

const STAGES = [
  { num: 'I', title: 'The Mindset', desc: 'Understanding why most traders fail before they start. Psychology, self-awareness, and building the right relationship with loss.' },
  { num: 'II', title: 'The Framework', desc: 'A structured system for reading the market. Entry rules, exit rules, and the exact conditions that must be met before you act.' },
  { num: 'III', title: 'Risk & Capital', desc: 'Position sizing, risk per trade, and protecting your account. The rules that keep you in the game long enough to win.' },
  { num: 'IV', title: 'Live Markets', desc: 'Your first live trades under mentorship. Execution, real-time feedback, and learning to manage emotions when money is on the line.' },
  { num: 'V', title: 'Consistency', desc: 'Building a repeatable routine. Trade logging, weekly reviews, and proving your edge over a meaningful sample of trades.' },
  { num: 'VI', title: 'Scaling Up', desc: 'Growing your position sizes and pursuing funded accounts. You scale when your track record earns the right — not before.' },
  { num: 'VII', title: 'Independence', desc: 'You no longer need to ask. You have the system, the data, and the discipline to trade on your own terms, at your own level.' },
]

function getTime(zone: string) {
  return new Intl.DateTimeFormat('en-GB', { timeZone: zone, hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' }).format(new Date())
}

function JournalMockup({ isMobile }: { isMobile: boolean }) {
  const [activeTab, setActiveTab] = useState<'overview' | 'tradelog' | 'analytics'>('overview')

  return (
    <div style={{ borderRadius: '16px', overflow: 'hidden', boxShadow: '0 24px 64px rgba(13,30,54,0.16)', border: '1px solid rgba(13,30,54,0.1)' }}>
      {/* Browser bar */}
      <div style={{ background: '#111827', padding: '10px 16px', display: 'flex', alignItems: 'center', gap: '6px' }}>
        <div style={{ width: '9px', height: '9px', borderRadius: '50%', background: 'rgba(255,255,255,0.12)' }} />
        <div style={{ width: '9px', height: '9px', borderRadius: '50%', background: 'rgba(255,255,255,0.12)' }} />
        <div style={{ width: '9px', height: '9px', borderRadius: '50%', background: 'rgba(255,255,255,0.12)' }} />
        <div style={{ flex: 1, background: 'rgba(255,255,255,0.05)', borderRadius: '4px', padding: '4px 12px', marginLeft: '8px' }}>
          <span style={{ fontFamily: 'var(--font-inter)', fontSize: '9px', color: 'rgba(255,255,255,0.25)' }}>flowcapitals.be/dashboard/journal</span>
        </div>
      </div>

      <div style={{ display: 'flex', background: '#F5F2EC' }}>
        {/* Sidebar */}
        {!isMobile && (
          <div style={{ width: '170px', background: '#ffffff', borderRight: '1px solid rgba(0,0,0,0.06)', flexShrink: 0, padding: '16px 0' }}>
            <div style={{ padding: '0 16px 16px', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <div style={{ width: '20px', height: '20px', border: '1.5px solid #2B5EA7', borderRadius: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <div style={{ width: '7px', height: '7px', background: '#2B5EA7', borderRadius: '1px' }} />
              </div>
              <span style={{ fontFamily: 'var(--font-inter)', fontSize: '10px', fontWeight: '800', letterSpacing: '0.05em' }}>
                <span style={{ color: '#2B5EA7' }}>FLOW</span> <span style={{ color: '#1a1a1a' }}>CAPITALS</span>
              </span>
            </div>
            {[['Home', false], ['Journal', true], ['Courses', false], ['Wall', false]].map(([label, active]) => (
              <div key={String(label)} style={{ padding: '7px 16px', background: active ? 'rgba(43,94,167,0.08)' : 'transparent', borderLeft: active ? '2.5px solid #2B5EA7' : '2.5px solid transparent' }}>
                <span style={{ fontFamily: 'var(--font-inter)', fontSize: '11px', color: active ? '#2B5EA7' : '#8a8070', fontWeight: active ? '600' : '400' }}>{String(label)}</span>
              </div>
            ))}
          </div>
        )}

        {/* Main */}
        <div style={{ flex: 1, padding: isMobile ? '16px' : '20px 24px', minWidth: 0 }}>
          {/* Header */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
            <h3 style={{ fontFamily: 'var(--font-playfair)', fontSize: isMobile ? '18px' : '24px', fontWeight: '700', color: '#1a1a1a', margin: 0 }}>Overview.</h3>
            {/* Tab switcher */}
            <div style={{ display: 'flex', background: 'rgba(0,0,0,0.06)', borderRadius: '8px', padding: '3px', gap: '2px' }}>
              {([['overview', 'Overview'], ['tradelog', 'Trade Log'], ['analytics', 'Analytics']] as const).map(([tab, label]) => (
                <button key={tab} onClick={() => setActiveTab(tab)} style={{ padding: '5px 10px', background: activeTab === tab ? '#ffffff' : 'transparent', border: 'none', borderRadius: '6px', fontFamily: 'var(--font-inter)', fontSize: '9px', fontWeight: activeTab === tab ? '700' : '400', color: activeTab === tab ? '#1a1a1a' : '#8a8070', cursor: 'pointer', boxShadow: activeTab === tab ? '0 1px 4px rgba(0,0,0,0.1)' : 'none', transition: 'all 0.15s ease', whiteSpace: 'nowrap' as const }}>
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* OVERVIEW TAB */}
          {activeTab === 'overview' && (
            <>
              <div style={{ display: 'grid', gridTemplateColumns: isMobile ? 'repeat(2,1fr)' : 'repeat(4,1fr)', gap: '8px', marginBottom: '10px' }}>
                <div style={{ background: '#ffffff', borderRadius: '10px', padding: '12px 14px', boxShadow: '0 1px 4px rgba(0,0,0,0.05)' }}>
                  <div style={{ fontFamily: 'var(--font-inter)', fontSize: '7px', color: '#8a8070', letterSpacing: '0.1em', textTransform: 'uppercase' as const, marginBottom: '6px' }}>Total Net P&L</div>
                  <div className="fc-num" style={{ fontFamily: 'var(--font-inter)', fontSize: isMobile ? '14px' : '17px', fontWeight: '700', color: '#22c55e', marginBottom: '2px' }}>+$2,856</div>
                  <div style={{ fontFamily: 'var(--font-inter)', fontSize: '8px', color: '#8a8070' }}>4 trades</div>
                </div>
                <div style={{ background: '#ffffff', borderRadius: '10px', padding: '12px 14px', boxShadow: '0 1px 4px rgba(0,0,0,0.05)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <svg width="34" height="34" viewBox="0 0 34 34"><circle cx="17" cy="17" r="13" fill="none" stroke="#f0f0f0" strokeWidth="4"/><circle cx="17" cy="17" r="13" fill="none" stroke="#22c55e" strokeWidth="4" strokeDasharray="41 41" strokeLinecap="round" transform="rotate(-90 17 17)"/><circle cx="17" cy="17" r="13" fill="none" stroke="#ef4444" strokeWidth="4" strokeDasharray="41 41" strokeDashoffset="-41" strokeLinecap="round" transform="rotate(-90 17 17)"/><text x="17" y="21" textAnchor="middle" fontSize="8" fontWeight="700" fill="#1a1a1a" fontFamily="serif">4</text></svg>
                  <div><div style={{ fontFamily: 'var(--font-inter)', fontSize: '7px', color: '#8a8070', marginBottom: '4px', letterSpacing: '0.1em' }}>TRADES</div><div style={{ display: 'flex', flexDirection: 'column' as const, gap: '2px' }}><div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><div style={{ width: '5px', height: '5px', borderRadius: '50%', background: '#22c55e' }}/><span style={{ fontFamily: 'var(--font-inter)', fontSize: '8px', color: '#3a3a3a' }}>2W</span></div><div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><div style={{ width: '5px', height: '5px', borderRadius: '50%', background: '#ef4444' }}/><span style={{ fontFamily: 'var(--font-inter)', fontSize: '8px', color: '#3a3a3a' }}>2L</span></div></div></div>
                </div>
                <div style={{ background: '#ffffff', borderRadius: '10px', padding: '12px 14px', boxShadow: '0 1px 4px rgba(0,0,0,0.05)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <svg width="34" height="34" viewBox="0 0 34 34"><circle cx="17" cy="17" r="13" fill="none" stroke="#f0f0f0" strokeWidth="4"/><circle cx="17" cy="17" r="13" fill="none" stroke="#22c55e" strokeWidth="4" strokeDasharray="41 41" strokeLinecap="round" transform="rotate(-90 17 17)"/><circle cx="17" cy="17" r="13" fill="none" stroke="#ef4444" strokeWidth="4" strokeDasharray="41 41" strokeDashoffset="-41" strokeLinecap="round" transform="rotate(-90 17 17)"/><text x="17" y="21" textAnchor="middle" fontSize="7" fontWeight="700" fill="#1a1a1a" fontFamily="sans-serif">50%</text></svg>
                  <div><div style={{ fontFamily: 'var(--font-inter)', fontSize: '7px', color: '#8a8070', marginBottom: '4px', letterSpacing: '0.1em' }}>WIN RATE</div><div style={{ display: 'flex', flexDirection: 'column' as const, gap: '2px' }}><div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><div style={{ width: '5px', height: '5px', borderRadius: '50%', background: '#22c55e' }}/><span style={{ fontFamily: 'var(--font-inter)', fontSize: '8px', color: '#3a3a3a' }}>Win</span></div><div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><div style={{ width: '5px', height: '5px', borderRadius: '50%', background: '#ef4444' }}/><span style={{ fontFamily: 'var(--font-inter)', fontSize: '8px', color: '#3a3a3a' }}>Loss</span></div></div></div>
                </div>
                <div style={{ background: '#ffffff', borderRadius: '10px', padding: '12px 14px', boxShadow: '0 1px 4px rgba(0,0,0,0.05)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <svg width="34" height="34" viewBox="0 0 34 34"><circle cx="17" cy="17" r="13" fill="none" stroke="#f0f0f0" strokeWidth="4"/><circle cx="17" cy="17" r="13" fill="none" stroke="#22c55e" strokeWidth="4" strokeDasharray="65 17" strokeLinecap="round" transform="rotate(-90 17 17)"/><text x="17" y="21" textAnchor="middle" fontSize="7" fontWeight="700" fill="#2B5EA7" fontFamily="sans-serif">3.13</text></svg>
                  <div><div style={{ fontFamily: 'var(--font-inter)', fontSize: '7px', color: '#8a8070', marginBottom: '4px', letterSpacing: '0.1em' }}>AVG WIN/LOSS</div><div style={{ fontFamily: 'var(--font-inter)', fontSize: '9px', color: '#22c55e', fontWeight: '700' }}>+$2100</div><div style={{ fontFamily: 'var(--font-inter)', fontSize: '9px', color: '#ef4444' }}>-$672</div></div>
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '3fr 2fr', gap: '8px' }}>
                <div style={{ background: '#ffffff', borderRadius: '10px', padding: '14px 16px', boxShadow: '0 1px 4px rgba(0,0,0,0.05)' }}>
                  <div style={{ fontFamily: 'var(--font-inter)', fontSize: '7px', color: '#8a8070', letterSpacing: '0.1em', textTransform: 'uppercase' as const, marginBottom: '2px' }}>Cumulative P&L</div>
                  <div className="fc-num" style={{ fontFamily: 'var(--font-inter)', fontSize: '15px', fontWeight: '700', color: '#22c55e', marginBottom: '8px' }}>+$2,856</div>
                  <svg width="100%" height="64" viewBox="0 0 280 64" preserveAspectRatio="none"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#22c55e" stopOpacity="0.18"/><stop offset="100%" stopColor="#22c55e" stopOpacity="0"/></linearGradient></defs><path d="M0,58 C30,58 40,18 70,14 C100,10 115,28 145,22 C175,16 190,6 220,4 C250,2 265,8 280,6" fill="none" stroke="#22c55e" strokeWidth="1.8"/><path d="M0,58 C30,58 40,18 70,14 C100,10 115,28 145,22 C175,16 190,6 220,4 C250,2 265,8 280,6 L280,64 L0,64 Z" fill="url(#g)"/><text x="0" y="63" fontSize="7" fill="#8a8070" fontFamily="sans-serif">11 Jun</text><text x="115" y="63" fontSize="7" fill="#8a8070" fontFamily="sans-serif">17 Jun</text><text x="240" y="63" fontSize="7" fill="#8a8070" fontFamily="sans-serif">25 Jun</text></svg>
                </div>
                <div style={{ background: '#ffffff', borderRadius: '10px', padding: '14px 16px', boxShadow: '0 1px 4px rgba(0,0,0,0.05)' }}>
                  <div style={{ fontFamily: 'var(--font-inter)', fontSize: '7px', color: '#8a8070', letterSpacing: '0.1em', textTransform: 'uppercase' as const, marginBottom: '10px' }}>Recent Trades</div>
                  {[{ ab: 'NA', pair: 'NAS100', result: 'LOSS', pnl: '-$344', win: false }, { ab: 'EU', pair: 'EUR/USD', result: 'WIN', pnl: '+$1200', win: true }, { ab: 'US', pair: 'USD/JPY', result: 'LOSS', pnl: '-$1000', win: false }, { ab: 'GB', pair: 'GBP/USD', result: 'WIN', pnl: '+$3000', win: true }].map(t => (
                    <div key={t.pair} style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px' }}>
                      <div style={{ width: '24px', height: '24px', borderRadius: '6px', background: 'rgba(43,94,167,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}><span style={{ fontFamily: 'var(--font-inter)', fontSize: '7px', fontWeight: '700', color: '#2B5EA7' }}>{t.ab}</span></div>
                      <div style={{ flex: 1, minWidth: 0 }}><div style={{ fontFamily: 'var(--font-inter)', fontSize: '10px', fontWeight: '700', color: '#1a1a1a' }}>{t.pair}</div></div>
                      <div style={{ fontFamily: 'var(--font-inter)', fontSize: '8px', fontWeight: '700', color: t.win ? '#22c55e' : '#ef4444', background: t.win ? 'rgba(34,197,94,0.1)' : 'rgba(239,68,68,0.1)', padding: '2px 6px', borderRadius: '3px' }}>{t.result}</div>
                      <div style={{ fontFamily: 'var(--font-inter)', fontSize: '10px', fontWeight: '700', color: t.win ? '#22c55e' : '#ef4444', minWidth: '44px', textAlign: 'right' as const }}>{t.pnl}</div>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

          {/* TRADE LOG TAB */}
          {activeTab === 'tradelog' && (
            <div style={{ background: '#ffffff', borderRadius: '10px', overflow: 'hidden', boxShadow: '0 1px 4px rgba(0,0,0,0.05)' }}>
              <div style={{ padding: '10px 14px', borderBottom: '0.5px solid rgba(0,0,0,0.06)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontFamily: 'var(--font-inter)', fontSize: '8px', color: '#8a8070', letterSpacing: '0.1em', textTransform: 'uppercase' as const }}>All Trades</span>
                <span style={{ fontFamily: 'var(--font-inter)', fontSize: '8px', color: '#8a8070' }}>4 total</span>
              </div>
              <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', minWidth: '460px', borderCollapse: 'collapse' as const }}>
                <thead>
                  <tr style={{ borderBottom: '0.5px solid rgba(0,0,0,0.06)' }}>
                    {['Date', 'Pair', 'Direction', 'Session', 'Result', 'P&L', 'R:R'].map(h => (
                      <th key={h} style={{ padding: '8px 12px', textAlign: 'left' as const, fontFamily: 'var(--font-inter)', fontSize: '7px', color: '#8a8070', fontWeight: '400', letterSpacing: '0.08em', textTransform: 'uppercase' as const }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {[
                    { date: '25 Jun', pair: 'NAS100', dir: 'Short', session: 'NY KZ', result: 'LOSS', pnl: '-$344', rr: '—', win: false },
                    { date: '19 Jun', pair: 'GBP/USD', dir: 'Short', session: 'London KZ', result: 'WIN', pnl: '+$390', rr: '1:2.6', win: true },
                    { date: '16 Jun', pair: 'EUR/USD', dir: 'Long', session: 'NY KZ', result: 'WIN', pnl: '+$210', rr: '1:1.4', win: true },
                    { date: '11 Jun', pair: 'USD/CAD', dir: 'Short', session: 'London KZ', result: 'BE', pnl: '$0', rr: '—', win: false },
                  ].map(t => (
                    <tr key={t.date + t.pair} style={{ borderBottom: '0.5px solid rgba(0,0,0,0.04)' }}>
                      <td style={{ padding: '9px 12px', fontFamily: 'var(--font-inter)', fontSize: '9px', color: '#8a8070' }}>{t.date}</td>
                      <td style={{ padding: '9px 12px', fontFamily: 'var(--font-inter)', fontSize: '10px', fontWeight: '700', color: '#1a1a1a' }}>{t.pair}</td>
                      <td style={{ padding: '9px 12px' }}><span style={{ fontFamily: 'var(--font-inter)', fontSize: '8px', fontWeight: '700', color: t.dir === 'Long' ? '#22c55e' : '#ef4444', background: t.dir === 'Long' ? 'rgba(34,197,94,0.1)' : 'rgba(239,68,68,0.1)', padding: '2px 6px', borderRadius: '3px' }}>{t.dir === 'Long' ? '↑ Long' : '↓ Short'}</span></td>
                      <td style={{ padding: '9px 12px', fontFamily: 'var(--font-inter)', fontSize: '9px', color: '#8a8070' }}>{t.session}</td>
                      <td style={{ padding: '9px 12px' }}><span style={{ fontFamily: 'var(--font-inter)', fontSize: '8px', fontWeight: '700', color: t.win ? '#22c55e' : t.result === 'BE' ? '#94a3b8' : '#ef4444', background: t.win ? 'rgba(34,197,94,0.1)' : t.result === 'BE' ? 'rgba(148,163,184,0.1)' : 'rgba(239,68,68,0.1)', padding: '2px 6px', borderRadius: '3px' }}>{t.result}</span></td>
                      <td style={{ padding: '9px 12px', fontFamily: 'var(--font-inter)', fontSize: '10px', fontWeight: '700', color: t.win ? '#22c55e' : t.result === 'BE' ? '#94a3b8' : '#ef4444' }}>{t.pnl}</td>
                      <td style={{ padding: '9px 12px', fontFamily: 'var(--font-inter)', fontSize: '9px', color: '#8a8070' }}>{t.rr}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              </div>
            </div>
          )}

          {/* ANALYTICS TAB */}
          {activeTab === 'analytics' && (
            <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', gap: '8px' }}>
              <div style={{ background: '#ffffff', borderRadius: '10px', padding: '16px', boxShadow: '0 1px 4px rgba(0,0,0,0.05)' }}>
                <div style={{ fontFamily: 'var(--font-inter)', fontSize: '7px', color: '#8a8070', letterSpacing: '0.1em', textTransform: 'uppercase' as const, marginBottom: '12px' }}>P&L by Session</div>
                {[['London KZ', 390, true], ['New York KZ', -344, false], ['Asia KZ', 480, true], ['Other', 150, true]].map(([label, val, pos]) => (
                  <div key={String(label)} style={{ marginBottom: '10px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                      <span style={{ fontFamily: 'var(--font-inter)', fontSize: '9px', color: '#3a3a3a' }}>{String(label)}</span>
                      <span style={{ fontFamily: 'var(--font-inter)', fontSize: '9px', fontWeight: '700', color: pos ? '#22c55e' : '#ef4444' }}>{pos ? '+' : '-'}${Math.abs(Number(val))}</span>
                    </div>
                    <div style={{ height: '4px', background: 'rgba(0,0,0,0.06)', borderRadius: '2px', overflow: 'hidden' }}>
                      <div style={{ height: '100%', width: `${Math.abs(Number(val)) / 5}%`, background: pos ? '#22c55e' : '#ef4444', borderRadius: '2px', maxWidth: '100%' }} />
                    </div>
                  </div>
                ))}
              </div>
              <div style={{ background: '#ffffff', borderRadius: '10px', padding: '16px', boxShadow: '0 1px 4px rgba(0,0,0,0.05)' }}>
                <div style={{ fontFamily: 'var(--font-inter)', fontSize: '7px', color: '#8a8070', letterSpacing: '0.1em', textTransform: 'uppercase' as const, marginBottom: '12px' }}>Key Metrics</div>
                {[['Best trade', '+$480'], ['Worst trade', '-$344'], ['Avg R:R', '1:2.1'], ['Plan followed', '75%'], ['Most traded', 'EUR/USD'], ['Best session', 'London KZ']].map(([label, val]) => (
                  <div key={String(label)} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '0.5px solid rgba(0,0,0,0.05)' }}>
                    <span style={{ fontFamily: 'var(--font-inter)', fontSize: '9px', color: '#8a8070' }}>{String(label)}</span>
                    <span style={{ fontFamily: 'var(--font-inter)', fontSize: '9px', fontWeight: '700', color: '#1a1a1a' }}>{String(val)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

// Brand visual: a calm equity curve on navy
function BrandVisual({ id }: { id: string }) {
  return (
    <svg viewBox="0 0 600 400" preserveAspectRatio="xMidYMid slice" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} aria-hidden="true">
      <defs>
        <linearGradient id={`${id}-fill`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#2B5EA7" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#2B5EA7" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={`${id}-line`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#2B5EA7" />
          <stop offset="100%" stopColor="#7aaee8" />
        </linearGradient>
      </defs>
      <rect width="600" height="400" fill="#0d1929" />
      {[80, 160, 240, 320].map(y => <line key={y} x1="0" x2="600" y1={y} y2={y} stroke="rgba(122,174,232,0.08)" strokeWidth="1" />)}
      {[100, 200, 300, 400, 500].map(x => <line key={x} y1="0" y2="400" x1={x} x2={x} stroke="rgba(122,174,232,0.05)" strokeWidth="1" />)}
      <path d="M0,330 C40,325 60,300 95,305 C130,310 150,270 190,262 C230,254 245,280 280,250 C315,220 335,232 370,200 C405,168 420,186 455,150 C490,114 510,128 545,96 C570,74 585,80 600,70 L600,400 L0,400 Z" fill={`url(#${id}-fill)`} />
      <path d="M0,330 C40,325 60,300 95,305 C130,310 150,270 190,262 C230,254 245,280 280,250 C315,220 335,232 370,200 C405,168 420,186 455,150 C490,114 510,128 545,96 C570,74 585,80 600,70" fill="none" stroke={`url(#${id}-line)`} strokeWidth="3" strokeLinecap="round" />
      <circle cx="545" cy="96" r="5" fill="#7aaee8" />
      <circle cx="545" cy="96" r="12" fill="none" stroke="rgba(122,174,232,0.35)" strokeWidth="1.5" />
    </svg>
  )
}

// What's inside a membership (home page)
const INSIDE = [
  { num: '01', label: 'LIVE', items: [['Weekly', 'live trading sessions'], ['Analysis', 'with your mentors'], ['Market prep', 'call before the trading week']] },
  { num: '02', label: 'MENTORSHIP', items: [['Discipline', 'and mindset coaching'], ['Feedback', 'on every trade you log'], ['Decisions', 'made under real pressure']] },
  { num: '03', label: 'COMMUNITY', items: [['Active', 'traders community'], ['Focus', 'on personal growth'], ['Network', 'that pushes you forward']] },
]

const FEATURES = [
  { icon: 'M4 20h16M4 16.5V20M14.5 5.5l4 4L9 19H5v-4z', title: 'Log every trade', desc: 'Record your entry, exit, emotion and session — so nothing gets forgotten.' },
  { icon: 'M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13zM15.5 15.5L20 20', title: 'Analyse your behaviour', desc: 'Spot patterns. Understand when you win, when you lose, and why.' },
]

function scrollToFounders(e: MouseEvent<HTMLAnchorElement>) {
  const target = document.getElementById('founders')
  if (!target) return
  e.preventDefault()
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  target.scrollIntoView({ behavior: calm ? 'auto' : 'smooth' })
}

export default function Home() {
  const [times, setTimes] = useState(CLOCKS.map(() => ''))
  const [isMobile, setIsMobile] = useState(false)
  const [activeStage, setActiveStage] = useState(0)

  useEffect(() => {
    const tick = () => setTimes(CLOCKS.map(c => getTime(c.zone)))
    tick()
    const interval = setInterval(tick, 1000)
    return () => clearInterval(interval)
  }, [])

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768)
    check()
    window.addEventListener('resize', check)
    return () => window.removeEventListener('resize', check)
  }, [])

  return (
    <div className={u.page}>
      <Nav />

      {/* ── HERO ── */}
      <section className={s.hero}>
        <video className={s.water} autoPlay muted loop playsInline poster="/water-poster.jpg">
          <source media="(max-width: 767px)" src="/water-720.mp4" type="video/mp4" />
          <source src="/water-1080.mp4" type="video/mp4" />
        </video>
        <div className={s.shade} />
        <div className={s.clocks}>
          {CLOCKS.map((c, i) => (
            <div key={c.city}>
              <div className={s.clockCity}>{c.city}</div>
              <div className={`fc-num ${s.clockTime}`}>{times[i]}</div>
            </div>
          ))}
        </div>
        <div className={s.heroMain}>
          <div className={s.heroEyebrow}>Prestigious Trading Club · Est. 2024</div>
          <h1 className={s.title}>FLOW</h1>
          <p className={s.titleSub}>Capitals.</p>
          <p className={s.quote}>
            &ldquo;Two mentors. Two edges. <span>One standard: consistency.&rdquo;</span>
          </p>
          <div className={s.quoteBy}>— Mauro &amp; Oliwier</div>
          <div className={`${u.btnRow} ${s.heroButtons}`}>
            <Link href="/method" className={`${u.btn} ${u.primary}`}>See the Roadmap →</Link>
            <a href="#founders" onClick={scrollToFounders} className={`${u.btn} ${u.glass}`}>Meet the Mentors</a>
          </div>
        </div>
        <div className={s.stats}>
          {[['$150K+', 'Certified Payouts'], ['2', 'Mentors · 2 Approaches'], ['3+', 'Years in Market']].map(([val, lbl]) => (
            <div key={lbl}>
              <div className={`fc-num ${s.statValue}`}>{val}</div>
              <div className={s.statLabel}>{lbl}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ── What Flow Capitals does ── */}
      <section className={u.section}>
        <div className={`${u.wrap} ${u.split}`}>
          <div className={s.panel}>
            <BrandVisual id="bv-what" />
            <div className={s.panelTitle}>Two approaches.<br /><span>One standard.</span></div>
            <div className={s.badge}>
              <div className={s.badgeLabel}>Co-founders · Mauro &amp; Oliwier</div>
              <div className={`fc-num ${s.badgeValue}`}>$150K+ certified payouts</div>
            </div>
          </div>
          <div>
            <h2 className={u.h2} style={{ marginBottom: '24px' }}>What <span className={u.accent}>Flow Capitals</span> does.</h2>
            <ReadMore height={150}>
              <p className={u.body}>
                Flow Capitals is founded by <strong>two traders who spent years failing, studying and refining</strong> until a repeatable system emerged. Oliwier was Mauro&rsquo;s first student; they became partners and created Flow Capitals together. Mauro teaches <strong>quant trading for prop firms</strong>, Oliwier teaches <strong>ICT</strong>. Both approaches are yours.
              </p>
              <p className={u.body}>
                You learn to trade <strong>beyond the chart</strong>.<br />Not just what you see — but how you deal with it.
              </p>
              <p className={u.body}>
                <strong>Behaviour, discipline</strong> and <strong>mental sharpness</strong> are not extras. They are the foundation.
              </p>
            </ReadMore>
            <p className={u.quote}>&ldquo;The blueprint we wish existed when we started. Now it is yours.&rdquo;</p>
            <div className={u.quoteBy}>— Mauro &amp; Oliwier, Co-founders</div>
          </div>
        </div>
      </section>

      {/* ── The founders ── */}
      <section id="founders" className={u.section}>
        <div className={u.wrap}>
          <h2 className={u.h2}>Meet the <span className={u.accent}>mentors.</span></h2>
          <div className={s.founders}>
            {FOUNDERS.map(f => (
              <article key={f.name}>
                <div className={u.photo}>
                  <Image src={f.art} alt={f.artAlt} fill sizes="(max-width: 767px) 100vw, 540px" />
                </div>
                <h3 className={s.founderName}>{f.name}</h3>
                <div className={s.founderRole}>{f.role}</div>
                <ReadMore height={150}>
                  {f.story.map(text => <p key={text} className={u.body}>{text}</p>)}
                </ReadMore>
              </article>
            ))}
          </div>
          <div className={`${u.card} ${u.cardLarge} ${s.together}`}>
            <h3 className={u.h2}>Student and mentor. <span className={`${u.accent} ${u.line}`}>Then partners.</span></h3>
            <div>
              <p className={u.body}>After Oliwier had learned to trade from Mauro, the two became partners and created Flow Capitals together.</p>
              <Link href="/discovery" className={u.textLink}>Read the full story →</Link>
            </div>
          </div>
        </div>
      </section>

      {/* ── What's inside ── */}
      <section className={u.section}>
        <div className={u.wrap}>
          <h2 className={u.h2}>What&rsquo;s inside a <span className={`${u.accent} ${u.line}`}>Flow Capitals membership</span></h2>
          <p className={u.lead}>Everything you need. Nothing you don&rsquo;t.</p>
          <div className={`${u.mobileOnly} ${s.roadmapRows}`}>
            <TapList items={INSIDE.map(col => ({
              key: col.num, kicker: col.num, title: col.label.charAt(0) + col.label.slice(1).toLowerCase(),
              sub: col.items.map(([bold]) => bold).join(' · '),
              body: <ul className={u.list} style={{ marginTop: 0 }}>{col.items.map(([bold, rest]) => <li key={bold}><strong>{bold}</strong> {rest}</li>)}</ul>,
            }))} />
          </div>
          <div className={u.desktopOnly}>
            <div className={u.grid3}>
              {INSIDE.map(col => (
                <div key={col.num} className={u.card}>
                  <div className={`fc-num ${u.kicker}`}>{col.num}</div>
                  <h3 className={u.h3}>{col.label.charAt(0) + col.label.slice(1).toLowerCase()}</h3>
                  <ul className={u.list}>{col.items.map(([bold, rest]) => <li key={bold}><strong>{bold}</strong> {rest}</li>)}</ul>
                </div>
              ))}
            </div>
          </div>
          <p className={u.quote} style={{ marginTop: '36px' }}>
            Learning to think and act like a <span className={u.accent}>professional trader.</span>
          </p>
        </div>
      </section>

      {/* ── Not for people who ── */}
      <section className={u.section}>
        <div className={`${u.wrap} ${u.split}`}>
          <div>
            <h2 className={u.h2}>This is not for people who</h2>
            <div className={`${u.h2} ${s.struck}`}>
              {['shortcuts,', 'excuses,', 'overnight wins'].map(w => <span key={w}>{w}</span>)}
            </div>
            <div className={u.h2}>seek. But for those who take <span className={u.accent}>full responsibility.</span></div>
            <div className={s.traits}>
              {[['Timing', 'Knowing when'], ['Risk', 'Deploying it wisely'], ['Patience', 'Waiting for the setup'], ['Discipline', 'Staying in control']].map(([title, sub]) => (
                <div key={title}>
                  <div className={s.traitTitle}>{title}</div>
                  <div className={s.traitSub}>{sub}</div>
                </div>
              ))}
            </div>
          </div>
          <div className={u.desktopOnly}>
            <div className={s.proof}>
              <div className={s.proofTop}>
                <BrandVisual id="bv-proof" />
                <div className={s.proofTag}>● FLOW CAPITALS</div>
              </div>
              <div className={s.proofStats}>
                {[['$150K+', 'Certified payouts'], ['2', 'Mentors'], ['3+', 'Years active']].map(([val, lbl]) => (
                  <div key={lbl}>
                    <div className={`fc-num ${s.proofValue}`}>{val}</div>
                    <div className={s.proofLabel}>{lbl}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Software to analyse data & build a track record ── */}
      <section className={u.section}>
        <div className={u.wrap}>
          <div className={u.split}>
            <div>
              <div className={u.eyebrow}>Flow Capitals Platform</div>
              <h2 className={u.h2}>We built our own software <span className={u.accent}>to analyse your data and build your track record.</span></h2>
              <p className={u.lead} style={{ marginBottom: '16px' }}>
                Log every trade. Review your behaviour. Track your P&L over time. Based on your own data — you see exactly what works, what doesn&rsquo;t, and where your edge actually lives.
              </p>
              <Link href="/membership" className={u.textLink}>See what&rsquo;s included →</Link>
            </div>
            <div className={s.features}>
              {FEATURES.map(f => (
                <div key={f.title} className={s.feature}>
                  <div className={s.featureIcon}>
                    <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="#2B5EA7" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={f.icon} /></svg>
                  </div>
                  <div>
                    <h3 className={u.h3} style={{ marginBottom: '4px', fontSize: '17px' }}>{f.title}</h3>
                    <p className={u.body}>{f.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className={s.mockup}><JournalMockup isMobile={isMobile} /></div>
        </div>
      </section>

      {/* ── The 7-stage blueprint ── */}
      <section className={u.section}>
        <div className={u.wrap}>
          <div className={u.eyebrow}>The Roadmap</div>
          <h2 className={u.h2}>A 7-stage blueprint. <span className={`${u.accent} ${u.line}`}>Built from real experience.</span></h2>
          <p className={u.lead}>
            Not theory. A proven path walked, tested, and refined in live markets.<br />Click any stage to see what&rsquo;s inside.
          </p>

          <div className={`${u.mobileOnly} ${s.roadmapRows}`}>
            <TapList defaultOpen={0} items={STAGES.map(st => ({ key: st.num, kicker: st.num, title: st.title, body: st.desc }))} />
          </div>
          <div className={u.desktopOnly}>
            <div className={s.stages}>
              {STAGES.map((stage, i) => (
                <button key={stage.num} onClick={() => setActiveStage(i)} aria-pressed={activeStage === i}
                  className={`${s.stage} ${activeStage === i ? s.stageOn : ''}`}>
                  <div className={s.stageDot}>{stage.num}</div>
                  <div className={s.stageName}>{stage.title}</div>
                </button>
              ))}
            </div>
            <div className={`${u.card} ${s.stageCard}`} aria-live="polite">
              <div className={u.kicker}>Stage {activeStage + 1} of 7</div>
              <h3 className={u.h3}>{STAGES[activeStage].title}</h3>
              <p className={u.body}>{STAGES[activeStage].desc}</p>
            </div>
          </div>

          <div className={`${u.btnRow} ${s.gapTop}`}>
            <Link href="/method" className={`${u.btn} ${u.primary}`}>Explore the full roadmap →</Link>
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className={`${u.section} ${u.flushTop}`}>
        <div className={`${u.wrap} ${u.cta}`}>
          <div>
            <h2 className={u.h2}>We have nothing to prove.</h2>
            <p className={u.lead}>
              The results speak. The community is active. The method is proven.<br />The only question is whether you&rsquo;re ready.
            </p>
          </div>
          <div className={u.btnRow}>
            <Link href="/method" className={`${u.btn} ${u.primary}`}>Our Method →</Link>
            <Link href="/membership" className={`${u.btn} ${u.glass}`}>View Membership</Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  )
}
