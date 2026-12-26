'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import u from './site.module.css'

const LINKS = [
  { href: '/', label: 'Home' },
  { href: '/method', label: 'Our Method' },
  { href: '/discovery', label: 'Discovery' },
  { href: '/membership', label: 'Membership' },
  { href: '/contact', label: 'Contact' },
]

export default function Nav() {
  const pathname = usePathname()
  const [menuOpen, setMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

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
    <header className={`${u.nav} ${overWater ? u.overWater : ''} ${menuOpen ? u.menuOpen : ''}`}>
      <div className={u.navBar}>
        <Link href="/" className={u.logo}>
          <i className={u.logoMark} />
          <b>FLOW <span>CAPITALS</span></b>
        </Link>
        <nav className={u.pill} aria-label="Main">
          {LINKS.map(l => <Link key={l.href} href={l.href} aria-current={current(l.href)}>{l.label}</Link>)}
        </nav>
        <Link href="/login" className={u.login}>Login</Link>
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
