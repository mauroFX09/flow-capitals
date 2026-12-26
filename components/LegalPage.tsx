import Link from 'next/link'
import type { ReactNode } from 'react'
import Nav from './Nav'
import Footer from './Footer'
import { BUSINESS, IS_DRAFT, LAST_UPDATED } from '@/lib/legal'
import u from './site.module.css'
import s from './legal.module.css'

// Shared frame of the five legal pages.
export default function LegalPage({ title, intro, children }: { title: string; intro: string; children: ReactNode }) {
  return (
    <div className={u.page}>
      <Nav />
      <section className={`${u.head} ${s.head}`}>
        <div className={u.wrap}>
          <h1 className={u.h1}>{title}</h1>
          <p className={u.lead}>{intro}</p>
          <div className={s.updated}>Last updated: {LAST_UPDATED}</div>
        </div>
      </section>
      <section className={`${u.section} ${u.flushTop}`}>
        <div className={u.wrap}>
          {IS_DRAFT && <div className={s.draft} role="note"><strong>Draft, not final.</strong> Details marked in yellow still have to be completed.</div>}
          <div className={s.prose}>{children}</div>
        </div>
      </section>
      <Footer />
    </div>
  )
}

// Shows a detail from lib/legal.ts, or a yellow marker while it is missing.
export function Fill({ value, label }: { value: string | null; label: string }) {
  return value ? <>{value}</> : <mark className={s.fill}>[To complete: {label}]</mark>
}

// How to reach us: the email address once there is one, and always the contact form.
export function ContactLine() {
  return (
    <>
      {BUSINESS.email ? <a href={`mailto:${BUSINESS.email}`}>{BUSINESS.email}</a> : <Fill value={null} label="contact email address" />}
      {' '}or our <Link href="/contact">contact form</Link>
    </>
  )
}

export function Table({ head, rows }: { head: string[]; rows: ReactNode[][] }) {
  return (
    <table>
      <thead><tr>{head.map(h => <th key={h} scope="col">{h}</th>)}</tr></thead>
      <tbody>{rows.map((row, i) => <tr key={i}>{row.map((cell, j) => <td key={j} data-label={head[j]}>{cell}</td>)}</tr>)}</tbody>
    </table>
  )
}
