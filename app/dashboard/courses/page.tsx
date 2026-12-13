'use client'
import Link from 'next/link'
import { useEffect, useState, type CSSProperties } from 'react'
import { supabase } from '@/lib/supabase'
import { ListSkeleton } from '@/components/Loaders'

type Course = {
  id: string
  title: string
  description: string | null
  icon: string | null
  order_number: number
  track?: string | null // 'mauro' | 'oliwier' for the technical paths, empty for shared courses
}

type Lesson = {
  id: string
  course_id: string
  title: string
  description: string | null
  video_url: string | null
  duration_minutes: number | null
  order_number: number
}

type Progress = { lesson_id: string; completed: boolean }

// The two mentor paths for the technical lessons.
const TRACKS = [
  { key: 'mauro',   name: 'Mauro Steenhoudt', approach: 'Quant Trading for Props', role: 'Co-founder', focus: 'A rules-based, data-driven approach built for prop firm challenges: defined edge, strict risk and repeatable execution.' },
  { key: 'oliwier', name: 'Oliwier Kowal',    approach: 'ICT Trading',             role: 'Co-founder',           focus: 'Based on ICT teachings: market structure, liquidity, order blocks and fair value gaps, broken down step by step.' },
] as const
type TrackKey = typeof TRACKS[number]['key']

// Plain-language levels, based on the share of published lessons completed.
const LEVELS = [
  { min: 0,   label: 'Starting out',  next: 'Complete 25% of the lessons to reach Building' },
  { min: 25,  label: 'Building',      next: 'Complete 50% to reach Developing' },
  { min: 50,  label: 'Developing',    next: 'Complete 75% to reach Advanced' },
  { min: 75,  label: 'Advanced',      next: 'Complete every lesson to reach Mastered' },
  { min: 100, label: 'Mastered',      next: 'You have completed every published lesson' },
]
const getLevel = (pct: number) => [...LEVELS].reverse().find(l => pct >= l.min) ?? LEVELS[0]

const pad2 = (n: number) => String(n).padStart(2, '0')

// Plays a lesson video. The video bucket is private, so we ask the server for a short-lived link
// (the server checks that the member is Premium first).
function LessonVideo({ lessonId, isMobile }: { lessonId: string; isMobile: boolean }) {
  const [src, setSrc] = useState<string | null>(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    let cancelled = false
    supabase.auth.getSession().then(async ({ data: { session } }) => {
      const res = await fetch(`/api/lesson-video?lessonId=${encodeURIComponent(lessonId)}`, {
        headers: { Authorization: `Bearer ${session?.access_token ?? ''}` },
      })
      const body = await res.json().catch(() => ({}))
      if (cancelled) return
      if (res.ok && body.url) setSrc(body.url)
      else setFailed(true)
    })
    return () => { cancelled = true }
  }, [lessonId])

  if (failed) return <p style={{ fontFamily: 'var(--font-inter)', fontSize: '12px', color: '#e5534b', margin: 0 }}>This video could not be loaded.</p>
  if (!src) return <p style={{ fontFamily: 'var(--font-inter)', fontSize: '12px', color: '#8a8070', margin: 0 }}>Loading video…</p>
  return (
    <video controls controlsList="nodownload" style={{ width: '100%', borderRadius: '10px', maxHeight: isMobile ? '220px' : '480px', background: '#000000' }} src={src}>
      Your browser does not support video playback.
    </video>
  )
}

function ProgressBar({ pct, color, track, height = 4 }: { pct: number; color: string; track: string; height?: number }) {
  return (
    <div style={{ height, background: track, borderRadius: height, overflow: 'hidden' }}>
      <div style={{ height: '100%', width: `${pct}%`, background: color, borderRadius: height, transition: 'width 0.4s ease' }} />
    </div>
  )
}

export default function Courses() {
  const [dark, setDark] = useState(false)
  const [isMobile, setIsMobile] = useState(false)
  const [courses, setCourses] = useState<Course[]>([])
  const [lessons, setLessons] = useState<Lesson[]>([])
  const [progress, setProgress] = useState<Progress[]>([])
  const [userId, setUserId] = useState<string | null>(null)
  const [expandedCourse, setExpandedCourse] = useState<string | null>(null)
  const [activeLesson, setActiveLesson] = useState<string | null>(null)
  const [track, setTrack] = useState<TrackKey>('mauro')
  const [loading, setLoading] = useState(true)
  const [isPremium, setIsPremium] = useState<boolean | null>(null)

  useEffect(() => {
    const saved = localStorage.getItem('fc-dark-mode')
    if (saved === 'true') setDark(true)
    const savedTrack = localStorage.getItem('fc-course-track')
    if (savedTrack === 'mauro' || savedTrack === 'oliwier') setTrack(savedTrack)
    const handler = () => setDark(localStorage.getItem('fc-dark-mode') === 'true')
    window.addEventListener('storage', handler)
    window.addEventListener('fc-theme-change', handler)
    const checkMobile = () => setIsMobile(window.innerWidth < 768)
    checkMobile()
    window.addEventListener('resize', checkMobile)
    return () => {
      window.removeEventListener('storage', handler)
      window.removeEventListener('fc-theme-change', handler)
      window.removeEventListener('resize', checkMobile)
    }
  }, [])

  useEffect(() => {
    supabase.auth.getSession().then(async ({ data: { session } }) => {
      if (!session) return
      setUserId(session.user.id)
      const { data: me } = await supabase.from('profiles').select('role').eq('id', session.user.id).single()
      const premium = me?.role === 'premium' || me?.role === 'admin'
      setIsPremium(premium)
      if (!premium) { setLoading(false); return }
      const [{ data: c }, { data: l }, { data: p }] = await Promise.all([
        supabase.from('courses').select('*').order('order_number'),
        supabase.from('lessons').select('*').order('order_number'),
        supabase.from('lesson_progress').select('*').eq('user_id', session.user.id),
      ])
      if (c) setCourses(c)
      if (l) setLessons(l)
      if (p) setProgress(p)
      setLoading(false)
    })
  }, [])

  function chooseTrack(key: TrackKey) {
    setTrack(key)
    setExpandedCourse(null)
    setActiveLesson(null)
    localStorage.setItem('fc-course-track', key)
  }

  async function toggleComplete(lessonId: string) {
    if (!userId) return
    const existing = progress.find(p => p.lesson_id === lessonId)
    if (existing) {
      const newCompleted = !existing.completed
      await supabase.from('lesson_progress').update({ completed: newCompleted, completed_at: newCompleted ? new Date().toISOString() : null }).eq('user_id', userId).eq('lesson_id', lessonId)
      setProgress(prev => prev.map(p => p.lesson_id === lessonId ? { ...p, completed: newCompleted } : p))
    } else {
      await supabase.from('lesson_progress').insert({ user_id: userId, lesson_id: lessonId, completed: true, completed_at: new Date().toISOString() })
      setProgress(prev => [...prev, { lesson_id: lessonId, completed: true }])
    }
  }

  // ── Theme (same tokens as the rest of the dashboard) ──
  const bg = dark ? '#080d14' : '#F5F2EC'
  const cardBg = dark ? '#0f1825' : '#ffffff'
  const cardBorder = dark ? 'rgba(255,255,255,0.07)' : 'rgba(26,26,26,0.08)'
  const cardShadow = dark ? '0 4px 20px rgba(0,0,0,0.4), 0 1px 0 rgba(255,255,255,0.04) inset' : '0 4px 20px rgba(0,0,0,0.06), 0 1px 0 rgba(255,255,255,0.9) inset'
  const textPrimary = dark ? '#e0ecf8' : '#1a1a1a'
  const textMuted = dark ? 'rgba(255,255,255,0.45)' : '#8a8070'
  const accent = dark ? '#7aaee8' : '#2B5EA7'
  const divider = dark ? 'rgba(255,255,255,0.06)' : 'rgba(26,26,26,0.07)'
  const barTrack = dark ? 'rgba(255,255,255,0.07)' : 'rgba(26,26,26,0.07)'
  const accentSoft = dark ? 'rgba(43,94,167,0.16)' : 'rgba(43,94,167,0.07)'
  const GREEN = '#22c55e'
  const card: CSSProperties = { background: cardBg, border: `0.5px solid ${cardBorder}`, borderRadius: '16px', boxShadow: cardShadow }
  const eyebrow: CSSProperties = { fontFamily: 'var(--font-inter)', fontSize: '10px', color: accent, letterSpacing: '0.18em', textTransform: 'uppercase', display: 'flex', alignItems: 'center', gap: '10px' }
  const label: CSSProperties = { fontFamily: 'var(--font-inter)', fontSize: '9px', letterSpacing: '0.12em', textTransform: 'uppercase', color: textMuted }

  if (isPremium === false) {
    return (
      <div style={{ padding: isMobile ? '20px 16px' : '40px 48px', background: bg, minHeight: '100vh' }}>
        <div style={{ ...card, padding: isMobile ? '28px 20px' : '48px', maxWidth: '560px' }}>
          <div style={{ ...eyebrow, marginBottom: '12px' }}>Premium only</div>
          <h1 style={{ fontFamily: 'var(--font-playfair)', fontSize: isMobile ? '24px' : '32px', fontWeight: '700', color: textPrimary, marginBottom: '12px' }}>Courses are part of Premium.</h1>
          <p style={{ fontFamily: 'var(--font-inter)', fontSize: '13px', color: textMuted, lineHeight: '1.7', marginBottom: '24px' }}>Upgrade your membership to unlock both trading approaches, the full course library and every lesson video.</p>
          <Link href="/dashboard/upgrade" style={{ display: 'inline-block', background: '#2B5EA7', color: '#ffffff', padding: '12px 24px', borderRadius: '10px', textDecoration: 'none', fontFamily: 'var(--font-inter)', fontSize: '12px', fontWeight: '700' }}>See Premium →</Link>
        </div>
      </div>
    )
  }

  // ── Data ──
  const lessonsOf = (courseId: string) => lessons.filter(l => l.course_id === courseId).sort((a, b) => a.order_number - b.order_number)
  const isDone = (lessonId: string) => progress.some(p => p.lesson_id === lessonId && p.completed)
  const statsOf = (list: Course[]) => {
    const ls = list.flatMap(c => lessonsOf(c.id))
    const done = ls.filter(l => isDone(l.id)).length
    return { total: ls.length, done, pct: ls.length > 0 ? Math.round((done / ls.length) * 100) : 0 }
  }
  const trackCourses = (key: string) => courses.filter(c => c.track === key).sort((a, b) => a.order_number - b.order_number)
  const sharedCourses = courses.filter(c => !c.track).sort((a, b) => a.order_number - b.order_number)
  const overall = statsOf(courses)
  const level = getLevel(overall.pct)
  const activeTrack = TRACKS.find(t => t.key === track)!

  // ── One module (course) with its lessons ──
  const renderModule = (course: Course, index: number) => {
    const ls = lessonsOf(course.id)
    const st = statsOf([course])
    const isEmpty = ls.length === 0
    const isOpen = expandedCourse === course.id && !isEmpty
    const complete = st.total > 0 && st.done === st.total
    return (
      <div key={course.id} style={{ ...card, overflow: 'hidden' }}>
        <div
          role="button"
          tabIndex={isEmpty ? -1 : 0}
          onClick={() => !isEmpty && setExpandedCourse(isOpen ? null : course.id)}
          onKeyDown={e => { if (!isEmpty && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); setExpandedCourse(isOpen ? null : course.id) } }}
          style={{ boxSizing: 'border-box', width: '100%', minWidth: 0, padding: isMobile ? '16px' : '22px 26px', display: 'flex', alignItems: 'center', gap: isMobile ? '14px' : '20px', cursor: isEmpty ? 'default' : 'pointer' }}
        >
          <div style={{ width: isMobile ? '38px' : '46px', height: isMobile ? '38px' : '46px', borderRadius: '12px', background: complete ? 'rgba(34,197,94,0.12)' : accentSoft, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <span className="fc-num" style={{ fontFamily: 'var(--font-inter)', fontSize: isMobile ? '14px' : '17px', fontWeight: 700, color: complete ? GREEN : accent }}>{complete ? '✓' : pad2(index + 1)}</span>
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontFamily: 'var(--font-playfair)', fontSize: isMobile ? '15px' : '18px', fontWeight: 700, color: textPrimary, marginBottom: '4px' }}>{course.title}</div>
            {course.description && !isMobile && (
              <div style={{ fontFamily: 'var(--font-inter)', fontSize: '12px', color: textMuted, lineHeight: 1.5, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{course.description}</div>
            )}
            {!isEmpty && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginTop: '10px', maxWidth: '360px' }}>
                <div style={{ flex: 1 }}><ProgressBar pct={st.pct} color={complete ? GREEN : accent} track={barTrack} /></div>
                <span style={{ fontFamily: 'var(--font-inter)', fontSize: '11px', color: textMuted, whiteSpace: 'nowrap' }}>{st.done} of {st.total} lessons</span>
              </div>
            )}
          </div>
          {isEmpty ? (
            <span style={{ fontFamily: 'var(--font-inter)', fontSize: '10px', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: textMuted, border: `0.5px solid ${cardBorder}`, padding: '5px 10px', borderRadius: '20px', whiteSpace: 'nowrap', flexShrink: 0 }}>Coming soon</span>
          ) : (
            <span style={{ color: textMuted, fontSize: '14px', transform: isOpen ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s', flexShrink: 0 }}>⌄</span>
          )}
        </div>

        {isOpen && renderLessons(ls)}
      </div>
    )
  }

  // ── The lesson rows of a module ──
  const renderLessons = (ls: Lesson[], topBorder = true) => (
          <div style={{ borderTop: topBorder ? `0.5px solid ${divider}` : 'none' }}>
            {ls.map((lesson, li) => {
              const done = isDone(lesson.id)
              const playing = activeLesson === lesson.id
              return (
                <div key={lesson.id} style={{ borderBottom: li < ls.length - 1 ? `0.5px solid ${divider}` : 'none' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '14px', padding: isMobile ? '12px 16px' : '14px 26px' }}>
                    <span style={{ fontFamily: 'var(--font-inter)', fontSize: '11px', fontWeight: 600, color: done ? GREEN : textMuted, width: '22px', flexShrink: 0 }}>{done ? '✓' : pad2(li + 1)}</span>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontFamily: 'var(--font-inter)', fontSize: '13px', fontWeight: 600, color: textPrimary }}>{lesson.title}</div>
                      {(lesson.description || lesson.duration_minutes) && !isMobile && (
                        <div style={{ fontFamily: 'var(--font-inter)', fontSize: '11px', color: textMuted, marginTop: '2px' }}>
                          {lesson.duration_minutes ? `${lesson.duration_minutes} min` : ''}{lesson.duration_minutes && lesson.description ? ' · ' : ''}{lesson.description ?? ''}
                        </div>
                      )}
                    </div>
                    {lesson.video_url && (
                      <button onClick={() => setActiveLesson(playing ? null : lesson.id)} style={{ background: playing ? '#2B5EA7' : 'transparent', color: playing ? '#ffffff' : accent, border: `0.5px solid ${playing ? '#2B5EA7' : accent}`, borderRadius: '8px', padding: isMobile ? '6px 10px' : '7px 14px', fontFamily: 'var(--font-inter)', fontSize: '11px', fontWeight: 600, cursor: 'pointer', whiteSpace: 'nowrap' }}>
                        {playing ? 'Close' : '▶ Watch'}
                      </button>
                    )}
                    <button onClick={() => toggleComplete(lesson.id)} style={{ background: done ? 'rgba(34,197,94,0.1)' : 'transparent', color: done ? GREEN : textMuted, border: `0.5px solid ${done ? 'rgba(34,197,94,0.4)' : cardBorder}`, borderRadius: '8px', padding: isMobile ? '6px 10px' : '7px 14px', fontFamily: 'var(--font-inter)', fontSize: '11px', fontWeight: 600, cursor: 'pointer', whiteSpace: 'nowrap' }}>
                      {done ? 'Completed' : 'Mark done'}
                    </button>
                  </div>
                  {playing && lesson.video_url && (
                    <div style={{ padding: isMobile ? '0 16px 16px' : '0 26px 22px' }}>
                      <LessonVideo lessonId={lesson.id} isMobile={isMobile} />
                    </div>
                  )}
                </div>
              )
            })}
          </div>
  )

  const pathCourses = trackCourses(track)

  return (
    <div style={{ padding: isMobile ? '20px 16px' : '40px 48px', background: bg, minHeight: '100vh', boxSizing: 'border-box', width: '100%', maxWidth: '100%', minWidth: 0 }}>

      {/* Header */}
      <div style={{ display: 'flex', alignItems: isMobile ? 'flex-start' : 'flex-end', justifyContent: 'space-between', gap: '20px', flexDirection: isMobile ? 'column' : 'row', marginBottom: isMobile ? '20px' : '32px' }}>
        <div style={{ minWidth: 0, flex: 1 }}>
          <div style={{ ...eyebrow, marginBottom: '10px' }}><div style={{ width: '24px', height: '1px', background: accent }} />Courses</div>
          <h1 style={{ fontFamily: 'var(--font-playfair)', fontSize: isMobile ? '28px' : '40px', fontWeight: 700, color: textPrimary, letterSpacing: isMobile ? '-1px' : '-1.5px', lineHeight: 1, marginBottom: '10px' }}>Your Learning Path.</h1>
          <p style={{ fontFamily: 'var(--font-inter)', fontSize: '13px', color: textMuted, margin: 0, maxWidth: '520px', lineHeight: 1.6 }}>Learn the technical side through the approach that suits you, then build the mindset and habits every member follows.</p>
        </div>
        {!loading && (
          <div style={{ ...card, padding: '16px 20px', width: isMobile ? '100%' : '300px', flexShrink: 0, boxSizing: 'border-box' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '8px' }}>
              <span style={label}>Your progress</span>
              <span className="fc-num" style={{ fontFamily: 'var(--font-inter)', fontSize: '20px', fontWeight: 700, color: textPrimary }}>{overall.pct}%</span>
            </div>
            <ProgressBar pct={overall.pct} color={accent} track={barTrack} height={5} />
            <div style={{ fontFamily: 'var(--font-inter)', fontSize: '11px', color: textMuted, marginTop: '8px' }}>
              {overall.total === 0
                ? 'Lessons are being recorded and will appear here.'
                : <><strong style={{ color: textPrimary, fontWeight: 600 }}>{level.label}</strong> · {overall.done} of {overall.total} lessons · {level.next}</>}
            </div>
          </div>
        )}
      </div>

      {loading ? (
        <ListSkeleton dark={dark} rows={4} height={200} grid />
      ) : (
        <>
          {/* ── Technical lessons: choose a mentor ── */}
          <section style={{ marginBottom: isMobile ? '28px' : '40px' }}>
            <div style={{ marginBottom: '14px' }}>
              <div style={{ fontFamily: 'var(--font-playfair)', fontSize: isMobile ? '20px' : '24px', fontWeight: 700, color: textPrimary }}>Technical Lessons</div>
              <div style={{ fontFamily: 'var(--font-inter)', fontSize: '12px', color: textMuted, marginTop: '4px' }}>Two trading approaches, both open to you. Pick the one that fits how you trade, or follow both.</div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: isMobile ? 'minmax(0, 1fr)' : 'minmax(0, 1fr) minmax(0, 1fr)', gap: '12px', marginBottom: '16px' }}>
              {TRACKS.map(t => {
                const st = statsOf(trackCourses(t.key))
                const selected = track === t.key
                return (
                  <div key={t.key} role="button" tabIndex={0} onClick={() => chooseTrack(t.key)} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); chooseTrack(t.key) } }} style={{ boxSizing: 'border-box', minWidth: 0, cursor: 'pointer', textAlign: 'left', ...card, padding: isMobile ? '18px' : '22px 24px', border: `${selected ? '1.5px' : '0.5px'} solid ${selected ? '#2B5EA7' : cardBorder}`, background: selected ? (dark ? 'rgba(43,94,167,0.12)' : '#ffffff') : cardBg, position: 'relative' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '12px' }}>
                      <div style={{ width: '46px', height: '46px', borderRadius: '50%', background: '#0d1e36', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, boxShadow: selected ? '0 0 0 3px rgba(43,94,167,0.25)' : 'none' }}>
                        <span style={{ fontFamily: 'var(--font-playfair)', fontSize: '18px', fontWeight: 700, color: '#ffffff' }}>{t.name[0]}</span>
                      </div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ ...label, color: accent, marginBottom: '3px' }}>{t.name.split(' ')[0]}&apos;s approach</div>
                        <div style={{ fontFamily: 'var(--font-playfair)', fontSize: '18px', fontWeight: 700, color: textPrimary }}>{t.approach}</div>
                      </div>
                      {selected && <span style={{ fontFamily: 'var(--font-inter)', fontSize: '10px', fontWeight: 700, color: '#ffffff', background: '#2B5EA7', padding: '4px 10px', borderRadius: '20px', flexShrink: 0 }}>Viewing</span>}
                    </div>
                    <p style={{ fontFamily: 'var(--font-inter)', fontSize: '12px', color: textMuted, lineHeight: 1.6, margin: '0 0 14px' }}>{t.focus}</p>
                    {st.total > 0 ? (
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <div style={{ flex: 1 }}><ProgressBar pct={st.pct} color={accent} track={barTrack} /></div>
                        <span style={{ fontFamily: 'var(--font-inter)', fontSize: '11px', color: textMuted, whiteSpace: 'nowrap' }}>{st.done} of {st.total} lessons</span>
                      </div>
                    ) : (
                      <span style={{ fontFamily: 'var(--font-inter)', fontSize: '11px', color: textMuted }}>Lessons coming soon</span>
                    )}
                  </div>
                )
              })}
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {pathCourses.length === 0 ? (
                <div style={{ ...card, padding: isMobile ? '24px 18px' : '28px', textAlign: 'center' }}>
                  <div style={{ fontFamily: 'var(--font-playfair)', fontStyle: 'italic', fontSize: '16px', color: textPrimary, marginBottom: '4px' }}>{activeTrack.approach} lessons are coming soon.</div>
                  <div style={{ fontFamily: 'var(--font-inter)', fontSize: '12px', color: textMuted }}>New modules appear here as soon as they are published.</div>
                </div>
              ) : pathCourses.length === 1 ? (
                lessonsOf(pathCourses[0].id).length === 0 ? (
                  <div style={{ ...card, padding: isMobile ? '24px 18px' : '28px', textAlign: 'center' }}>
                    <div style={{ fontFamily: 'var(--font-playfair)', fontStyle: 'italic', fontSize: '16px', color: textPrimary, marginBottom: '4px' }}>{activeTrack.approach} lessons are coming soon.</div>
                    <div style={{ fontFamily: 'var(--font-inter)', fontSize: '12px', color: textMuted }}>New lessons appear here as soon as they are published.</div>
                  </div>
                ) : (
                  <div style={{ ...card, overflow: 'hidden' }}>{renderLessons(lessonsOf(pathCourses[0].id), false)}</div>
                )
              ) : pathCourses.map((c, i) => renderModule(c, i))}
            </div>
          </section>

          {/* ── Shared curriculum ── */}
          {sharedCourses.length > 0 && (
            <section>
              <div style={{ marginBottom: '14px' }}>
                <div style={{ fontFamily: 'var(--font-playfair)', fontSize: isMobile ? '20px' : '24px', fontWeight: 700, color: textPrimary }}>Core Curriculum</div>
                <div style={{ fontFamily: 'var(--font-inter)', fontSize: '12px', color: textMuted, marginTop: '4px' }}>Mindset, journaling and live reviews, shared by every member.</div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {sharedCourses.map((c, i) => renderModule(c, i))}
              </div>
            </section>
          )}
        </>
      )}
    </div>
  )
}
