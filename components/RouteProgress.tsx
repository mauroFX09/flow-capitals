'use client'
import { useEffect, useRef, useState } from 'react'
import { usePathname } from 'next/navigation'

// Thin progress bar at the very top of the screen while moving between dashboard pages.
// Starts when an internal link is clicked, finishes when the new page is shown.
export default function RouteProgress({ dark }: { dark: boolean }) {
  const pathname = usePathname()
  const [width, setWidth] = useState(0)
  const [visible, setVisible] = useState(false)
  const timers = useRef<ReturnType<typeof setTimeout>[]>([])
  const trickle = useRef<ReturnType<typeof setInterval> | null>(null)
  const active = useRef(false)

  function clearAll() {
    timers.current.forEach(clearTimeout)
    timers.current = []
    if (trickle.current) { clearInterval(trickle.current); trickle.current = null }
  }

  function start() {
    if (active.current) return
    active.current = true
    clearAll()
    setVisible(true)
    setWidth(8)
    timers.current.push(setTimeout(() => setWidth(35), 30))
    trickle.current = setInterval(() => setWidth(w => (w < 85 ? w + (90 - w) * 0.08 : w)), 200)
  }

  function done() {
    if (!active.current) return
    active.current = false
    clearAll()
    setWidth(100)
    timers.current.push(setTimeout(() => setVisible(false), 250))
    timers.current.push(setTimeout(() => setWidth(0), 500))
  }

  // Start on click of any internal link that goes to another page.
  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
      const a = (e.target as HTMLElement)?.closest?.('a')
      if (!a || a.target === '_blank' || a.hasAttribute('download')) return
      const href = a.getAttribute('href')
      if (!href || href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:')) return
      let url: URL
      try { url = new URL(href, window.location.href) } catch { return }
      if (url.origin !== window.location.origin) return
      if (url.pathname === window.location.pathname) return
      start()
    }
    function onStart() { start() }
    document.addEventListener('click', onClick, true)
    window.addEventListener('fc-nav-start', onStart)
    return () => {
      document.removeEventListener('click', onClick, true)
      window.removeEventListener('fc-nav-start', onStart)
      clearAll()
    }
  }, [])

  // Finish when the new page is on screen.
  useEffect(() => { done() }, [pathname])

  const color = dark ? '#7aaee8' : '#2B5EA7'
  return (
    <div aria-hidden style={{ position: 'fixed', top: 0, left: 0, right: 0, height: 2, zIndex: 2000, pointerEvents: 'none', opacity: visible ? 1 : 0, transition: 'opacity 0.25s ease' }}>
      <div style={{ height: '100%', width: `${width}%`, background: color, boxShadow: `0 0 8px ${color}`, borderRadius: '0 2px 2px 0', transition: width === 0 ? 'none' : 'width 0.2s ease' }} />
    </div>
  )
}
