import { NextResponse } from 'next/server'
import { getCaller, unauthorized } from '@/lib/server'

const METAAPI_URL = 'https://mt-provisioning-api-v1.agiliumtrade.agiliumtrade.ai'

// Logged-in members only. The account is always linked to the caller, never to a userId sent by the browser.
export async function POST(request: Request) {
  const caller = await getCaller(request)
  if (!caller) return unauthorized()
  try {
    const { broker, server, login, password } = await request.json()
    if (!broker || !server || !login || !password) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    const res = await fetch(`${METAAPI_URL}/users/current/accounts`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'auth-token': process.env.METAAPI_TOKEN! },
      body: JSON.stringify({
        name: `${broker} ${login}`,
        login: String(login),
        password,
        server,
        platform: 'mt5',
        magic: 123,
        metadata: { userId: caller.user.id },
      }),
    })

    const data = await res.json()
    if (!res.ok) {
      return NextResponse.json({ error: `MetaApi ${res.status}: ${data.message || 'request failed'}` }, { status: 502 })
    }
    return NextResponse.json({ success: true, accountId: data.id })
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}
