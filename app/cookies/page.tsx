import type { Metadata } from 'next'
import Link from 'next/link'
import LegalPage, { ContactLine, Table } from '@/components/LegalPage'

export const metadata: Metadata = { title: 'Cookie Policy | Flow Capitals' }

export default function CookiePolicy() {
  return (
    <LegalPage title="Cookie Policy" intro="We do not use advertising, analytics or tracking cookies. We only store what the member area needs to work.">
      <h2>What we store</h2>
      <p>Cookies are small files that a website saves on your device. Websites can also save data in your browser&apos;s local storage. The same rules apply to both, so this page covers both.</p>
      <p>Our own code saves nothing when you visit the public pages. When you log in as a member, we save the following in your browser&apos;s local storage:</p>
      <Table head={['Name', 'What it does', 'How long']} rows={[
        ['sb-…-auth-token', 'Keeps you logged in.', 'Until you log out'],
        ['fc-session-token', 'Recognises your device, because an account works on one device at a time.', 'Until you clear it'],
        ['fc-dark-mode', 'Remembers your choice of light or dark mode.', 'Until you clear it'],
        ['fc-incognito', 'Remembers whether you hide your amounts on screen.', 'Until you clear it'],
        ['fc-sidebar-collapsed', 'Remembers whether the menu is open or closed.', 'Until you clear it'],
        ['fc-course-track', 'Remembers which course track you opened last.', 'Until you clear it'],
      ]} />

      <h2>Cookies from our suppliers</h2>
      <p>Our website runs on Vercel, and our database and files run on Supabase, which uses Cloudflare. These suppliers may set a short-lived technical cookie to protect the service against bots and attacks. We do not use these cookies to follow you.</p>

      <h2>Why there is no cookie banner</h2>
      <p>The law asks for your consent for cookies and similar storage that are not strictly necessary. We only use storage that is needed for the login you ask for, for security, or to remember a display choice in the member area. If we ever add analytics, advertising or embedded media that need consent, we will ask you first and update this page.</p>

      <h2>How to delete this data</h2>
      <p>You can delete cookies and local storage at any time in your browser settings, usually under Privacy or Website Data. You will then be logged out and your display choices will be reset. Your browser may also lose its recognised status, in which case we can reset your device for you.</p>

      <h2>More information</h2>
      <p>Our <Link href="/privacy">Privacy Policy</Link> explains how we handle personal data. For questions, use <ContactLine />.</p>
    </LegalPage>
  )
}
