import Link from 'next/link'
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
const LEGAL = [
  { label: 'Privacy Policy', href: '#' },
  { label: 'Terms & Conditions', href: '#' },
  { label: 'Cookie Policy', href: '#' },
]

export default function Footer() {
  return (
    <footer className={u.footer}>
      <div className={u.wrap}>
        <div className={u.footGrid}>
          <div>
            <Link href="/" className={u.logo}><i className={u.logoMark} /><b>FLOW <span>CAPITALS</span></b></Link>
            <p>Trading education built from years of failure. The blueprint. Now it is yours.</p>
            <a href="mailto:hello@flowcapitals.com">hello@flowcapitals.com</a>
          </div>
          {([['Platform', PLATFORM], ['Socials', SOCIALS], ['Legal', LEGAL]] as const).map(([title, links]) => (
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
