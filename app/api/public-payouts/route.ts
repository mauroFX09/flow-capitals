import { NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/server'

// Public feed for the payout slideshow. Only posts an admin switched "On website",
// and only what a visitor may see: first name, amount (USD), type, screenshot and date.
export const revalidate = 300

export async function GET() {
  const { data: posts, error } = await supabaseAdmin
    .from('wall_posts')
    .select('id, user_id, amount, post_type, screenshot_url, created_at')
    .eq('on_website', true)
    .eq('is_public', true)
    .not('screenshot_url', 'is', null)
    .order('created_at', { ascending: false })
    .limit(30)
  if (error) return NextResponse.json({ payouts: [] })

  const ids = [...new Set((posts ?? []).map(p => p.user_id))]
  const names: Record<string, string> = {}
  if (ids.length) {
    const { data: profiles } = await supabaseAdmin.from('profiles').select('id, full_name').in('id', ids)
    profiles?.forEach(p => { names[p.id] = String(p.full_name || '').trim().split(/\s+/)[0] || 'Member' })
  }

  return NextResponse.json({
    payouts: (posts ?? []).map(p => ({
      id: p.id,
      name: names[p.user_id] || 'Member',
      amount: p.post_type === 'certificate' ? null : Number(p.amount) || 0,
      type: p.post_type === 'certificate' ? 'certificate' : 'payout',
      image: p.screenshot_url,
      date: p.created_at,
    })),
  })
}
