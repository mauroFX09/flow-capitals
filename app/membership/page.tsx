import Link from 'next/link'
import Nav from '@/components/Nav'
import Footer from '@/components/Footer'
import { TapList } from '@/components/MobileTap'
import u from '@/components/site.module.css'

const INCLUDED = [
  { num: '01', title: 'Platform Access', desc: 'Your own personal trading dashboard. Log trades, track your edge, and analyse your behaviour over time — all in one place.' },
  { num: '02', title: 'Video Course Library', desc: 'A complete course that is always growing. New content added as the market evolves. You never stop learning.' },
  { num: '03', title: 'High-End Trade Journal', desc: 'Not just a spreadsheet. A professional journal with the tools serious traders use to build a real track record.' },
  { num: '04', title: 'Discord Community', desc: 'A private network of driven traders. The people around you shape your results more than any strategy.' },
  { num: '05', title: 'Mentor Guidance', desc: 'Ask your questions and get direct answers from the mentors. Real feedback. Real accountability. No generic replies.' },
]

const GOALS = [
  { label: 'Consistent profitability', desc: 'Not one good month. A repeatable edge you can prove across hundreds of trades.' },
  { label: 'The right mindset', desc: 'Understanding how psychology drives every decision you make — and how to control it.' },
  { label: 'An environment to perform', desc: 'Structure, accountability, and the right people around you to bring out your best.' },
]

const FOR_YOU = [
  'You are ready to commit fully for one year.',
  'You want a proven system — not random tips.',
  'You are prepared to study and log your trades every day.',
  'You take full responsibility for your own results.',
  'You understand that consistency takes time to build.',
]

const NOT_FOR_YOU = [
  'You are looking for a shortcut to quick profits.',
  'You expect someone else to trade for you.',
  'You are not willing to put in time every single day.',
  'You cannot handle losses without blaming the system.',
  'You want guaranteed results without doing the work.',
]

export default function Membership() {
  return (
    <div className={u.page}>
      <Nav />

      {/* HEADER */}
      <section className={u.head}>
        <div className={u.wrap}>
          <div className={u.eyebrow}>One Program · One Year</div>
          <h1 className={u.h1}>The last trading program <span className={`${u.accent} ${u.line}`}>you will ever need.</span></h1>
          <p className={u.lead}>
            Flow Capitals is not a course. It is a structured environment built to make you a consistently profitable trader — in twelve months.
          </p>
          <div className={u.btnRow} style={{ marginTop: '36px' }}>
            <a href="#included" className={`${u.btn} ${u.primary}`}>See what is included</a>
          </div>
        </div>
      </section>

      {/* WHAT IS INCLUDED */}
      <section id="included" className={u.section}>
        <div className={u.wrap}>
          <h2 className={u.h2}>Everything you need. <span className={`${u.accent} ${u.line}`}>Nothing you do not.</span></h2>
          <div className={u.mobileOnly} style={{ marginTop: '28px' }}>
            <TapList items={INCLUDED.map(item => ({ key: item.num, kicker: item.num, title: item.title, body: item.desc }))} />
          </div>
          <div className={u.grid3}>
            {INCLUDED.map(item => (
              <div key={item.num} className={`${u.card} ${u.desktopOnly}`}>
                <div className={`fc-num ${u.kicker}`}>{item.num}</div>
                <h3 className={u.h3}>{item.title}</h3>
                <p className={u.body}>{item.desc}</p>
              </div>
            ))}
            <div className={`${u.card} ${u.cardLit}`}>
              <h3 className={u.h3} style={{ fontSize: '24px', marginBottom: '16px' }}>Ready to find out if this is for you?</h3>
              <Link href="/contact" className={u.textLink}>Get in touch →</Link>
            </div>
          </div>
        </div>
      </section>

      {/* OUR GOAL FOR YOU */}
      <section className={u.section}>
        <div className={`${u.wrap} ${u.split} ${u.top}`}>
          <div>
            <div className={u.eyebrow}>What we are building together</div>
            <h2 className={u.h2}>The goal is not to learn. <span className={`${u.accent} ${u.line}`}>The goal is to perform.</span></h2>
            <p className={u.lead}>
              Anyone can learn how to read a chart. We are here to build something harder — the discipline, the mindset, and the environment where your best trading can actually emerge.
            </p>
          </div>
          <div className={u.mobileOnly}>
            <TapList items={GOALS.map(item => ({ key: item.label, title: item.label, body: item.desc }))} />
          </div>
          <div className={u.desktopOnly}>
            <div className={u.stack}>
              {GOALS.map(item => (
                <div key={item.label} className={u.card} style={{ padding: '24px 28px' }}>
                  <h3 className={u.h3}>{item.label}</h3>
                  <p className={u.body}>{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* BE HONEST */}
      <section className={u.section}>
        <div className={u.wrap}>
          <h2 className={u.h2}>Be honest with yourself.</h2>
          <p className={u.lead}>We are selective. Not everyone is the right fit — and that is intentional.</p>
          <div className={u.grid2}>
            <div className={`${u.card} ${u.cardLarge} ${u.cardLit}`}>
              <h3 className={u.h3}>This is for you</h3>
              <ul className={u.list}>{FOR_YOU.map(item => <li key={item}>{item}</li>)}</ul>
            </div>
            <div className={`${u.card} ${u.cardLarge}`}>
              <h3 className={u.h3}>This is not for you</h3>
              <ul className={`${u.list} ${u.cross}`}>{NOT_FOR_YOU.map(item => <li key={item}>{item}</li>)}</ul>
            </div>
          </div>
        </div>
      </section>

      {/* QUOTE */}
      <section className={u.section}>
        <div className={u.wrap}>
          <p className={u.bigQuote}>&ldquo;You are not buying a course. You are buying your freedom. The difference is in how seriously you treat what you are given.&rdquo;</p>
          <div className={u.quoteBy} style={{ marginTop: '18px' }}>— Mauro &amp; Oliwier, Flow Capitals</div>
        </div>
      </section>

      {/* CTA */}
      <section className={`${u.section} ${u.flushTop}`}>
        <div className={`${u.wrap} ${u.cta}`}>
          <div>
            <h2 className={u.h2}>If you are serious, we want to hear from you.</h2>
            <p className={u.lead}>
              One year. One decision. There is no price on this page. Because the first step is a conversation. We want to understand where you are and what you are looking for before you commit to anything.
            </p>
            <p className={u.lead}>We reply personally within 24 hours.</p>
          </div>
          <div className={u.btnRow}>
            <Link href="/contact" className={`${u.btn} ${u.primary}`}>Get in touch →</Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  )
}
