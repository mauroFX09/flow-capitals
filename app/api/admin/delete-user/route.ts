import { NextResponse } from 'next/server'
import { getAdmin, supabaseAdmin, unauthorized } from '@/lib/server'

export async function DELETE(request: Request) {
  const admin = await getAdmin(request)
  if (!admin) return unauthorized()
  const { memberId } = await request.json()
  if (!memberId) return NextResponse.json({ error: 'Missing memberId' }, { status: 400 })
  if (memberId === admin.user.id) return NextResponse.json({ error: 'You cannot delete your own account' }, { status: 400 })
  const { error } = await supabaseAdmin.auth.admin.deleteUser(memberId)
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  await supabaseAdmin.from('profiles').delete().eq('id', memberId)
  return NextResponse.json({ success: true })
}
