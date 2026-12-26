'use client'
import { useState, type ReactNode } from 'react'
import u from './site.module.css'

// Helpers for the public pages: less text up front on phones, tap to read more.

export type TapItem = { key: string; kicker?: string; title: string; sub?: string; body: ReactNode }

// A list of rows. Each row shows a title (and optional one-liner); tap it to open the details.
export function TapList({ items, defaultOpen = null }: { items: TapItem[]; defaultOpen?: number | null }) {
  const [open, setOpen] = useState<number | null>(defaultOpen)
  return (
    <div>
      {items.map((item, i) => {
        const on = open === i
        return (
          <div key={item.key} className={u.tapRow}>
            <button onClick={() => setOpen(on ? null : i)} aria-expanded={on} className={u.tapBtn}>
              {item.kicker && <span className={u.tapKicker}>{item.kicker}</span>}
              <span className={u.tapText}>
                <span className={u.tapTitle}>{item.title}</span>
                {item.sub && <span className={u.tapSub}>{item.sub}</span>}
              </span>
              <span aria-hidden="true" className={`${u.tapPlus} ${on ? u.tapOpen : ''}`}>+</span>
            </button>
            {on && <div className={u.tapBody} style={{ paddingLeft: item.kicker ? '40px' : 0 }}>{item.body}</div>}
          </div>
        )
      })}
    </div>
  )
}

// Long text: phones show only the start, with a "Read more" button. Larger screens show everything.
export function ReadMore({ children, height = 150 }: { children: ReactNode; height?: number }) {
  const [open, setOpen] = useState(false)
  return (
    <div>
      <div className={open ? undefined : u.clamped} style={open ? undefined : { ['--clamp' as string]: `${height}px` }}>{children}</div>
      <button onClick={() => setOpen(!open)} aria-expanded={open} className={u.moreBtn}>{open ? 'Show less' : 'Read more'}</button>
    </div>
  )
}
