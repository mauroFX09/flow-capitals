import { NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/server'

const SUBJECTS = ['membership', 'premium', 'technical', 'other']

// Simple per-server limit so one visitor cannot flood the inbox: 5 messages per 10 minutes per IP.
const recent = new Map<string, number[]>()
function tooMany(ip: string) {
  const now = Date.now()
  const list = (recent.get(ip) ?? []).filter(t => now - t < 10 * 60 * 1000)
  list.push(now)
  recent.set(ip, list)
  return list.length > 5
}

export async function POST(request: Request) {
  let body: Record<string, unknown>
  try { body = await request.json() } catch { return NextResponse.json({ error: 'Invalid request' }, { status: 400 }) }

  // Hidden "website" field: real people leave it empty, spam bots fill it in.
  if (body.website) return NextResponse.json({ ok: true })

  const name = String(body.name ?? '').trim().slice(0, 120)
  const email = String(body.email ?? '').trim().toLowerCase().slice(0, 200)
  const message = String(body.message ?? '').trim().slice(0, 5000)
  const subject = typeof body.subject === 'string' && SUBJECTS.includes(body.subject) ? body.subject : 'other'

  if (!name || !message) return NextResponse.json({ error: 'Please fill in your name and message.' }, { status: 400 })
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return NextResponse.json({ error: 'Please enter a valid email address.' }, { status: 400 })

  const ip = request.headers.get('x-forwarded-for')?.split(',')[0].trim() || 'unknown'
  if (tooMany(ip)) return NextResponse.json({ error: 'Too many messages. Please try again in a few minutes.' }, { status: 429 })

  const { error } = await supabaseAdmin.from('contact_messages').insert({ name, email, subject, message })
  if (error) return NextResponse.json({ error: 'Your message could not be sent. Please try again later.' }, { status: 500 })
  return NextResponse.json({ ok: true })
}
