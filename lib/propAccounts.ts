import { supabase } from '@/lib/supabase'

export type PropAccount = {
  id: string
  user_id: string
  firm: string
  size: number | null
  phase: string | null
  created_at?: string
}

export const PROP_PHASES = ['Phase 1', 'Phase 2', 'Funded'] as const

// "$100K", "$50K", "$2.5K"
export function sizeLabel(size: number | null | undefined) {
  if (!size) return ''
  if (size >= 1000) return `$${Number((size / 1000).toFixed(1)).toString()}K`
  return `$${size}`
}

// The name used in the Trade Log "Account" field, e.g. "FTMO $100K"
export function accountName(a: Pick<PropAccount, 'firm' | 'size'>) {
  return [a.firm.trim(), sizeLabel(a.size)].filter(Boolean).join(' ')
}

// Returns [] (not an error) when the prop_accounts table does not exist yet.
export async function loadPropAccounts(userId: string): Promise<{ accounts: PropAccount[]; available: boolean }> {
  const { data, error } = await supabase.from('prop_accounts').select('*').eq('user_id', userId).order('created_at')
  if (error) return { accounts: [], available: false }
  return { accounts: (data || []) as PropAccount[], available: true }
}
