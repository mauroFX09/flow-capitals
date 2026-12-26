'use client'
import Link from 'next/link'
import { useState } from 'react'
import Nav from '@/components/Nav'
import Footer from '@/components/Footer'
import { BUSINESS } from '@/lib/legal'
import u from '@/components/site.module.css'
import s from './contact.module.css'

const QUESTIONS = [
  'Is Flow Capitals right for my experience level?',
  'How does the Premium application process work?',
  'What prop firms do you recommend?',
  'Can I join if I have a full-time job?',
]

export default function Contact() {
  const [form, setForm] = useState({ name: '', email: '', subject: 'membership', message: '' })
  const [sent, setSent] = useState(false)
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')
  const [website, setWebsite] = useState('') // hidden anti-spam field

  const subjects = [
    { value: 'membership', label: 'Membership & Pricing' },
    { value: 'premium', label: 'Premium Application' },
    { value: 'technical', label: 'Technical Support' },
    { value: 'other', label: 'Something Else' },
  ]

  async function handleSend() {
    setError('')
    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) { setError('Please fill in your name, email and message.'); return }
    setSending(true)
    try {
      const res = await fetch('/api/contact', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...form, website }) })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) { setError(data.error || 'Your message could not be sent. Please try again later.'); return }
      setSent(true)
    } catch {
      setError('Your message could not be sent. Please check your connection and try again.')
    } finally {
      setSending(false)
    }
  }

  return (
    <div className={u.page}>
      <Nav />

      <section className={u.head}>
        <div className={u.wrap}>
          <h1 className={u.h1}>Let&apos;s talk. <span className={`${u.accent} ${u.line}`}>We answer everything.</span></h1>
        </div>
      </section>

      <section className={`${u.section} ${u.flushTop}`}>
        <div className={`${u.wrap} ${u.split} ${u.top}`}>
          {/* Info */}
          <div>
            <h2 className={u.h2} style={{ fontSize: '30px' }}>We read every message personally.</h2>
            <p className={u.lead}>
              Whether you have a question about membership, want to apply for Premium, or just want to know if Flow Capitals is the right fit — send us a message and we will get back to you within 24 hours.
            </p>
            {BUSINESS.email && <a href={`mailto:${BUSINESS.email}`} className={u.textLink} style={{ marginTop: '20px', fontSize: '18px' }}>{BUSINESS.email}</a>}

            {/* Larger screens only: on phones the form follows the intro straight away */}
            <div className={u.desktopOnly}>
              <h3 className={u.h3} style={{ marginTop: '40px', fontSize: '17px' }}>Common questions we answer</h3>
              <ul className={`${u.list} ${u.plain}`} style={{ marginTop: '12px' }}>{QUESTIONS.map(q => <li key={q}>{q}</li>)}</ul>
              <p className={u.small} style={{ marginTop: '24px' }}>
                We typically respond within <strong>24 hours</strong>. For urgent questions about Premium membership, mention it in your subject and we will prioritise your message.
              </p>
            </div>
          </div>

          {/* Form */}
          <div className={`${u.card} ${u.cardLarge}`} style={{ background: '#ffffff' }}>
            {sent ? (
              <div role="status">
                <h2 className={u.h2} style={{ fontSize: '28px', marginBottom: '12px' }}>Message sent.</h2>
                <p className={u.body}>We will get back to you within 24 hours at <strong>{form.email}</strong></p>
              </div>
            ) : (
              <>
                <h2 className={u.h2} style={{ fontSize: '24px', marginBottom: '24px' }}>Send a message</h2>
                <div className={s.pair}>
                  <label className={s.field}>Your Name
                    <input type="text" autoComplete="name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Your full name" />
                  </label>
                  <label className={s.field}>Email Address
                    <input type="email" autoComplete="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} placeholder="you@example.com" />
                  </label>
                </div>

                <div className={s.field} id="subject-label">Subject</div>
                <div className={s.subjects} role="group" aria-labelledby="subject-label">
                  {subjects.map(x => (
                    <button key={x.value} onClick={() => setForm({ ...form, subject: x.value })} aria-pressed={form.subject === x.value}>{x.label}</button>
                  ))}
                </div>

                <label className={s.field}>Message
                  <textarea value={form.message} onChange={e => setForm({ ...form, message: e.target.value })} rows={5} placeholder="Tell us what you want to know..." />
                </label>

                {/* Hidden from people; bots fill it in and get ignored */}
                <input type="text" value={website} onChange={e => setWebsite(e.target.value)} tabIndex={-1} autoComplete="off" aria-hidden="true"
                  style={{ position: 'absolute', left: '-9999px', width: '1px', height: '1px', opacity: 0 }} />

                {error && <div role="alert" className={s.error}>{error}</div>}

                <button onClick={handleSend} disabled={sending} className={`${u.btn} ${u.primary}`} style={{ width: '100%' }}>
                  {sending ? 'Sending…' : 'Send Message →'}
                </button>
                <p className={u.small} style={{ marginTop: '14px' }}>
                  We use your details to answer you. Read our <Link href="/privacy" style={{ color: '#2B5EA7' }}>Privacy Policy</Link>.
                </p>
              </>
            )}
          </div>
        </div>
      </section>

      <section className={`${u.section} ${u.flushTop}`}>
        <div className={u.wrap}>
          <p className={u.bigQuote}>&ldquo;There are no stupid questions. The only mistake is not asking.&rdquo;</p>
          <div className={u.quoteBy} style={{ marginTop: '18px' }}>Flow Capitals Team</div>
        </div>
      </section>

      <Footer />
    </div>
  )
}
