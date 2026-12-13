import { supabase } from '@/lib/supabase'

// ── Weekly calls ──
// Flow Capitals runs two calls every week, each given by Mauro or Oliwier:
//   • the Weekly Prep Call, on the weekend (Saturday or Sunday)
//   • the Group Call, somewhere between Friday and Sunday
// Admins pick the host, day and start time in Admin → Schedule.

export type CallKind = 'prep' | 'group'

export type WeeklyCall = {
  kind: CallKind
  active: boolean
  host: string | null
  day: number | null // 0 = Monday … 6 = Sunday
  start_time: string | null // "19:00"
  timezone: string | null
  description: string | null
  discord_url: string | null
}

export const CALL_KINDS: Record<CallKind, { label: string; days: number[]; window: string; defaultDescription: string }> = {
  prep: { label: 'Weekly Prep Call', days: [5, 6], window: 'Saturday or Sunday', defaultDescription: 'Prep for the trading week ahead: levels, news and the plan.' },
  group: { label: 'Group Call', days: [4, 5, 6], window: 'Friday to Sunday', defaultDescription: 'Live group call: markets, trades and Q&A.' },
}

export const CALL_ORDER: CallKind[] = ['prep', 'group']

// Who can host a call
export const HOSTS = ['Mauro', 'Oliwier']

// Session types for special dates (one-off changes on a single date)
export const SPECIAL_DATE = 'Special Date'
export const SESSION_TYPES = ['Weekly Prep Call', 'Group Call', SPECIAL_DATE, 'No Session']

// Old weekly table (before 2026-12-13). Only used if weekly_calls does not exist yet.
export type ScheduleRow = {
  id: string | number
  day: number
  session_type: string
  description: string | null
  discord_url: string | null
  start_time?: string | null
  timezone?: string | null
}

export type ScheduleOverride = {
  id: string
  date: string // "2026-12-17"
  session_type: string
  description: string | null
  discord_url: string | null
  start_time: string | null
  timezone: string | null
  host?: string | null
}

// What a member sees for one session
export type Session = {
  session_type: string
  description: string | null
  discord_url: string | null
  start_time?: string | null
  timezone?: string | null
  host?: string | null
}

export const DEFAULT_TIMEZONE = 'Europe/Brussels'
export const TIMEZONES = [
  { value: 'Europe/Brussels', label: 'Brussels (CET)' },
  { value: 'Europe/London', label: 'London (UK)' },
  { value: 'America/New_York', label: 'New York (ET)' },
  { value: 'UTC', label: 'UTC' },
]

export const DAY_LABELS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']

export function isRestType(type?: string | null) {
  const t = (type || '').toLowerCase()
  return !t || t.includes('rest') || t.includes('no session')
}

// Headline for a session. A special date shows its own description (e.g. "FOMC live session").
export function sessionTitle(s?: Session | null) {
  if (!s) return ''
  if (s.session_type === SPECIAL_DATE) return s.description || 'Special session'
  return s.session_type
}

// The line under the headline: the description, unless it is already the headline.
export function sessionDetail(s?: Session | null) {
  if (!s || s.session_type === SPECIAL_DATE) return ''
  return s.description || ''
}

// "YYYY-MM-DD" for a date in the viewer's own calendar
export function localDateKey(d = new Date()) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

function addDays(d: Date, n: number) {
  const x = new Date(d)
  x.setDate(x.getDate() + n)
  return x
}

// Offset (ms) of a time zone from UTC at a given instant
function zoneOffset(timeZone: string, utcMs: number) {
  const parts = new Intl.DateTimeFormat('en-US', { timeZone, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' }).formatToParts(new Date(utcMs))
  const get = (t: string) => Number(parts.find(p => p.type === t)?.value)
  return Date.UTC(get('year'), get('month') - 1, get('day'), get('hour'), get('minute'), get('second')) - utcMs
}

// The real moment of "HH:MM in <zone> on <date>"
export function sessionInstant(startTime: string, timeZone: string, date = new Date()): Date | null {
  const m = /^(\d{1,2}):(\d{2})/.exec(startTime || '')
  if (!m) return null
  try {
    const wall = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate(), Number(m[1]), Number(m[2]))
    let utc = wall - zoneOffset(timeZone, wall)
    utc = wall - zoneOffset(timeZone, utc)
    return new Date(utc)
  } catch {
    return null
  }
}

// "19:00 Brussels time" plus the viewer's own time when it differs, e.g. "19:00 Brussels time · 18:00 your time"
export function sessionTimeLabel(startTime?: string | null, timeZone?: string | null, date = new Date()) {
  if (!startTime) return ''
  const hhmm = startTime.slice(0, 5)
  const zone = timeZone || DEFAULT_TIMEZONE
  const zoneName = (TIMEZONES.find(z => z.value === zone)?.label || zone).split(' (')[0]
  const base = `${hhmm} ${zoneName === 'UTC' ? 'UTC' : zoneName + ' time'}`
  const at = sessionInstant(hhmm, zone, date)
  if (!at) return base
  const mine = at.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })
  return mine === hhmm ? base : `${base} · ${mine} your time`
}

export function callToSession(c: WeeklyCall): Session {
  return {
    session_type: CALL_KINDS[c.kind]?.label || c.kind,
    description: c.description || CALL_KINDS[c.kind]?.defaultDescription || null,
    discord_url: c.discord_url,
    start_time: c.start_time,
    timezone: c.timezone,
    host: c.host,
  }
}

export type MemberSchedule = {
  today: Session | null                      // what is on today (null = nothing planned)
  next: (Session & { date: Date }) | null    // the next call after today, within a week
}

// Today's session and the next call, for the member homepage.
// A special date wins over the weekly calls on that date.
export async function loadMemberSchedule(now = new Date()): Promise<MemberSchedule> {
  const [callsRes, ovRes] = await Promise.all([
    supabase.from('weekly_calls').select('*'),
    supabase.from('schedule_overrides').select('*').gte('date', localDateKey(now)).lte('date', localDateKey(addDays(now, 7))),
  ])
  const overrides = (ovRes.error ? [] : ovRes.data || []) as ScheduleOverride[]
  const calls = callsRes.error ? null : ((callsRes.data || []) as WeeklyCall[])

  // Fallback while weekly_calls has not been created yet
  let legacy: ScheduleRow[] = []
  if (!calls) {
    const { data } = await supabase.from('weekly_schedule').select('*')
    legacy = (data || []) as ScheduleRow[]
  }

  function sessionsOn(d: Date): Session[] {
    const ov = overrides.find(o => o.date === localDateKey(d))
    if (ov) return [ov]
    const idx = (d.getDay() + 6) % 7
    if (calls) {
      return calls
        .filter(c => c.active && c.day === idx)
        .map(callToSession)
        .sort((a, b) => (a.start_time || '').localeCompare(b.start_time || ''))
    }
    const row = legacy.find(r => r.day === idx)
    return row ? [row] : []
  }

  // Today: if two calls fall on the same day, show the one that has not finished yet (2h after start).
  const todayAll = sessionsOn(now)
  const todayLive = todayAll.filter(s => !isRestType(s.session_type))
  let today: Session | null = todayAll[0] || null
  if (todayLive.length) {
    today = todayLive.find(s => {
      const at = s.start_time ? sessionInstant(s.start_time.slice(0, 5), s.timezone || DEFAULT_TIMEZONE, now) : null
      return !at || at.getTime() + 2 * 60 * 60 * 1000 > now.getTime()
    }) || todayLive[todayLive.length - 1]
  }

  let next: MemberSchedule['next'] = null
  for (let i = 1; i <= 7 && !next; i++) {
    const d = addDays(now, i)
    const s = sessionsOn(d).find(x => !isRestType(x.session_type))
    if (s) next = { ...s, date: d }
  }

  return { today, next }
}

// Kept for older code: today's session only.
export async function loadTodaySession(): Promise<Session | null> {
  return (await loadMemberSchedule()).today
}
