import { NextResponse } from 'next/server'
import { Resend } from 'resend'
import { EMAIL_FROM, SITE_URL, escapeHtml, getAdmin, supabaseAdmin, unauthorized } from '@/lib/server'

const resend = new Resend(process.env.RESEND_API_KEY)

// Admin only: emails an announcement to every member.
export async function POST(request: Request) {
  if (!await getAdmin(request)) return unauthorized()
  const { subject, message } = await request.json()
  if (!subject || !message) return NextResponse.json({ error: 'Missing subject or message' }, { status: 400 })

  const { data: profiles, error } = await supabaseAdmin.from('profiles').select('email, full_name')
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  const recipients = (profiles ?? []).filter(p => p.email)
  const safeSubject = escapeHtml(subject)
  const safeMessage = escapeHtml(message).replace(/\n/g, '<br />')

  let sent = 0
  for (const profile of recipients) {
    const { error: sendError } = await resend.emails.send({
      from: EMAIL_FROM,
      to: profile.email,
      subject: String(subject).slice(0, 200),
      html: `
        <div style="font-family: Inter, sans-serif; max-width: 560px; margin: 0 auto; padding: 40px 24px; background: #ffffff;">
          <div style="margin-bottom: 32px;">
            <span style="font-size: 11px; letter-spacing: 0.12em; text-transform: uppercase; color: #2B5EA7;">Flow Capitals</span>
          </div>
          <h1 style="font-size: 24px; font-weight: 700; color: #1a1a1a; margin: 0 0 16px;">${safeSubject}</h1>
          <p style="font-size: 15px; color: #555; line-height: 1.7; margin: 0 0 32px;">${safeMessage}</p>
          <a href="${SITE_URL}/dashboard" style="display: inline-block; background: #2B5EA7; color: #fff; padding: 12px 24px; border-radius: 10px; text-decoration: none; font-size: 14px; font-weight: 600;">Go to Dashboard →</a>
          <p style="font-size: 11px; color: #aaa; margin-top: 40px;">Flow Capitals · You're receiving this because you're a member.</p>
        </div>
      `,
    })
    if (!sendError) sent++
  }

  return NextResponse.json({ sent, total: recipients.length })
}
