import { NextResponse } from 'next/server'
import { forbidden, getCaller, isPremiumRole, supabaseAdmin, unauthorized } from '@/lib/server'

// Returns a 2-hour link to a lesson video, for Premium members and admins only.
export async function GET(request: Request) {
  const caller = await getCaller(request)
  if (!caller) return unauthorized()
  if (!isPremiumRole(caller.role)) return forbidden()

  const lessonId = new URL(request.url).searchParams.get('lessonId')
  if (!lessonId) return NextResponse.json({ error: 'Missing lessonId' }, { status: 400 })

  const { data: lesson } = await supabaseAdmin.from('lessons').select('video_url').eq('id', lessonId).single()
  const stored = lesson?.video_url
  if (!stored) return NextResponse.json({ error: 'No video' }, { status: 404 })

  // Old lessons store the full public link, new ones store only the file path.
  let path = stored
  if (stored.includes('/course-videos/')) path = decodeURIComponent(stored.split('/course-videos/')[1].split('?')[0])
  else if (/^https?:\/\//.test(stored)) return NextResponse.json({ url: stored }) // external video (e.g. Vimeo)

  const { data, error } = await supabaseAdmin.storage.from('course-videos').createSignedUrl(path, 60 * 60 * 2)
  if (error || !data) return NextResponse.json({ error: error?.message ?? 'Could not sign video' }, { status: 500 })
  return NextResponse.json({ url: data.signedUrl })
}
