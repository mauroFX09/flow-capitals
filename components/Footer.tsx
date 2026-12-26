import Link from 'next/link'
import { BUSINESS, LEGAL_LINKS } from '@/lib/legal'
import u from './site.module.css'

const PLATFORM = [
  { label: 'Home', href: '/' },
  { label: 'Our Method', href: '/method' },
  { label: 'Discovery', href: '/discovery' },
  { label: 'Membership', href: '/membership' },
  { label: 'Contact', href: '/contact' },
]
const SOCIALS = [
  { label: 'Instagram', href: '#' },
  { label: 'Facebook', href: '#' },
  { label: 'YouTube', href: '#' },
  { label: 'Discord', href: '#' },
]

export default function Footer() {
  return (
    <footer className={u.footer}>
      <div className={u.wrap}>
        <div className={u.footGrid}>
          <div>
            <Link href="/" className={u.logo}><i className={u.logoMark} /><b>FLOW <span>CAPITALS</span></b></Link>
            <p>Trading education built from years of failure. The blueprint. Now it is yours.</p>
            {BUSINESS.email
              ? <a href={`mailto:${BUSINESS.email}`}>{BUSINESS.email}</a>
              : <Link href="/contact">Contact us</Link>}
          </div>
          {([['Platform', PLATFORM], ['Socials', SOCIALS], ['Legal', LEGAL_LINKS]] as const).map(([title, links]) => (
            <div key={title}>
              <div className={u.footTitle}>{title}</div>
              {links.map(l => l.href === '#'
                ? <a key={l.label} href="#">{l.label}</a>
                : <Link key={l.label} href={l.href}>{l.label}</Link>)}
            </div>
          ))}
        </div>
        <div className={u.footBar}>
          <div>© 2026 Flow Capitals. All rights reserved.</div>
          <div>Educational purposes only. Does not constitute financial advice. Trading involves significant risk.</div>
          <div>Belgium · EST. 2024</div>
        </div>
      </div>
    </footer>
  )
}
