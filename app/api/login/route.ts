import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { randomUUID } from 'crypto'
import { supabaseAdmin } from '@/lib/server'

// Logs a member in on the server so the one-device rule can't be skipped in the browser.
// Admins (Mauro, Oliwier) are exempt from the one-device rule.
export async function POST(request: Request) {
  const { email, password, deviceToken } = await request.json()
  if (!email || !password) return NextResponse.json({ error: 'Enter your email and password.' }, { status: 400 })

  const authClient = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false },
  })
  const { data, error } = await authClient.auth.signInWithPassword({ email, password })
  if (error || !data.session) return NextResponse.json({ error: error?.message ?? 'Invalid login credentials' }, { status: 401 })

  const userId = data.user.id
  const { data: profile } = await supabaseAdmin.from('profiles').select('role, active_session_token').eq('id', userId).single()

  let token: string | null = typeof deviceToken === 'string' && deviceToken ? deviceToken : null
  if (profile?.role !== 'admin') {
    if (profile?.active_session_token && profile.active_session_token !== token) {
      await authClient.auth.signOut()
      return NextResponse.json(
        { error: 'This account is already active on another device. Contact Mauro to get access on this device.' },
        { status: 403 }
      )
    }
    token = profile?.active_session_token || randomUUID()
    await supabaseAdmin.from('profiles').update({ active_session_token: token }).eq('id', userId)
  }

  return NextResponse.json({
    access_token: data.session.access_token,
    refresh_token: data.session.refresh_token,
    deviceToken: token,
  })
}
