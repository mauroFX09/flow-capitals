import { NextResponse } from 'next/server'
import { getAdmin, supabaseAdmin, unauthorized } from '@/lib/server'

export async function POST(request: Request) {
  if (!await getAdmin(request)) return unauthorized()
  const { path } = await request.json()
  if (!path || typeof path !== 'string' || path.includes('..')) return NextResponse.json({ error: 'Invalid path' }, { status: 400 })
  const { data, error } = await supabaseAdmin.storage.from('course-videos').createSignedUploadUrl(path)
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ signedUrl: data.signedUrl, token: data.token, path: data.path })
}
