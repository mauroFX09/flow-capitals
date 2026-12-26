'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useRef, useState, type MouseEvent } from 'react'
import u from './site.module.css'

const LINKS = [
  { href: '/', label: 'Home' },
  { href: '/method', label: 'Our Method' },
  { href: '/discovery', label: 'Discovery' },
  { href: '/membership', label: 'Membership' },
  { href: '/contact', label: 'Contact' },
]

// Click effect: a small press with a soft blue ring that fades out
function pop(el: Element | null) {
  if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  el.animate([
    { transform: 'scale(0.92)', boxShadow: '0 0 0 0 rgba(43, 94, 167, 0.5)' },
    { transform: 'scale(1.04)', boxShadow: '0 0 0 6px rgba(43, 94, 167, 0.22)', offset: 0.5 },
    { transform: 'scale(1)', boxShadow: '0 0 0 11px rgba(43, 94, 167, 0)' },
  ], { duration: 420, easing: 'ease-out' })
}

// Pages open almost instantly and bring their own bar, so the new bar finishes the effect
let lastClick = { href: '', at: 0 }

function press(e: MouseEvent<HTMLAnchorElement>, href: string) {
  lastClick = { href, at: Date.now() }
  pop(e.currentTarget)
}

export default function Nav() {
  const pathname = usePathname()
  const [menuOpen, setMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const pill = useRef<HTMLElement>(null)

  useEffect(() => {
    if (lastClick.href === pathname && Date.now() - lastClick.at < 300) pop(pill.current?.querySelector('[aria-current]') ?? null)
    lastClick = { href: '', at: 0 }
  }, [pathname])


  // On the home page the bar is see-through while it sits on the water
  useEffect(() => {
    const check = () => setScrolled(window.scrollY > window.innerHeight - 90)
    check()
    window.addEventListener('scroll', check, { passive: true })
    return () => window.removeEventListener('scroll', check)
  }, [])

  const overWater = pathname === '/' && !scrolled
  const current = (href: string) => (pathname === href ? 'page' as const : undefined)

  return (
    <header onTouchStart={() => {}} className={`${u.nav} ${overWater ? u.overWater : ''} ${menuOpen ? u.menuOpen : ''}`}>
      <div className={u.navBar}>
        <Link href="/" className={u.logo}>
          <i className={u.logoMark} />
          <b>FLOW <span>CAPITALS</span></b>
        </Link>
        <nav ref={pill} className={u.pill} aria-label="Main">
          {LINKS.map(l => <Link key={l.href} href={l.href} aria-current={current(l.href)} onClick={e => press(e, l.href)}>{l.label}</Link>)}
        </nav>
        <Link href="/login" className={u.login} onClick={e => press(e, '/login')}>Login</Link>
        <button className={u.menuBtn} onClick={() => setMenuOpen(!menuOpen)} aria-expanded={menuOpen} aria-label={menuOpen ? 'Close menu' : 'Open menu'}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            <path d={menuOpen ? 'M6 6l12 12M18 6L6 18' : 'M4 8h16M4 16h16'} />
          </svg>
        </button>
      </div>
      <nav className={u.menu} aria-label="Mobile">
        {LINKS.map(l => <Link key={l.href} href={l.href} aria-current={current(l.href)} onClick={() => setMenuOpen(false)}>{l.label}</Link>)}
        <Link href="/login" className={`${u.btn} ${u.primary}`}>Login</Link>
      </nav>
    </header>
  )
}
