import { NextResponse } from 'next/server'

// Disabled: this route let anyone send emails through the Flow Capitals account.
// Welcome and reset emails are now sent by /api/admin/create-user and /api/admin/reset-password (admin only).
// This file can be deleted.
export async function POST() {
  return NextResponse.json({ error: 'Not found' }, { status: 404 })
}
