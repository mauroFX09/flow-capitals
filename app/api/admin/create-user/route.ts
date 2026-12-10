import { NextResponse } from 'next/server'
import { Resend } from 'resend'
import { EMAIL_FROM, SITE_URL, escapeHtml, findUserByEmail, generatePassword, getAdmin, supabaseAdmin, unauthorized } from '@/lib/server'

const resend = new Resend(process.env.RESEND_API_KEY)
const ROLES = ['standard', 'premium', 'admin']

export async function POST(request: Request) {
  if (!await getAdmin(request)) return unauthorized()
  const body = await request.json()
  const email = String(body.email ?? '').trim().toLowerCase()
  const full_name = String(body.full_name ?? '').trim()
  const role = ROLES.includes(body.role) ? body.role : 'standard'
  const password = typeof body.password === 'string' && body.password.length >= 8 ? body.password : generatePassword()
  if (!email || !email.includes('@')) return NextResponse.json({ error: 'Invalid email' }, { status: 400 })

  let userId: string
  try {
    const found = await findUserByEmail(email)
    if (found) {
      const { error } = await supabaseAdmin.auth.admin.updateUserById(found.id, { password })
      if (error) return NextResponse.json({ error: error.message }, { status: 500 })
      userId = found.id
    } else {
      const { data, error } = await supabaseAdmin.auth.admin.createUser({
        email, password, email_confirm: true,
        user_metadata: { full_name },
      })
      if (error) return NextResponse.json({ error: error.message }, { status: 500 })
      userId = data.user.id
    }
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 })
  }

  const { error: profileError } = await supabaseAdmin.from('profiles').upsert({ id: userId, email, full_name, role }, { onConflict: 'id' })
  if (profileError) return NextResponse.json({ error: profileError.message }, { status: 500 })

  const { error: emailError } = await resend.emails.send({
    from: EMAIL_FROM,
    to: email,
    subject: 'Welcome to Flow Capitals',
    html: `
      <div style="font-family: Inter, sans-serif; max-width: 560px; margin: 0 auto; padding: 40px 24px;">
        <span style="font-size: 11px; letter-spacing: 0.12em; text-transform: uppercase; color: #2B5EA7;">Flow Capitals</span>
        <h1 style="font-size: 22px; font-weight: 700; color: #1a1a1a; margin: 16px 0;">Welcome, ${escapeHtml(full_name)}.</h1>
        <p style="font-size: 15px; color: #555; line-height: 1.7;">Your account has been created. Here are your login details:</p>
        <div style="background: #f7f7f7; border-radius: 10px; padding: 16px 20px; margin: 24px 0;">
          <p style="margin: 0; font-size: 13px; color: #888;">Email</p>
          <p style="margin: 4px 0 12px; font-size: 15px; font-weight: 600; color: #1a1a1a;">${escapeHtml(email)}</p>
          <p style="margin: 0; font-size: 13px; color: #888;">Temporary password</p>
          <p style="margin: 4px 0 12px; font-size: 15px; font-weight: 600; color: #1a1a1a;">${escapeHtml(password)}</p>
          <p style="margin: 0; font-size: 13px; color: #888;">Membership</p>
          <p style="margin: 4px 0 0; font-size: 15px; font-weight: 600; color: #2B5EA7; text-transform: capitalize;">${escapeHtml(role)}</p>
        </div>
        <p style="font-size: 13px; color: #555; line-height: 1.7;">Please change this password under Profile after your first login.</p>
        <a href="${SITE_URL}/login" style="display: inline-block; background: #2B5EA7; color: #fff; padding: 12px 24px; border-radius: 10px; text-decoration: none; font-size: 14px; font-weight: 600;">Access Your Account →</a>
        <p style="font-size: 11px; color: #aaa; margin-top: 40px;">Flow Capitals · Welcome to the community.</p>
      </div>
    `,
  })

  return NextResponse.json({ userId, email, full_name, role, password, emailSent: !emailError, emailError: emailError?.message })
}
