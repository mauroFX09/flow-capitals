// All money in the app is shown in US dollars with thousands separators, e.g. $1,913 or +$1,913.
// sign: show + for gains and - for losses. decimals: digits after the point. compact: $1.9k for 1,000 and up.
export function usd(value: number | null | undefined, opts: { sign?: boolean; decimals?: number; compact?: boolean } = {}) {
  const n = Number(value ?? 0)
  if (!isFinite(n)) return '—'
  const { sign = false, decimals = 0, compact = false } = opts
  const abs = Math.abs(n)
  const body = compact && abs >= 1000
    ? `${(abs / 1000).toLocaleString('en-US', { maximumFractionDigits: 1 })}k`
    : abs.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })
  const prefix = n < 0 ? '-' : sign && n > 0 ? '+' : ''
  return `${prefix}$${body}`
}
