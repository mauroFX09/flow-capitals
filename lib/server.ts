// Server-only helpers. Never import this file from a 'use client' component:
// it uses the Supabase service key, which must never reach the browser.
import { createClient, type User } from '@supabase/supabase-js'
import { randomInt } from 'crypto'
import { NextResponse } from 'next/server'

export const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_KEY!,
  { auth: { persistSession: false, autoRefreshToken: false } }
)

export type Caller = { user: User; role: string }

// Reads the "Authorization: Bearer <token>" header and returns the logged-in user and their role.
export async function getCaller(request: Request): Promise<Caller | null> {
  const token = request.headers.get('Authorization')?.replace('Bearer ', '').trim()
  if (!token) return null
  const { data, error } = await supabaseAdmin.auth.getUser(token)
  if (error || !data.user) return null
  const { data: profile } = await supabaseAdmin.from('profiles').select('role').eq('id', data.user.id).single()
  return { user: data.user, role: profile?.role ?? 'standard' }
}

// Returns the caller if they are an admin, otherwise null.
export async function getAdmin(request: Request): Promise<Caller | null> {
  const caller = await getCaller(request)
  return caller && caller.role === 'admin' ? caller : null
}

export function isPremiumRole(role: string) {
  return role === 'premium' || role === 'admin'
}

export const unauthorized = () => NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
export const forbidden = () => NextResponse.json({ error: 'Forbidden' }, { status: 403 })

// Finds an auth user by email, looking through every page of users (not just the first 50).
export async function findUserByEmail(email: string): Promise<User | null> {
  const target = email.trim().toLowerCase()
  for (let page = 1; page <= 100; page++) {
    const { data, error } = await supabaseAdmin.auth.admin.listUsers({ page, perPage: 1000 })
    if (error) throw error
    const found = data.users.find(u => u.email?.toLowerCase() === target)
    if (found) return found
    if (data.users.length < 1000) return null
  }
  return null
}

// Lists every auth user (all pages).
export async function listAllUsers(): Promise<User[]> {
  const all: User[] = []
  for (let page = 1; page <= 100; page++) {
    const { data, error } = await supabaseAdmin.auth.admin.listUsers({ page, perPage: 1000 })
    if (error) throw error
    all.push(...data.users)
    if (data.users.length < 1000) break
  }
  return all
}

// Strong random password from a crypto-secure generator, e.g. "FC-k7Qm-2xPa-9TzR".
export function generatePassword() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789'
  const group = () => Array.from({ length: 4 }, () => chars[randomInt(chars.length)]).join('')
  return `FC-${group()}-${group()}-${group()}`
}

// Escapes text before putting it inside an email's HTML.
export function escapeHtml(value: unknown) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

// Sender address for all emails. Set RESEND_FROM in .env.local and Vercel once your domain is verified in Resend,
// e.g. RESEND_FROM="Flow Capitals <hello@yourdomain.com>".
export const EMAIL_FROM = process.env.RESEND_FROM || 'Flow Capitals <onboarding@resend.dev>'

export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://flow-capitals.vercel.app'
