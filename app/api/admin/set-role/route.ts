import { NextResponse } from 'next/server'
import { getAdmin, supabaseAdmin, unauthorized } from '@/lib/server'

const ROLES = ['standard', 'premium', 'admin']

export async function POST(request: Request) {
  const admin = await getAdmin(request)
  if (!admin) return unauthorized()
  const { memberId, role } = await request.json()
  if (!memberId || !ROLES.includes(role)) return NextResponse.json({ error: 'Invalid role' }, { status: 400 })
  if (memberId === admin.user.id && role !== 'admin') return NextResponse.json({ error: 'You cannot remove your own admin role' }, { status: 400 })
  const { error } = await supabaseAdmin.from('profiles').update({ role }).eq('id', memberId)
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ success: true })
}
