import { NextResponse } from 'next/server'
import { getAdmin, listAllUsers, unauthorized } from '@/lib/server'

export async function GET(request: Request) {
  if (!await getAdmin(request)) return unauthorized()
  try {
    const users = await listAllUsers()
    return NextResponse.json({ users: users.map(u => ({ id: u.id, email: u.email, last_sign_in_at: u.last_sign_in_at, created_at: u.created_at })) })
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 })
  }
}
