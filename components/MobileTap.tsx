'use client'
import { useState, type ReactNode } from 'react'

// Mobile-only helpers for the public pages: less text up front, tap to read more.
// On desktop both components render the normal content unchanged.

export type TapItem = { key: string; kicker?: string; title: string; sub?: string; body: ReactNode }

// A list of rows. Each row shows a title (and optional one-liner); tap it to open the details.
export function TapList({ items, dark = false, defaultOpen = null }: { items: TapItem[]; dark?: boolean; defaultOpen?: number | null }) {
  const [open, setOpen] = useState<number | null>(defaultOpen)
  const line = dark ? 'rgba(255,255,255,0.1)' : 'rgba(26,26,26,0.1)'
  return (
    <div style={{ borderTop: `0.5px solid ${line}` }}>
      {items.map((item, i) => {
        const on = open === i
        return (
          <div key={item.key} style={{ borderBottom: `0.5px solid ${line}` }}>
            <button onClick={() => setOpen(on ? null : i)} aria-expanded={on}
              style={{ width: '100%', background: 'none', border: 'none', padding: '18px 0', textAlign: 'left' as const, cursor: 'pointer', display: 'flex', alignItems: 'flex-start', gap: '14px' }}>
              {item.kicker && (
                <span style={{ fontFamily: 'var(--font-inter)', fontSize: '11px', fontWeight: 700, color: dark ? '#7aaee8' : '#2B5EA7', letterSpacing: '0.08em', minWidth: '24px', paddingTop: '4px', flexShrink: 0 }}>{item.kicker}</span>
              )}
              <span style={{ flex: 1, minWidth: 0 }}>
                <span style={{ display: 'block', fontFamily: 'var(--font-playfair)', fontSize: '17px', fontWeight: 700, color: dark ? '#ffffff' : '#1a1a1a', lineHeight: 1.3 }}>{item.title}</span>
                {item.sub && <span style={{ display: 'block', fontFamily: 'var(--font-playfair)', fontStyle: 'italic', fontSize: '13px', color: dark ? 'rgba(255,255,255,0.5)' : '#8a8070', marginTop: '3px', lineHeight: 1.45 }}>{item.sub}</span>}
              </span>
              <span style={{ fontFamily: 'var(--font-inter)', fontSize: '20px', lineHeight: 1, color: dark ? '#7aaee8' : '#2B5EA7', transform: on ? 'rotate(45deg)' : 'none', transition: 'transform 0.25s', flexShrink: 0, paddingTop: '2px' }}>+</span>
            </button>
            {on && (
              <div style={{ padding: item.kicker ? '0 0 20px 38px' : '0 0 20px', fontFamily: 'var(--font-inter)', fontSize: '14px', lineHeight: 1.7, color: dark ? 'rgba(255,255,255,0.65)' : '#6a6060' }}>
                {item.body}
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}

// Long text: on mobile only the start is shown, with a "Read more" button. Desktop shows everything.
export function ReadMore({ isMobile, children, height = 150, fade = '#F5F2EC', dark = false }: { isMobile: boolean; children: ReactNode; height?: number; fade?: string; dark?: boolean }) {
  const [open, setOpen] = useState(false)
  if (!isMobile) return <>{children}</>
  return (
    <div>
      <div style={{ position: 'relative', maxHeight: open ? 'none' : `${height}px`, overflow: 'hidden' }}>
        {children}
        {!open && <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: '64px', background: `linear-gradient(to bottom, ${fade}00, ${fade})`, pointerEvents: 'none' }} />}
      </div>
      <button onClick={() => setOpen(!open)}
        style={{ background: 'none', border: 'none', padding: '10px 0 0', cursor: 'pointer', fontFamily: 'var(--font-inter)', fontSize: '11px', fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase' as const, color: dark ? '#7aaee8' : '#2B5EA7' }}>
        {open ? 'Show less ↑' : 'Read more ↓'}
      </button>
    </div>
  )
}
