'use client'
import { useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import Nav from '@/components/Nav'
import Footer from '@/components/Footer'
import { TapList, ReadMore } from '@/components/MobileTap'
import { FOUNDERS } from '@/lib/founders'
import u from '@/components/site.module.css'
import s from './discovery.module.css'

const STORY = [
  <>Flow Capitals started with a question Mauro Steenhoudt kept asking himself: <strong>why is good trading education so hard to find?</strong> He left his International Business studies at 20, researched every online business model, and chose trading. Mathematics, data, markets: it matched who he is.</>,
  <>Over the next two years he invested more than <strong>$15,000 in trading education</strong>, funded by jobs in the pharmaceutical industry. Multiple mentors, multiple programs. He learned risk management and journaling, but none of it gave him a foundation that fit his personality.</>,
  <>In 2023 he found <strong>ICT</strong> and studied it like a university degree, until he had built a strategy entirely his own. He moved to live capital too soon and lost everything. He went back to work, saved, started over, and this time trusted the process. It worked: consistent payouts, funded accounts, a real track record.</>,
  <><strong>Oliwier Kowal</strong>, a friend since childhood, became his first student. He had played football and built a profitable clothing business online before his interest turned to trading. Through hard work and dedication, he became a profitable trader himself.</>,
  <>Student and mentor became partners, and <strong>they created Flow Capitals together</strong>. Both now trade full time and teach what they practise: Mauro quant trading for prop firms, Oliwier the ICT approach.</>,
  <><strong>Flow Capitals exists so nobody has to pay what we paid or lose what we lost to find what we found.</strong></>,
]

const TIMELINE = [
  { year: '2021', title: 'The decision', desc: 'Mauro dropped out of International Business, refused the corporate path and researched every online business model. Trading was the one that fit.', milestone: false },
  { year: '2022', title: 'First investment', desc: 'Went back to work and saved. Invested the first $5,000+ into trading education. The strategy never clicked — but the foundation of risk management and journaling was laid.', milestone: false },
  { year: '2023', title: '$15,000+ spent. Still searching.', desc: 'Total invested in mentors and programs passed $15,000. Found ICT on YouTube. Studied it with the intensity of a university degree. The missing piece was finally found.', milestone: false },
  { year: '2023', title: 'The expensive lesson', desc: 'Built a personalised strategy and moved to live capital too soon. Lost everything. Back to working for a boss. Saved again. But this time, the blueprint existed.', milestone: false },
  { year: '2024', title: 'Flow Capitals founded.', desc: 'Returned with patience and followed the blueprint exactly. Consistent payouts, multiple funded accounts, a verified track record. Oliwier Kowal, his first student, became his partner. Together they created Flow Capitals to give every serious trader the path they never had.', milestone: true },
  { year: '2025', title: 'First members. First payouts.', desc: 'The first students joined the blueprint. Mauro and Oliwier began mentoring members side by side, each with his own approach: quant trading for prop firms (Mauro) and ICT (Oliwier).', milestone: false },
  { year: '2026', title: 'The community grows.', desc: 'More members, more payouts, more proof — every payout posted on the Wall. The platform you are on right now is the result of every lesson learned since 2021.', milestone: true },
]

const WHAT_WE_ARE = [
  { num: 'I', title: 'Real methodology', desc: 'Built from years of live trading, not from a course someone else sold. Every concept is battle-tested in real markets with real money.' },
  { num: 'II', title: 'Psychology first', desc: 'The strategy is 30% of the game. Psychology is 70%. We spend as much time on the mind as on the chart — because that is where trading is won or lost.' },
  { num: 'III', title: 'Journal-driven', desc: 'Every member tracks every trade. Performance is measured by data, not feelings. This is how you find your edge and keep it.' },
  { num: 'IV', title: 'Real mentorship', desc: 'Premium members get a real human being in their corner every week. Not a bot, not a pre-recorded course. A mentor who has done it and is still doing it.' },
  { num: 'V', title: 'Proof, not promises', desc: '$150K+ in certified payouts from real members. Every payout posted publicly. We do not ask you to trust us — we show you the results.' },
  { num: 'VI', title: 'The flow state', desc: 'Flow Capitals is named for the state where performance becomes effortless. That is what we are building toward — not a winning trade, but a way of trading.' },
]

const VALUES = [
  { title: 'Honesty', desc: 'We tell you what trading actually takes. No overnight success stories. No magic strategies. Just the truth about the work required.' },
  { title: 'Data', desc: 'Every decision is backed by data. Your journal, your backtest, your live results. Never feelings, never hope.' },
  { title: 'Patience', desc: 'The biggest edge in trading is time. We build slow and we build right. Rushing has cost everyone here — we do not let it cost you.' },
  { title: 'Flow', desc: 'The end goal is effortless performance. When your process is so ingrained that execution becomes natural — that is the flow state.' },
]

export default function Discovery() {
  const [openStep, setOpenStep] = useState<number | null>(null)

  return (
    <div className={u.page}>
      <Nav />

      {/* HEADER */}
      <section className={u.head}>
        <div className={u.wrap}>
          <h1 className={u.h1}>Who we are. <span className={`${u.accent} ${u.line}`}>Why we exist.</span></h1>
        </div>
      </section>

      {/* FOUNDER STORY */}
      <section className={u.section} style={{ paddingTop: 0 }}>
        <div className={`${u.wrap} ${u.split} ${u.top}`}>
          <div className={s.side}>
            <div className={s.pair}>
              {FOUNDERS.map(f => (
                <figure key={f.name}>
                  <div className={u.photo}><Image src={f.photo} alt={f.name} fill sizes="(max-width: 767px) 50vw, 260px" loading="eager" /></div>
                  <figcaption>{f.name}</figcaption>
                </figure>
              ))}
            </div>
            <p className={u.quote}>&ldquo;The blueprint cost us years of failure to build. We are giving it to you — with the mentorship we wish we had.&rdquo;</p>
            <div className={u.quoteBy}>— Mauro &amp; Oliwier, Co-founders</div>
          </div>
          <div>
            <h2 className={u.h2} style={{ marginBottom: '24px' }}>Built from failure. <span className={`${u.accent} ${u.line}`}>Proven by results.</span></h2>
            <ReadMore height={260}>
              {STORY.map((text, i) => <p key={i} className={u.body}>{text}</p>)}
            </ReadMore>
          </div>
        </div>
      </section>

      {/* TIMELINE */}
      <section className={u.section}>
        <div className={u.wrap}>
          <div className={u.eyebrow}>The Journey</div>
          <h2 className={u.h2}>Every step that led here.</h2>
          <ol className={s.timeline}>
            {TIMELINE.map((item, i) => (
              <li key={item.title} className={item.milestone ? s.milestone : undefined}>
                <div className={`fc-num ${s.year}`}>{item.year}</div>
                <div className={s.step}>
                  <button onClick={() => setOpenStep(openStep === i ? null : i)} aria-expanded={openStep === i} className={u.mobileOnly}>
                    <span>{item.title}</span><span aria-hidden="true" className={`${u.tapPlus} ${openStep === i ? u.tapOpen : ''}`}>+</span>
                  </button>
                  <h3 className={`${u.h3} ${u.desktopOnly}`}>{item.title}</h3>
                  <p className={`${u.body} ${openStep === i ? '' : u.desktopOnly}`}>{item.desc}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* TEAM */}
      <section className={u.section}>
        <div className={u.wrap}>
          <div className={u.eyebrow}>The Team</div>
          <h2 className={u.h2}>Two traders. <span className={`${u.accent} ${u.line}`}>One blueprint.</span></h2>
          <div className={u.grid2}>
            {FOUNDERS.map(f => (
              <div key={f.name} className={`${u.card} ${u.cardLarge}`}>
                <div className={u.kicker}>{f.role}</div>
                <h3 className={u.h3} style={{ fontSize: '24px', marginBottom: '14px' }}>{f.name}</h3>
                <p className={u.body}>{f.summary}</p>
                <p className={u.quote}>&ldquo;{f.quote}&rdquo;</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* WHAT WE ARE */}
      <section className={u.section}>
        <div className={u.wrap}>
          <div className={u.eyebrow}>What We Are</div>
          <h2 className={u.h2}>The trading education <span className={`${u.accent} ${u.line}`}>we wish existed when we started.</span></h2>
          <div className={`${u.mobileOnly} ${s.rows}`}>
            <TapList items={WHAT_WE_ARE.map(item => ({ key: item.num, kicker: item.num, title: item.title, body: item.desc }))} />
          </div>
          <div className={u.desktopOnly}>
            <div className={u.grid3}>
              {WHAT_WE_ARE.map(item => (
                <div key={item.num} className={u.card}>
                  <div className={u.kicker}>{item.num}</div>
                  <h3 className={u.h3}>{item.title}</h3>
                  <p className={u.body}>{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* VALUES */}
      <section className={u.section}>
        <div className={u.wrap}>
          <div className={u.eyebrow}>Our Values</div>
          <h2 className={u.h2}>What Flow Capitals stands for.</h2>
          <div className={`${u.mobileOnly} ${s.rows}`}>
            <TapList items={VALUES.map(item => ({ key: item.title, title: item.title, body: item.desc }))} />
          </div>
          <div className={u.desktopOnly}>
            <div className={u.grid4}>
              {VALUES.map(item => (
                <div key={item.title} className={s.value}>
                  <h3 className={u.h3}>{item.title}</h3>
                  <p className={u.body}>{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className={`${u.section} ${u.flushTop}`}>
        <div className={`${u.wrap} ${u.cta}`}>
          <div>
            <h2 className={u.h2}>Ready to join Flow Capitals?</h2>
            <p className={u.lead}>See the full roadmap or choose your membership today.</p>
          </div>
          <div className={u.btnRow}>
            <Link href="/membership" className={`${u.btn} ${u.primary}`}>View Membership →</Link>
            <Link href="/method" className={`${u.btn} ${u.glass}`}>Our Method</Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  )
}
