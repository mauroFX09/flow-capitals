import { NextResponse } from 'next/server'
import { Resend } from 'resend'
import { EMAIL_FROM, SITE_URL, escapeHtml, findUserByEmail, generatePassword, getAdmin, supabaseAdmin, unauthorized } from '@/lib/server'

const resend = new Resend(process.env.RESEND_API_KEY)

export async function POST(request: Request) {
  if (!await getAdmin(request)) return unauthorized()
  const { email } = await request.json()
  if (!email) return NextResponse.json({ error: 'Missing email' }, { status: 400 })

  let target
  try {
    target = await findUserByEmail(email)
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 })
  }
  if (!target) return NextResponse.json({ error: 'User not found' }, { status: 404 })

  const newPassword = generatePassword()
  const { error } = await supabaseAdmin.auth.admin.updateUserById(target.id, { password: newPassword })
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  const { data: profile } = await supabaseAdmin.from('profiles').select('full_name').eq('id', target.id).single()

  const { error: emailError } = await resend.emails.send({
    from: EMAIL_FROM,
    to: target.email!,
    subject: 'Your password has been reset',
    html: `
      <div style="font-family: Inter, sans-serif; max-width: 560px; margin: 0 auto; padding: 40px 24px;">
        <span style="font-size: 11px; letter-spacing: 0.12em; text-transform: uppercase; color: #2B5EA7;">Flow Capitals</span>
        <h1 style="font-size: 22px; font-weight: 700; color: #1a1a1a; margin: 16px 0;">Password Reset</h1>
        <p style="font-size: 15px; color: #555; line-height: 1.7;">Hi ${escapeHtml(profile?.full_name ?? '')},</p>
        <p style="font-size: 15px; color: #555; line-height: 1.7;">Your password has been reset. Here are your new login details:</p>
        <div style="background: #f7f7f7; border-radius: 10px; padding: 16px 20px; margin: 24px 0;">
          <p style="margin: 0; font-size: 13px; color: #888;">Email</p>
          <p style="margin: 4px 0 12px; font-size: 15px; font-weight: 600; color: #1a1a1a;">${escapeHtml(target.email)}</p>
          <p style="margin: 0; font-size: 13px; color: #888;">Temporary password</p>
          <p style="margin: 4px 0 0; font-size: 15px; font-weight: 600; color: #1a1a1a;">${escapeHtml(newPassword)}</p>
        </div>
        <p style="font-size: 13px; color: #555; line-height: 1.7;">Please change this password under Profile after you log in.</p>
        <a href="${SITE_URL}/login" style="display: inline-block; background: #2B5EA7; color: #fff; padding: 12px 24px; border-radius: 10px; text-decoration: none; font-size: 14px; font-weight: 600;">Login Now →</a>
        <p style="font-size: 11px; color: #aaa; margin-top: 40px;">Flow Capitals · If you didn't request this, contact us immediately.</p>
      </div>
    `,
  })

  return NextResponse.json({ newPassword, emailSent: !emailError, emailError: emailError?.message })
}
