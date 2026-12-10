// Trading sessions, shared by the journal pages. Hours are in New York time, 24-hour format.
export const SESSION_LIST = [
  { key: 'london',  label: 'London',     hours: '02:00–05:00' },
  { key: 'ny',      label: 'New York',   hours: '07:00–11:00' },
  { key: 'asia',    label: 'Asia',       hours: '20:00–00:00' },
  { key: 'overlap', label: 'Overlap',    hours: null },
  { key: 'none',    label: 'No session', hours: null },
] as const

export const SESSION_TIMEZONE_LABEL = 'NY time'

// Older trades were saved as "newyork"; trades without a session count as "none".
export function normalizeSession(session: string | null | undefined): string {
  const s = (session ?? '').toLowerCase().replace(/\s+/g, '')
  if (!s) return 'none'
  if (s === 'newyork') return 'ny'
  return s
}

// Win rate the way most platforms show it: breakeven trades are left out.
export function winRateExBE(pnls: number[]): number {
  const wins = pnls.filter(p => p > 0).length
  const losses = pnls.filter(p => p < 0).length
  return wins + losses > 0 ? (wins / (wins + losses)) * 100 : 0
}
