import { NextResponse } from 'next/server'
import { Resend } from 'resend'
import { EMAIL_FROM, SITE_URL, escapeHtml, getAdmin, supabaseAdmin, unauthorized } from '@/lib/server'

const resend = new Resend(process.env.RESEND_API_KEY)

export async function POST(request: Request) {
  if (!await getAdmin(request)) return unauthorized()
  const { memberId, name } = await request.json()
  if (!memberId) return NextResponse.json({ error: 'Missing memberId' }, { status: 400 })
  await supabaseAdmin.from('profiles').update({ active_session_token: null }).eq('id', memberId)

  const { data: profile } = await supabaseAdmin.from('profiles').select('email, full_name').eq('id', memberId).single()

  if (profile?.email) {
    await resend.emails.send({
      from: EMAIL_FROM,
      to: profile.email,
      subject: 'Your session has been reset',
      html: `
        <div style="font-family: Inter, sans-serif; max-width: 560px; margin: 0 auto; padding: 40px 24px;">
          <span style="font-size: 11px; letter-spacing: 0.12em; text-transform: uppercase; color: #2B5EA7;">Flow Capitals</span>
          <h1 style="font-size: 22px; font-weight: 700; color: #1a1a1a; margin: 16px 0;">Session Reset</h1>
          <p style="font-size: 15px; color: #555; line-height: 1.7;">Hi ${escapeHtml(profile.full_name ?? name)},</p>
          <p style="font-size: 15px; color: #555; line-height: 1.7;">Your session has been reset. You can now log in on your device.</p>
          <a href="${SITE_URL}/login" style="display: inline-block; background: #2B5EA7; color: #fff; padding: 12px 24px; border-radius: 10px; text-decoration: none; font-size: 14px; font-weight: 600;">Login Now →</a>
          <p style="font-size: 11px; color: #aaa; margin-top: 40px;">Flow Capitals · If you didn't request this, contact us immediately.</p>
        </div>
      `,
    })
  }

  return NextResponse.json({ success: true, name })
}
