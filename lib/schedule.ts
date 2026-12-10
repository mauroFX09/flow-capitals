import { supabase } from '@/lib/supabase'

export type ScheduleRow = {
  id: string | number
  day: number // 0 = Monday … 6 = Sunday
  session_type: string
  description: string | null
  discord_url: string | null
  start_time?: string | null // "19:00"
  timezone?: string | null   // IANA zone, e.g. "Europe/Brussels"
}

export type ScheduleOverride = {
  id: string
  date: string // "2026-12-17"
  session_type: string
  description: string | null
  discord_url: string | null
  start_time: string | null
  timezone: string | null
}

export const SESSION_TYPES = [
  'General Group Call',
  'Live Price Action Reading',
  'Weekly Review',
  'Sunday Market Breakdown',
  'Rest & Review',
  'No Session',
]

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

// "YYYY-MM-DD" for a date in the viewer's own calendar
export function localDateKey(d = new Date()) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

// Offset (ms) of a time zone from UTC at a given instant
function zoneOffset(timeZone: string, utcMs: number) {
  const parts = new Intl.DateTimeFormat('en-US', { timeZone, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' }).formatToParts(new Date(utcMs))
  const get = (t: string) => Number(parts.find(p => p.type === t)?.value)
  return Date.UTC(get('year'), get('month') - 1, get('day'), get('hour'), get('minute'), get('second')) - utcMs
}

// The real moment of "HH:MM in <zone> on <date>"
export function sessionInstant(startTime: string, timeZone: string, date = new Date()): Date | null {
  const m = /^(\d{1,2}):(\d{2})$/.exec(startTime || '')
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
  const zone = timeZone || DEFAULT_TIMEZONE
  const zoneName = (TIMEZONES.find(z => z.value === zone)?.label || zone).split(' (')[0]
  const base = `${startTime} ${zoneName === 'UTC' ? 'UTC' : zoneName + ' time'}`
  const at = sessionInstant(startTime, zone, date)
  if (!at) return base
  const mine = at.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })
  return mine === startTime ? base : `${base} · ${mine} your time`
}

// Today's session for members: a date override wins over the weekly schedule.
export async function loadTodaySession(): Promise<ScheduleRow | ScheduleOverride | null> {
  const now = new Date()
  const { data: override, error } = await supabase.from('schedule_overrides').select('*').eq('date', localDateKey(now)).maybeSingle()
  if (!error && override) return override as ScheduleOverride
  const dayIndex = (now.getDay() + 6) % 7
  const { data } = await supabase.from('weekly_schedule').select('*').eq('day', dayIndex).maybeSingle()
  return (data as ScheduleRow) || null
}
