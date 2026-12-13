'use client'
import { useEffect, useState, useRef } from 'react'
import { supabase } from '@/lib/supabase'
import { useRouter } from 'next/navigation'
import { useDarkMode } from '@/lib/hooks'
import { getTheme } from '@/lib/styles'
import { usd } from '@/lib/money'
import { CALL_KINDS, CALL_ORDER, CallKind, DAY_LABELS, DEFAULT_TIMEZONE, HOSTS, SESSION_TYPES, SPECIAL_DATE, TIMEZONES, ScheduleOverride, WeeklyCall, isRestType, localDateKey } from '@/lib/schedule'

const BRAND = '#2B5EA7'
const GREEN = '#22c55e'
const AMBER = '#f59e0b'
const RED = '#dc3232'
const SLATE = '#64748b'

type Member = {
  id: string
  full_name: string
  email: string
  role: string
  created_at: string
  last_sign_in_at?: string
}

type Course = {
  id: string
  title: string
  icon: string
  order_number: number
  track?: string | null
}

type Lesson = {
  id: string
  course_id: string
  title: string
  description: string
  video_url: string
  order_number: number
}

type WallPost = {
  id: string
  user_id: string
  screenshot_url: string | null
  amount: number
  caption: string | null
  is_public: boolean
  post_type?: string | null
  on_website?: boolean | null
  created_at: string
}

type CreatedMember = { full_name: string; email: string; password: string; role: string }

type Stats = {
  totalMembers: number
  premiumMembers: number
  standardMembers: number
  adminMembers: number
  totalTrades: number
  totalWallPosts: number
  privateWallPosts: number
}

type Pending = { type: 'member' | 'lesson' | 'wall' | 'password' | 'override' | 'message'; id: string }
type Tab = 'members' | 'content' | 'wall' | 'schedule' | 'messages'

type ContactMessage = { id: string; created_at: string; name: string; email: string; subject: string; message: string; handled: boolean }

const SUBJECT_LABELS: Record<string, string> = { membership: 'Membership & Pricing', premium: 'Premium Application', technical: 'Technical Support', other: 'Something Else' }

const EMPTY_OVERRIDE = { date: '', session_type: SPECIAL_DATE, host: '', start_time: '', timezone: DEFAULT_TIMEZONE, description: '', discord_url: '' }

// A readable temporary password, e.g. "Flow-7k3m-Q9xa"
function makePassword() {
  const chars = 'abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  const bytes = new Uint32Array(8)
  crypto.getRandomValues(bytes)
  const s = Array.from(bytes, b => chars[b % chars.length]).join('')
  return `Flow-${s.slice(0, 4)}-${s.slice(4)}`
}

function trackName(track?: string | null) {
  if (track === 'mauro') return "Mauro's approach"
  if (track === 'oliwier') return "Oliwier's approach"
  return 'Core curriculum'
}

function zoneShort(zone?: string | null) {
  return (TIMEZONES.find(z => z.value === zone)?.label || zone || '').split(' (')[0]
}

export default function AdminPage() {
  const router = useRouter()
  const dark = useDarkMode()
  const [authorized, setAuthorized] = useState(false)
  const [myId, setMyId] = useState('')
  const [activeTab, setActiveTab] = useState<Tab>('members')
  const [isMobile, setIsMobile] = useState(false)
  const [pending, setPending] = useState<Pending | null>(null)
  const [stats, setStats] = useState<Stats | null>(null)

  // Members
  const [members, setMembers] = useState<Member[]>([])
  const [membersLoading, setMembersLoading] = useState(true)
  const [memberSearch, setMemberSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState<'all' | 'premium' | 'standard' | 'admin'>('all')
  const [showMemberForm, setShowMemberForm] = useState(false)
  const [savingMember, setSavingMember] = useState(false)
  const [createdMember, setCreatedMember] = useState<CreatedMember | null>(null)
  const [memberError, setMemberError] = useState('')
  const [memberNotice, setMemberNotice] = useState('')
  const [copied, setCopied] = useState(false)
  const [memberForm, setMemberForm] = useState({ full_name: '', email: '', password: '', role: 'premium' as 'standard' | 'premium' })

  // Content
  const [courses, setCourses] = useState<Course[]>([])
  const [lessons, setLessons] = useState<Lesson[]>([])
  const [contentLoading, setContentLoading] = useState(true)
  const [showLessonForm, setShowLessonForm] = useState(false)
  const [savingLesson, setSavingLesson] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [uploadError, setUploadError] = useState('')
  const [editingLesson, setEditingLesson] = useState<Lesson | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)
  const [form, setForm] = useState({ course_id: '', title: '', description: '', order_number: '1', video_url: '' })

  // Wall
  const [wallPosts, setWallPosts] = useState<WallPost[]>([])
  const [wallLoading, setWallLoading] = useState(true)
  const [wallSearch, setWallSearch] = useState('')
  const [wallFilter, setWallFilter] = useState<'all' | 'public' | 'hidden'>('all')
  const [profileNames, setProfileNames] = useState<Record<string, string>>({})

  // Schedule
  const [calls, setCalls] = useState<WeeklyCall[]>([])
  const [callsAvailable, setCallsAvailable] = useState(true)
  const [scheduleLoading, setScheduleLoading] = useState(true)
  const [callEdits, setCallEdits] = useState<Partial<Record<CallKind, Partial<WeeklyCall>>>>({})
  const [scheduleSaving, setScheduleSaving] = useState(false)
  const [scheduleSaved, setScheduleSaved] = useState(false)
  const [scheduleError, setScheduleError] = useState('')
  const [overrides, setOverrides] = useState<ScheduleOverride[]>([])
  const [overridesAvailable, setOverridesAvailable] = useState(true)
  const [overrideForm, setOverrideForm] = useState(EMPTY_OVERRIDE)
  const [overrideError, setOverrideError] = useState('')
  const [savingOverride, setSavingOverride] = useState(false)

  // Messages (Contact form)
  const [messages, setMessages] = useState<ContactMessage[]>([])
  const [messagesLoading, setMessagesLoading] = useState(true)
  const [messagesAvailable, setMessagesAvailable] = useState(true)
  const [messageFilter, setMessageFilter] = useState<'open' | 'handled' | 'all'>('open')
  const [openMessage, setOpenMessage] = useState<string | null>(null)

  const { bg, cardBg, cardBorder, cardShadow, textPrimary, textMuted, accent, inputBg, inputBorder, tableBorder } = getTheme(dark)
  const card = { background: cardBg, border: `0.5px solid ${cardBorder}`, borderRadius: '16px', boxShadow: cardShadow }

  async function authHeaders() {
    const { data: { session } } = await supabase.auth.getSession()
    return { 'Content-Type': 'application/json', 'Authorization': `Bearer ${session?.access_token ?? ''}` }
  }

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 900)
    check()
    window.addEventListener('resize', check)
    return () => window.removeEventListener('resize', check)
  }, [])

  useEffect(() => {
    supabase.auth.getSession().then(async ({ data: { session } }) => {
      if (!session) { router.push('/login'); return }
      const { data: me } = await supabase.from('profiles').select('role').eq('id', session.user.id).single()
      if (me?.role !== 'admin') { router.push('/dashboard'); return }
      setMyId(session.user.id)
      setAuthorized(true)
      supabase.auth.startAutoRefresh()
      loadMembers()
      loadContent()
      loadStats()
      loadWall()
      loadSchedule()
      loadMessages()
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // ── Loaders ──
  async function loadStats() {
    const [{ data: profiles }, { count: trades }, { data: wall }] = await Promise.all([
      supabase.from('profiles').select('role'),
      supabase.from('trades').select('*', { count: 'exact', head: true }),
      supabase.from('wall_posts').select('is_public'),
    ])
    if (profiles) {
      setStats({
        totalMembers: profiles.length,
        premiumMembers: profiles.filter(p => p.role === 'premium').length,
        standardMembers: profiles.filter(p => p.role !== 'premium' && p.role !== 'admin').length,
        adminMembers: profiles.filter(p => p.role === 'admin').length,
        totalTrades: trades || 0,
        totalWallPosts: wall?.length || 0,
        privateWallPosts: wall?.filter(w => !w.is_public).length || 0,
      })
    }
  }

  async function loadMembers() {
    setMembersLoading(true)
    try {
      const res = await fetch('/api/admin/list-users', { headers: await authHeaders() })
      const { users } = await res.json()
      const { data: profiles } = await supabase.from('profiles').select('*').order('created_at', { ascending: false })
      if (profiles) {
        setMembers(profiles.map((p: Member) => ({ ...p, last_sign_in_at: (users || []).find((u: { id: string; last_sign_in_at?: string }) => u.id === p.id)?.last_sign_in_at })))
      }
    } catch { /* keep the old list */ }
    setMembersLoading(false)
  }

  async function loadContent() {
    setContentLoading(true)
    const [{ data: c }, { data: l }] = await Promise.all([
      supabase.from('courses').select('*').order('order_number'),
      supabase.from('lessons').select('*').order('order_number'),
    ])
    if (c) setCourses(c)
    if (l) setLessons(l)
    if (c && c.length > 0) setForm(f => (f.course_id ? f : { ...f, course_id: c[0].id }))
    setContentLoading(false)
  }

  async function loadMessages() {
    setMessagesLoading(true)
    const { data, error } = await supabase.from('contact_messages').select('*').order('created_at', { ascending: false })
    if (error) setMessagesAvailable(false)
    else { setMessagesAvailable(true); setMessages(data || []) }
    setMessagesLoading(false)
  }

  async function toggleMessageHandled(m: ContactMessage) {
    const { error } = await supabase.from('contact_messages').update({ handled: !m.handled }).eq('id', m.id)
    if (!error) setMessages(prev => prev.map(x => x.id === m.id ? { ...x, handled: !m.handled } : x))
  }

  async function deleteMessage(id: string) {
    const { error } = await supabase.from('contact_messages').delete().eq('id', id)
    if (!error) setMessages(prev => prev.filter(x => x.id !== id))
    setPending(null)
  }

  async function loadWall() {
    setWallLoading(true)
    const { data: posts } = await supabase.from('wall_posts').select('*').order('created_at', { ascending: false })
    if (posts) {
      setWallPosts(posts)
      const userIds = [...new Set(posts.map(p => p.user_id))]
      if (userIds.length > 0) {
        const { data: profiles } = await supabase.from('profiles').select('id, full_name').in('id', userIds)
        const map: Record<string, string> = {}
        profiles?.forEach(p => { map[p.id] = p.full_name || 'Member' })
        setProfileNames(map)
      }
    }
    setWallLoading(false)
  }

  async function loadSchedule() {
    setScheduleLoading(true)
    const [cr, ov] = await Promise.all([
      supabase.from('weekly_calls').select('*'),
      supabase.from('schedule_overrides').select('*').gte('date', localDateKey()).order('date'),
    ])
    setCallsAvailable(!cr.error)
    setCalls((cr.data || []) as WeeklyCall[])
    setOverridesAvailable(!ov.error)
    setOverrides((ov.data || []) as ScheduleOverride[])
    setScheduleLoading(false)
  }

  // ── Members ──
  async function changeRole(memberId: string, newRole: string) {
    setMemberError('')
    const res = await fetch('/api/admin/set-role', { method: 'POST', headers: await authHeaders(), body: JSON.stringify({ memberId, role: newRole }) })
    if (!res.ok) {
      const { error } = await res.json().catch(() => ({ error: 'Could not change plan' }))
      setMemberError(error || 'Could not change plan')
    }
    loadMembers()
    loadStats()
  }

  async function deleteMember(memberId: string) {
    setPending(null)
    setMemberError('')
    try {
      const res = await fetch('/api/admin/delete-user', { method: 'DELETE', headers: await authHeaders(), body: JSON.stringify({ memberId }) })
      if (!res.ok) { const data = await res.json(); setMemberError(data.error || 'Failed to delete member.'); return }
    } catch { setMemberError('Failed to delete member. Check your connection.'); return }
    loadMembers()
    loadStats()
  }

  async function resetSession(memberId: string, name: string) {
    setMemberError('')
    try {
      const res = await fetch('/api/admin/reset-session', { method: 'POST', headers: await authHeaders(), body: JSON.stringify({ memberId, name }) })
      if (!res.ok) { const data = await res.json(); setMemberError(data.error || 'Failed to reset device.'); return }
      setMemberNotice(`${name} can now log in on a new device.`)
      setTimeout(() => setMemberNotice(''), 6000)
    } catch { setMemberError('Failed to reset device. Check your connection.') }
  }

  async function resetPassword(email: string) {
    setPending(null)
    setMemberError('')
    try {
      const res = await fetch('/api/admin/reset-password', { method: 'POST', headers: await authHeaders(), body: JSON.stringify({ email }) })
      const data = await res.json()
      if (!res.ok) { setMemberError(data.error || 'Failed to reset password.'); return }
      if (data.newPassword) setMemberNotice(`New password for ${email}: ${data.newPassword}`)
    } catch { setMemberError('Failed to reset password. Check your connection.') }
  }

  async function createMember() {
    if (!memberForm.email || !memberForm.full_name || !memberForm.password) return
    setSavingMember(true)
    setMemberError('')
    setCreatedMember(null)
    try {
      const res = await fetch('/api/admin/create-user', { method: 'POST', headers: await authHeaders(), body: JSON.stringify(memberForm) })
      const data = await res.json()
      if (!res.ok) { setMemberError(data.error || 'Failed to create member.'); setSavingMember(false); return }
      setCreatedMember({ ...memberForm })
      setMemberForm({ full_name: '', email: '', password: '', role: 'premium' })
      setShowMemberForm(false)
      loadMembers()
      loadStats()
    } catch { setMemberError('Failed to create member.') }
    setSavingMember(false)
  }

  function copyCredentials() {
    if (!createdMember) return
    navigator.clipboard.writeText(`Welcome to Flow Capitals!\n\nEmail: ${createdMember.email}\nPassword: ${createdMember.password}\n\nLogin at: https://flow-capitals.vercel.app/login\n\nPlease change your password after your first login (Profile → Change password).`)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  // ── Content ──
  async function changeCourseTrack(courseId: string, track: string) {
    const { error } = await supabase.from('courses').update({ track: track || null }).eq('id', courseId)
    if (error) { alert('Could not save: ' + error.message); return }
    setCourses(cs => cs.map(c => c.id === courseId ? { ...c, track: track || null } : c))
  }

  function openNewLesson(courseId?: string) {
    const target = courseId || form.course_id || courses[0]?.id || ''
    const nextOrder = lessons.filter(l => l.course_id === target).length + 1
    setEditingLesson(null)
    setUploadError('')
    setForm({ course_id: target, title: '', description: '', video_url: '', order_number: String(nextOrder) })
    setShowLessonForm(true)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function startEdit(lesson: Lesson) {
    setEditingLesson(lesson)
    setUploadError('')
    setForm({ course_id: lesson.course_id, title: lesson.title, description: lesson.description || '', video_url: lesson.video_url || '', order_number: String(lesson.order_number) })
    setShowLessonForm(true)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  async function saveLesson() {
    if (!form.title || !form.course_id) return
    setSavingLesson(true)
    const values = { course_id: form.course_id, title: form.title, description: form.description, video_url: form.video_url, order_number: parseInt(form.order_number) || 1 }
    if (editingLesson) await supabase.from('lessons').update(values).eq('id', editingLesson.id)
    else await supabase.from('lessons').insert(values)
    setShowLessonForm(false)
    setEditingLesson(null)
    setSavingLesson(false)
    loadContent()
  }

  async function deleteLesson(id: string) {
    setPending(null)
    await supabase.from('lessons').delete().eq('id', id)
    loadContent()
  }

  async function moveLesson(lesson: Lesson, direction: 'up' | 'down', courseLessons: Lesson[]) {
    const idx = courseLessons.findIndex(l => l.id === lesson.id)
    const swap = courseLessons[direction === 'up' ? idx - 1 : idx + 1]
    if (!swap) return
    await Promise.all([
      supabase.from('lessons').update({ order_number: swap.order_number }).eq('id', lesson.id),
      supabase.from('lessons').update({ order_number: lesson.order_number }).eq('id', swap.id),
    ])
    loadContent()
  }

  async function uploadVideo(file: File) {
    setUploading(true)
    setUploadError('')
    const path = `${Date.now()}.${file.name.split('.').pop()}`
    const res = await fetch('/api/admin/upload-url', { method: 'POST', headers: await authHeaders(), body: JSON.stringify({ path }) })
    const { token, error: urlError } = await res.json()
    if (urlError) { setUploadError('Upload failed: ' + urlError); setUploading(false); return }
    const { error } = await supabase.storage.from('course-videos').uploadToSignedUrl(path, token, file)
    if (error) { setUploadError('Upload failed: ' + error.message); setUploading(false); return }
    // The bucket is private: store only the file path. Members get a short-lived link from /api/lesson-video.
    setForm(f => ({ ...f, video_url: path }))
    setUploading(false)
  }

  // ── Wall ──
  async function toggleWallPost(post: WallPost) {
    await supabase.from('wall_posts').update({ is_public: !post.is_public }).eq('id', post.id)
    loadWall()
    loadStats()
  }

  async function toggleOnWebsite(post: WallPost) {
    const { error } = await supabase.from('wall_posts').update({ on_website: !post.on_website }).eq('id', post.id)
    if (!error) setWallPosts(prev => prev.map(p => p.id === post.id ? { ...p, on_website: !post.on_website } : p))
  }

  async function deleteWallPost(id: string) {
    setPending(null)
    await supabase.from('wall_posts').delete().eq('id', id)
    loadWall()
    loadStats()
  }

  // ── Schedule ──
  // The saved call, or sensible defaults if the row is missing
  function savedCall(kind: CallKind): WeeklyCall {
    const row = calls.find(c => c.kind === kind)
    return row || { kind, active: false, host: HOSTS[0], day: CALL_KINDS[kind].days[CALL_KINDS[kind].days.length - 1], start_time: '19:00', timezone: DEFAULT_TIMEZONE, description: null, discord_url: null }
  }

  function callValue<K extends keyof WeeklyCall>(kind: CallKind, field: K): WeeklyCall[K] {
    const edit = callEdits[kind]
    if (edit && field in edit) return edit[field] as WeeklyCall[K]
    return savedCall(kind)[field]
  }

  function editCall<K extends keyof WeeklyCall>(kind: CallKind, field: K, value: WeeklyCall[K]) {
    setScheduleSaved(false)
    setCallEdits(prev => ({ ...prev, [kind]: { ...prev[kind], [field]: value } }))
  }

  async function saveSchedule() {
    setScheduleSaving(true)
    setScheduleError('')
    for (const kind of CALL_ORDER) {
      if (!callEdits[kind]) continue
      const merged = { ...savedCall(kind), ...callEdits[kind] }
      const { error } = await supabase.from('weekly_calls').upsert({
        kind,
        active: !!merged.active,
        host: merged.host || null,
        day: merged.day,
        start_time: merged.start_time || null,
        timezone: merged.timezone || DEFAULT_TIMEZONE,
        description: merged.description || null,
        discord_url: merged.discord_url || null,
        updated_at: new Date().toISOString(),
      }, { onConflict: 'kind' })
      if (error) { setScheduleError(`Could not save the ${CALL_KINDS[kind].label}: ${error.message}`); setScheduleSaving(false); return }
    }
    setCallEdits({})
    await loadSchedule()
    setScheduleSaving(false)
    setScheduleSaved(true)
    setTimeout(() => setScheduleSaved(false), 4000)
  }

  async function addOverride() {
    if (!overrideForm.date) return
    setSavingOverride(true)
    setOverrideError('')
    const rest = isRestType(overrideForm.session_type)
    const row = {
      date: overrideForm.date,
      session_type: overrideForm.session_type,
      description: overrideForm.description || null,
      start_time: rest ? null : (overrideForm.start_time || null),
      timezone: overrideForm.timezone || DEFAULT_TIMEZONE,
      discord_url: rest ? null : (overrideForm.discord_url || null),
      host: rest ? null : (overrideForm.host || null),
    }
    let { error } = await supabase.from('schedule_overrides').upsert(row, { onConflict: 'date' })
    if (error && /host/.test(error.message)) {
      // supabase/schedule.sql not run yet: save without the host.
      const { host: _h, ...withoutHost } = row
      void _h
      ;({ error } = await supabase.from('schedule_overrides').upsert(withoutHost, { onConflict: 'date' }))
    }
    setSavingOverride(false)
    if (error) { setOverrideError('Could not save: ' + error.message); return }
    setOverrideForm(EMPTY_OVERRIDE)
    loadSchedule()
  }

  async function deleteOverride(id: string) {
    setPending(null)
    await supabase.from('schedule_overrides').delete().eq('id', id)
    loadSchedule()
  }

  // ── Helpers ──
  function formatDate(str?: string) {
    if (!str) return '—'
    return new Date(str).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
  }

  function timeAgo(str?: string) {
    if (!str) return 'Never'
    const days = Math.floor((Date.now() - new Date(str).getTime()) / 86400000)
    if (days <= 0) return 'Today'
    if (days === 1) return 'Yesterday'
    if (days < 7) return `${days} days ago`
    if (days < 30) return `${Math.floor(days / 7)} wk ago`
    return `${Math.floor(days / 30)} mo ago`
  }

  if (!authorized) return null

  // ── Styles ──
  const chevron = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='6' viewBox='0 0 10 6'%3E%3Cpath d='M1 1l4 4 4-4' stroke='%238a8070' stroke-width='1.5' fill='none' stroke-linecap='round'/%3E%3C/svg%3E")`
  const inputStyle = { width: '100%', background: inputBg, border: `0.5px solid ${inputBorder}`, borderRadius: '10px', padding: '9px 12px', fontFamily: 'var(--font-inter)', fontSize: '13px', color: textPrimary, outline: 'none', boxSizing: 'border-box' as const }
  const selectStyle = { ...inputStyle, appearance: 'none' as const, WebkitAppearance: 'none' as const, backgroundImage: chevron, backgroundRepeat: 'no-repeat', backgroundPosition: 'right 12px center', paddingRight: '32px', cursor: 'pointer' }
  const smallSelect = { ...selectStyle, width: 'auto', padding: '6px 28px 6px 10px', fontSize: '12px', backgroundPosition: 'right 10px center', borderRadius: '8px' }
  const labelStyle = { display: 'block', fontFamily: 'var(--font-inter)', fontSize: '10px', fontWeight: 600, color: textMuted, letterSpacing: '0.08em', textTransform: 'uppercase' as const, marginBottom: '6px' }
  const headCell = { fontFamily: 'var(--font-inter)', fontSize: '10px', fontWeight: 600, color: textMuted, letterSpacing: '0.08em', textTransform: 'uppercase' as const }
  const emptyState = { padding: '40px', textAlign: 'center' as const, fontFamily: 'var(--font-playfair)', fontStyle: 'italic', color: textMuted }
  const primaryBtn = (enabled = true) => ({ background: enabled ? BRAND : 'transparent', color: enabled ? '#ffffff' : textMuted, border: `1px solid ${enabled ? BRAND : inputBorder}`, fontFamily: 'var(--font-inter)', fontSize: '12px', fontWeight: 700, padding: '10px 18px', borderRadius: '10px', cursor: enabled ? 'pointer' : 'not-allowed', whiteSpace: 'nowrap' as const })
  const ghostBtn = { background: 'transparent', color: textPrimary, border: `0.5px solid ${inputBorder}`, fontFamily: 'var(--font-inter)', fontSize: '12px', fontWeight: 600, padding: '6px 11px', borderRadius: '8px', cursor: 'pointer', whiteSpace: 'nowrap' as const }
  const dangerBtn = { ...ghostBtn, color: RED }
  const pill = (on: boolean) => ({ padding: '6px 14px', background: on ? BRAND : 'transparent', color: on ? '#ffffff' : textMuted, border: `1px solid ${on ? BRAND : inputBorder}`, borderRadius: '20px', fontFamily: 'var(--font-inter)', fontSize: '12px', fontWeight: on ? 600 : 500, cursor: 'pointer' })
  const notice = (color: string) => ({ padding: '12px 16px', background: `${color}14`, border: `0.5px solid ${color}55`, borderRadius: '10px', marginBottom: '14px', fontFamily: 'var(--font-inter)', fontSize: '12px', color, display: 'flex', alignItems: 'center', gap: '10px' })
  const sectionTitle = { fontFamily: 'var(--font-playfair)', fontSize: '20px', fontWeight: 700, color: textPrimary, margin: 0 }

  const renderConfirm = (text: string, yes: string, onYes: () => void) => (
    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' as const }}>
      <span style={{ fontFamily: 'var(--font-inter)', fontSize: '11px', color: RED }}>{text}</span>
      <button onClick={onYes} style={{ ...ghostBtn, background: RED, color: '#ffffff', border: `1px solid ${RED}` }}>{yes}</button>
      <button onClick={() => setPending(null)} style={ghostBtn}>Cancel</button>
    </div>
  )

  const isPending = (type: Pending['type'], id: string) => pending?.type === type && pending.id === id

  // ── Derived data ──
  const q = memberSearch.trim().toLowerCase()
  const visibleMembers = members.filter(m => {
    if (roleFilter === 'standard' && (m.role === 'premium' || m.role === 'admin')) return false
    if ((roleFilter === 'premium' || roleFilter === 'admin') && m.role !== roleFilter) return false
    return !q || (m.full_name || '').toLowerCase().includes(q) || (m.email || '').toLowerCase().includes(q)
  })
  const wq = wallSearch.trim().toLowerCase()
  const visibleWall = wallPosts.filter(p => {
    if (wallFilter === 'public' && !p.is_public) return false
    if (wallFilter === 'hidden' && p.is_public) return false
    return !wq || (profileNames[p.user_id] || '').toLowerCase().includes(wq) || (p.caption || '').toLowerCase().includes(wq)
  })
  const todayIndex = (new Date().getDay() + 6) % 7
  const unsavedCalls = Object.keys(callEdits).length
  const prepDay = callValue('prep', 'day')
  const sameDay = callValue('prep', 'active') && callValue('group', 'active') && prepDay === callValue('group', 'day')
  const totalLessons = lessons.length
  const overrideRest = isRestType(overrideForm.session_type)

  const TABS: { key: Tab; label: string; count?: number }[] = [
    { key: 'members', label: 'Members', count: members.length },
    { key: 'content', label: 'Content', count: totalLessons },
    { key: 'wall', label: 'Wall', count: wallPosts.length },
    { key: 'schedule', label: 'Schedule' },
    { key: 'messages', label: 'Messages', count: messages.filter(m => !m.handled).length },
  ]

  const memberCols = isMobile ? '1fr' : 'minmax(0, 2.2fr) 130px 110px 110px minmax(250px, 1.6fr)'
  const wallCols = isMobile ? '1fr' : '72px minmax(0, 1.3fr) minmax(0, 2fr) 110px 110px 250px'

  return (
    <div style={{ padding: isMobile ? '20px 16px' : '40px 48px', background: bg, minHeight: '100vh', boxSizing: 'border-box' }}>

      {/* Header */}
      <div style={{ marginBottom: '24px' }}>
        <div style={{ fontFamily: 'var(--font-inter)', fontSize: '10px', color: accent, letterSpacing: '0.18em', textTransform: 'uppercase' as const, marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{ width: '24px', height: '1px', background: accent }} />Admin Panel
        </div>
        <h1 style={{ fontFamily: 'var(--font-playfair)', fontSize: isMobile ? '28px' : '40px', fontWeight: 700, color: textPrimary, letterSpacing: '-1.5px', lineHeight: 1, margin: '0 0 8px' }}>Admin.</h1>
        <p style={{ fontFamily: 'var(--font-inter)', fontSize: '13px', color: textMuted, margin: 0 }}>Manage members, lessons, the Payout Wall, the live call schedule and messages from the Contact page.</p>
      </div>

      {/* Stats: Premium + Standard + Admins always add up to Members */}
      {stats && (
        <div style={{ display: 'grid', gridTemplateColumns: isMobile ? 'repeat(2, minmax(0, 1fr))' : 'repeat(6, minmax(0, 1fr))', gap: '10px', marginBottom: '24px' }}>
          {[
            { label: 'Members', value: stats.totalMembers, sub: 'all accounts', color: textPrimary },
            { label: 'Premium', value: stats.premiumMembers, sub: 'paying members', color: BRAND },
            { label: 'Standard', value: stats.standardMembers, sub: 'monthly plan', color: SLATE },
            { label: 'Admins', value: stats.adminMembers, sub: 'full access', color: accent },
            { label: 'Trades logged', value: stats.totalTrades, sub: 'all members', color: textPrimary },
            { label: 'Wall posts', value: stats.totalWallPosts, sub: stats.privateWallPosts > 0 ? `${stats.privateWallPosts} private` : 'all public', color: textPrimary },
          ].map(s => (
            <div key={s.label} style={{ ...card, padding: '16px 18px' }}>
              <div style={{ ...headCell, marginBottom: '8px' }}>{s.label}</div>
              <div className="fc-num" style={{ fontFamily: 'var(--font-inter)', fontSize: '28px', fontWeight: 700, color: s.color, lineHeight: 1 }}>{s.value}</div>
              <div style={{ fontFamily: 'var(--font-inter)', fontSize: '11px', color: textMuted, marginTop: '6px' }}>{s.sub}</div>
            </div>
          ))}
        </div>
      )}

      {/* Tabs */}
      <div style={{ display: 'inline-flex', gap: '4px', padding: '4px', background: cardBg, border: `0.5px solid ${cardBorder}`, borderRadius: '12px', marginBottom: '22px', maxWidth: '100%', overflowX: 'auto' as const, boxSizing: 'border-box' as const }}>
        {TABS.map(t => {
          const on = activeTab === t.key
          return (
            <button key={t.key} onClick={() => { setActiveTab(t.key); setPending(null) }} style={{ padding: '8px 18px', background: on ? BRAND : 'transparent', color: on ? '#ffffff' : textMuted, border: 'none', borderRadius: '9px', fontFamily: 'var(--font-inter)', fontSize: '13px', fontWeight: on ? 600 : 500, cursor: 'pointer', whiteSpace: 'nowrap' as const, display: 'flex', alignItems: 'center', gap: '8px' }}>
              {t.label}
              {t.count !== undefined && <span style={{ fontSize: '11px', fontWeight: 600, padding: '1px 7px', borderRadius: '10px', background: on ? 'rgba(255,255,255,0.2)' : (dark ? 'rgba(255,255,255,0.06)' : 'rgba(26,26,26,0.06)'), color: on ? '#ffffff' : textMuted }}>{t.count}</span>}
            </button>
          )
        })}
      </div>

      {/* ═══════════ MEMBERS ═══════════ */}
      {activeTab === 'members' && (
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '14px', flexWrap: 'wrap' as const }}>
            <input value={memberSearch} onChange={e => setMemberSearch(e.target.value)} placeholder="Search name or email…" style={{ ...inputStyle, width: isMobile ? '100%' : '260px', background: cardBg }} />
            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' as const }}>
              {(['all', 'premium', 'standard', 'admin'] as const).map(r => (
                <button key={r} onClick={() => setRoleFilter(r)} style={pill(roleFilter === r)}>{r === 'all' ? 'All' : r.charAt(0).toUpperCase() + r.slice(1)}</button>
              ))}
            </div>
            <button onClick={() => { setShowMemberForm(!showMemberForm); setCreatedMember(null); if (!memberForm.password) setMemberForm(f => ({ ...f, password: makePassword() })) }} style={{ ...primaryBtn(), marginLeft: isMobile ? 0 : 'auto' }}>
              {showMemberForm ? 'Close' : '+ New member'}
            </button>
          </div>

          {createdMember && (
            <div style={{ ...card, padding: '18px 22px', marginBottom: '14px', border: `1px solid ${GREEN}55` }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
                <span style={{ fontFamily: 'var(--font-inter)', fontSize: '13px', fontWeight: 700, color: GREEN }}>✓ {createdMember.full_name} was created</span>
                <button onClick={() => setCreatedMember(null)} style={{ background: 'none', border: 'none', color: textMuted, cursor: 'pointer', fontSize: '16px' }}>×</button>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : 'repeat(3, minmax(0, 1fr))', gap: '10px', marginBottom: '14px' }}>
                {[{ label: 'Email', value: createdMember.email }, { label: 'Password', value: createdMember.password }, { label: 'Plan', value: createdMember.role === 'premium' ? 'Premium' : 'Standard' }].map(({ label, value }) => (
                  <div key={label} style={{ background: inputBg, borderRadius: '10px', padding: '10px 12px' }}>
                    <div style={{ ...headCell, marginBottom: '4px' }}>{label}</div>
                    <div style={{ fontFamily: 'var(--font-inter)', fontSize: '13px', color: textPrimary, fontWeight: 600, wordBreak: 'break-all' as const }}>{value}</div>
                  </div>
                ))}
              </div>
              <button onClick={copyCredentials} style={{ ...primaryBtn(), background: copied ? GREEN : BRAND, borderColor: copied ? GREEN : BRAND }}>{copied ? '✓ Copied' : 'Copy welcome message'}</button>
            </div>
          )}

          {memberNotice && <div style={notice(BRAND)}><span style={{ flex: 1 }}>{memberNotice}</span><button onClick={() => setMemberNotice('')} style={{ background: 'none', border: 'none', color: BRAND, cursor: 'pointer', fontSize: '15px' }}>×</button></div>}
          {memberError && <div style={notice(RED)}><span style={{ flex: 1 }}>{memberError}</span><button onClick={() => setMemberError('')} style={{ background: 'none', border: 'none', color: RED, cursor: 'pointer', fontSize: '15px' }}>×</button></div>}

          {showMemberForm && (
            <div style={{ ...card, padding: isMobile ? '18px' : '24px 28px', marginBottom: '14px' }}>
              <div style={{ ...sectionTitle, fontSize: '18px', marginBottom: '16px' }}>New member</div>
              <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : 'repeat(2, minmax(0, 1fr))', gap: '12px', marginBottom: '16px' }}>
                <div><label style={labelStyle}>Full name</label><input style={inputStyle} placeholder="John Smith" value={memberForm.full_name} onChange={e => setMemberForm({ ...memberForm, full_name: e.target.value })} /></div>
                <div><label style={labelStyle}>Email</label><input type="email" style={inputStyle} placeholder="john@example.com" value={memberForm.email} onChange={e => setMemberForm({ ...memberForm, email: e.target.value })} /></div>
                <div>
                  <label style={labelStyle}>Temporary password</label>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <input style={inputStyle} value={memberForm.password} onChange={e => setMemberForm({ ...memberForm, password: e.target.value })} />
                    <button onClick={() => setMemberForm(f => ({ ...f, password: makePassword() }))} style={ghostBtn} title="Generate a new password">New</button>
                  </div>
                </div>
                <div>
                  <label style={labelStyle}>Plan</label>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    {(['premium', 'standard'] as const).map(r => (
                      <button key={r} onClick={() => setMemberForm({ ...memberForm, role: r })} style={{ ...pill(memberForm.role === r), flex: 1, borderRadius: '10px', padding: '9px' }}>{r === 'premium' ? 'Premium' : 'Standard'}</button>
                    ))}
                  </div>
                </div>
              </div>
              <button onClick={createMember} disabled={savingMember || !memberForm.email || !memberForm.full_name || !memberForm.password} style={primaryBtn(!savingMember && !!memberForm.email && !!memberForm.full_name && !!memberForm.password)}>
                {savingMember ? 'Creating…' : 'Create member'}
              </button>
            </div>
          )}

          <div style={{ ...card, overflow: 'hidden' }}>
            {!isMobile && (
              <div style={{ padding: '12px 22px', borderBottom: `0.5px solid ${tableBorder}`, display: 'grid', gridTemplateColumns: memberCols, gap: '14px' }}>
                {['Member', 'Plan', 'Joined', 'Last active', 'Actions'].map(h => <div key={h} style={headCell}>{h}</div>)}
              </div>
            )}
            {membersLoading ? (
              <div style={emptyState}>Loading members…</div>
            ) : visibleMembers.length === 0 ? (
              <div style={emptyState}>{members.length === 0 ? 'No members yet' : 'No members match this search'}</div>
            ) : visibleMembers.map((m, idx) => {
              const isMe = m.id === myId
              return (
                <div key={m.id} style={{ padding: '13px 22px', borderBottom: idx < visibleMembers.length - 1 ? `0.5px solid ${tableBorder}` : 'none', display: 'grid', gridTemplateColumns: memberCols, gap: isMobile ? '8px' : '14px', alignItems: 'center' }}>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontFamily: 'var(--font-inter)', fontSize: '13px', fontWeight: 600, color: textPrimary, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' as const }}>{m.full_name || 'No name'}{isMe && <span style={{ color: textMuted, fontWeight: 400 }}> (you)</span>}</div>
                    <div style={{ fontFamily: 'var(--font-inter)', fontSize: '12px', color: textMuted, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' as const }}>{m.email}</div>
                  </div>
                  <div>
                    <select value={m.role || 'standard'} disabled={isMe} onChange={e => changeRole(m.id, e.target.value)} title={isMe ? 'You cannot change your own role' : 'Change plan'} style={{ ...smallSelect, fontWeight: 600, color: m.role === 'premium' ? BRAND : m.role === 'admin' ? accent : SLATE, opacity: isMe ? 0.6 : 1 }}>
                      <option value="standard">Standard</option>
                      <option value="premium">Premium</option>
                      <option value="admin">Admin</option>
                    </select>
                  </div>
                  <div style={{ fontFamily: 'var(--font-inter)', fontSize: '12px', color: textMuted }}>{isMobile ? 'Joined ' : ''}{formatDate(m.created_at)}</div>
                  <div style={{ fontFamily: 'var(--font-inter)', fontSize: '12px', color: textMuted }}>{isMobile ? 'Active ' : ''}{timeAgo(m.last_sign_in_at)}</div>
                  <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' as const }}>
                    {isPending('member', m.id) ? (
                      renderConfirm(`Delete ${m.full_name || 'member'} for good?`, 'Delete', () => deleteMember(m.id))
                    ) : isPending('password', m.id) ? (
                      renderConfirm('Give them a new password?', 'Reset', () => resetPassword(m.email))
                    ) : (
                      <>
                        <button onClick={() => resetSession(m.id, m.full_name || m.email)} style={ghostBtn} title="Let them log in on a new device">Reset device</button>
                        <button onClick={() => setPending({ type: 'password', id: m.id })} style={ghostBtn} title="Generate a new password">New password</button>
                        {!isMe && <button onClick={() => setPending({ type: 'member', id: m.id })} style={dangerBtn}>Delete</button>}
                      </>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
          {!membersLoading && <div style={{ fontFamily: 'var(--font-inter)', fontSize: '12px', color: textMuted, marginTop: '10px' }}>Showing {visibleMembers.length} of {members.length} members</div>}
        </div>
      )}

      {/* ═══════════ CONTENT ═══════════ */}
      {activeTab === 'content' && (
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '14px', flexWrap: 'wrap' as const }}>
            <div style={{ fontFamily: 'var(--font-inter)', fontSize: '13px', color: textMuted }}>{courses.length} modules · {totalLessons} lessons. Set each module&apos;s path, then add lessons to it.</div>
            <button onClick={() => showLessonForm ? setShowLessonForm(false) : openNewLesson()} style={{ ...primaryBtn(), marginLeft: isMobile ? 0 : 'auto' }}>{showLessonForm ? 'Close' : '+ New lesson'}</button>
          </div>

          {showLessonForm && (
            <div style={{ ...card, padding: isMobile ? '18px' : '24px 28px', marginBottom: '14px' }}>
              <div style={{ ...sectionTitle, fontSize: '18px', marginBottom: '16px' }}>{editingLesson ? 'Edit lesson' : 'New lesson'}</div>
              <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : 'minmax(0, 2fr) minmax(0, 1fr)', gap: '12px', marginBottom: '12px' }}>
                <div>
                  <label style={labelStyle}>Module</label>
                  <select value={form.course_id} onChange={e => setForm({ ...form, course_id: e.target.value })} style={selectStyle}>
                    {courses.map(c => <option key={c.id} value={c.id}>{c.title} · {trackName(c.track)}</option>)}
                  </select>
                </div>
                <div>
                  <label style={labelStyle}>Position</label>
                  <input type="number" min={1} value={form.order_number} onChange={e => setForm({ ...form, order_number: e.target.value })} style={inputStyle} />
                </div>
              </div>
              <div style={{ marginBottom: '12px' }}>
                <label style={labelStyle}>Title</label>
                <input placeholder="e.g. Understanding market structure" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} style={inputStyle} />
              </div>
              <div style={{ marginBottom: '12px' }}>
                <label style={labelStyle}>Description <span style={{ textTransform: 'none' as const, letterSpacing: 0, fontWeight: 400 }}>(optional)</span></label>
                <textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} rows={2} style={{ ...inputStyle, resize: 'vertical' as const }} />
              </div>
              <div style={{ marginBottom: '18px' }}>
                <label style={labelStyle}>Video</label>
                {form.video_url ? (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '10px 14px', background: `${GREEN}12`, border: `0.5px solid ${GREEN}55`, borderRadius: '10px' }}>
                    <span style={{ flex: 1, fontFamily: 'var(--font-inter)', fontSize: '12px', fontWeight: 600, color: GREEN }}>✓ Video uploaded</span>
                    <button onClick={() => setForm(f => ({ ...f, video_url: '' }))} style={ghostBtn}>Remove</button>
                  </div>
                ) : (
                  <button onClick={() => fileRef.current?.click()} disabled={uploading} style={{ width: '100%', padding: '18px', background: inputBg, border: `1px dashed ${inputBorder}`, borderRadius: '10px', cursor: uploading ? 'wait' : 'pointer', color: textMuted, fontFamily: 'var(--font-inter)', fontSize: '13px' }}>
                    {uploading ? 'Uploading… keep this page open' : 'Click to upload a video file'}
                  </button>
                )}
                {uploadError && <div style={{ fontFamily: 'var(--font-inter)', fontSize: '12px', color: RED, marginTop: '8px' }}>{uploadError}</div>}
                <input ref={fileRef} type="file" accept="video/*" style={{ display: 'none' }} onChange={async e => { const file = e.target.files?.[0]; if (file) await uploadVideo(file); e.target.value = '' }} />
              </div>
              <div style={{ display: 'flex', gap: '10px' }}>
                <button onClick={saveLesson} disabled={savingLesson || uploading || !form.title} style={primaryBtn(!savingLesson && !uploading && !!form.title)}>{savingLesson ? 'Saving…' : editingLesson ? 'Save changes' : 'Add lesson'}</button>
                <button onClick={() => { setShowLessonForm(false); setEditingLesson(null) }} style={{ ...ghostBtn, padding: '10px 16px' }}>Cancel</button>
              </div>
            </div>
          )}

          {contentLoading ? (
            <div style={emptyState}>Loading…</div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {courses.map(course => {
                const courseLessons = lessons.filter(l => l.course_id === course.id).sort((a, b) => a.order_number - b.order_number)
                return (
                  <div key={course.id} style={{ ...card, overflow: 'hidden' }}>
                    <div style={{ padding: '14px 22px', borderBottom: courseLessons.length ? `0.5px solid ${tableBorder}` : 'none', display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' as const }}>
                      <div style={{ flex: 1, minWidth: '180px' }}>
                        <div style={{ fontFamily: 'var(--font-playfair)', fontSize: '17px', fontWeight: 700, color: textPrimary }}>{course.title}</div>
                        <div style={{ fontFamily: 'var(--font-inter)', fontSize: '12px', color: textMuted }}>{courseLessons.length} {courseLessons.length === 1 ? 'lesson' : 'lessons'}</div>
                      </div>
                      <select value={course.track || ''} onChange={e => changeCourseTrack(course.id, e.target.value)} title="Where this module appears on the Courses page" style={{ ...smallSelect, fontWeight: 600, color: course.track ? BRAND : textPrimary }}>
                        <option value="">Core curriculum (everyone)</option>
                        <option value="mauro">Mauro: Quant for Props</option>
                        <option value="oliwier">Oliwier: ICT</option>
                      </select>
                      <button onClick={() => openNewLesson(course.id)} style={ghostBtn}>+ Lesson</button>
                    </div>
                    {courseLessons.map((lesson, idx) => (
                      <div key={lesson.id} style={{ padding: '11px 22px', borderBottom: idx < courseLessons.length - 1 ? `0.5px solid ${tableBorder}` : 'none', display: 'flex', alignItems: 'center', gap: '12px', flexWrap: isMobile ? 'wrap' as const : 'nowrap' as const }}>
                        <div style={{ display: 'flex', flexDirection: 'column' as const }}>
                          <button onClick={() => moveLesson(lesson, 'up', courseLessons)} disabled={idx === 0} title="Move up" style={{ background: 'none', border: 'none', cursor: idx === 0 ? 'default' : 'pointer', color: idx === 0 ? 'transparent' : textMuted, fontSize: '10px', padding: '1px 4px' }}>▲</button>
                          <button onClick={() => moveLesson(lesson, 'down', courseLessons)} disabled={idx === courseLessons.length - 1} title="Move down" style={{ background: 'none', border: 'none', cursor: idx === courseLessons.length - 1 ? 'default' : 'pointer', color: idx === courseLessons.length - 1 ? 'transparent' : textMuted, fontSize: '10px', padding: '1px 4px' }}>▼</button>
                        </div>
                        <span style={{ fontFamily: 'var(--font-inter)', fontSize: '12px', fontWeight: 600, color: textMuted, width: '22px' }}>{String(idx + 1).padStart(2, '0')}</span>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ fontFamily: 'var(--font-inter)', fontSize: '13px', fontWeight: 600, color: textPrimary }}>{lesson.title}</div>
                          {lesson.description && <div style={{ fontFamily: 'var(--font-inter)', fontSize: '12px', color: textMuted, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' as const }}>{lesson.description}</div>}
                        </div>
                        <span style={{ fontFamily: 'var(--font-inter)', fontSize: '11px', fontWeight: 600, color: lesson.video_url ? GREEN : AMBER, whiteSpace: 'nowrap' as const }}>{lesson.video_url ? '● Video' : '○ No video'}</span>
                        {isPending('lesson', lesson.id) ? (
                          renderConfirm('Delete this lesson?', 'Delete', () => deleteLesson(lesson.id))
                        ) : (
                          <div style={{ display: 'flex', gap: '6px' }}>
                            <button onClick={() => startEdit(lesson)} style={ghostBtn}>Edit</button>
                            <button onClick={() => setPending({ type: 'lesson', id: lesson.id })} style={dangerBtn}>Delete</button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )
              })}
            </div>
          )}
        </div>
      )}

      {/* ═══════════ WALL ═══════════ */}
      {activeTab === 'wall' && (
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '14px', flexWrap: 'wrap' as const }}>
            <input value={wallSearch} onChange={e => setWallSearch(e.target.value)} placeholder="Search member or caption…" style={{ ...inputStyle, width: isMobile ? '100%' : '260px', background: cardBg }} />
            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' as const }}>
              {([['all', `All ${wallPosts.length}`], ['public', `Public ${wallPosts.filter(p => p.is_public).length}`], ['hidden', `Hidden ${wallPosts.filter(p => !p.is_public).length}`]] as const).map(([k, l]) => (
                <button key={k} onClick={() => setWallFilter(k)} style={pill(wallFilter === k)}>{l}</button>
              ))}
            </div>
          </div>
          <div style={{ ...card, overflow: 'hidden' }}>
            {!isMobile && (
              <div style={{ padding: '12px 22px', borderBottom: `0.5px solid ${tableBorder}`, display: 'grid', gridTemplateColumns: wallCols, gap: '14px' }}>
                {['Image', 'Member', 'Caption', 'Amount', 'Date', 'Actions'].map(h => <div key={h} style={headCell}>{h}</div>)}
              </div>
            )}
            {wallLoading ? (
              <div style={emptyState}>Loading posts…</div>
            ) : visibleWall.length === 0 ? (
              <div style={emptyState}>No posts found</div>
            ) : visibleWall.map((post, idx) => {
              const isCert = post.post_type === 'certificate' || !(Number(post.amount) > 0)
              return (
                <div key={post.id} style={{ padding: '11px 22px', borderBottom: idx < visibleWall.length - 1 ? `0.5px solid ${tableBorder}` : 'none', display: 'grid', gridTemplateColumns: wallCols, gap: isMobile ? '8px' : '14px', alignItems: 'center' }}>
                  <div style={{ width: '64px', height: '42px', borderRadius: '6px', overflow: 'hidden', background: inputBg, opacity: post.is_public ? 1 : 0.5 }}>
                    {post.screenshot_url
                      ? <a href={post.screenshot_url} target="_blank" rel="noopener noreferrer"><img src={post.screenshot_url} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} /></a>
                      : <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'var(--font-inter)', fontSize: '10px', color: textMuted }}>No image</div>}
                  </div>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontFamily: 'var(--font-inter)', fontSize: '13px', fontWeight: 600, color: textPrimary }}>{profileNames[post.user_id] || 'Member'}</div>
                    <div style={{ display: 'flex', gap: '6px', marginTop: '3px', flexWrap: 'wrap' as const }}>
                      <span style={{ fontFamily: 'var(--font-inter)', fontSize: '10px', fontWeight: 600, color: isCert ? SLATE : BRAND }}>{isCert ? 'Certificate' : 'Payout'}</span>
                      {!post.is_public && <span style={{ fontFamily: 'var(--font-inter)', fontSize: '10px', fontWeight: 600, color: AMBER }}>· Hidden</span>}
                      {post.on_website && post.is_public && <span style={{ fontFamily: 'var(--font-inter)', fontSize: '10px', fontWeight: 600, color: GREEN }}>· On website</span>}
                    </div>
                  </div>
                  <div style={{ fontFamily: 'var(--font-inter)', fontSize: '12px', color: textMuted, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' as const }}>{post.caption || '—'}</div>
                  <div className="fc-num" style={{ fontFamily: 'var(--font-inter)', fontSize: '15px', fontWeight: 700, color: isCert ? textMuted : GREEN }}>{isCert ? '—' : `+${usd(post.amount)}`}</div>
                  <div style={{ fontFamily: 'var(--font-inter)', fontSize: '12px', color: textMuted }}>{formatDate(post.created_at)}</div>
                  <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' as const }}>
                    {isPending('wall', post.id) ? (
                      renderConfirm('Delete post?', 'Delete', () => deleteWallPost(post.id))
                    ) : (
                      <>
                        <button onClick={() => toggleWallPost(post)} style={ghostBtn}>{post.is_public ? 'Hide' : 'Show'}</button>
                        {post.is_public && post.screenshot_url && (
                          <button onClick={() => toggleOnWebsite(post)} title="Show this post in the payout slideshow on the public website (first name only)" style={{ ...ghostBtn, color: post.on_website ? GREEN : textPrimary }}>{post.on_website ? '✓ Website' : '+ Website'}</button>
                        )}
                        <button onClick={() => setPending({ type: 'wall', id: post.id })} style={dangerBtn}>Delete</button>
                      </>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* ═══════════ SCHEDULE ═══════════ */}
      {activeTab === 'schedule' && (
        <div style={{ paddingBottom: unsavedCalls > 0 ? '80px' : 0 }}>
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: '12px', marginBottom: '14px', flexWrap: 'wrap' as const }}>
            <div style={{ flex: 1, minWidth: '240px' }}>
              <div style={sectionTitle}>Weekly calls</div>
              <div style={{ fontFamily: 'var(--font-inter)', fontSize: '12px', color: textMuted, marginTop: '4px' }}>Two calls every week. Pick who hosts, the day and the start time. Members see the call on their homepage on that day, and the next call on the other days. Add a Discord link to show the Join button.</div>
            </div>
            {scheduleSaved && <span style={{ fontFamily: 'var(--font-inter)', fontSize: '13px', fontWeight: 600, color: GREEN }}>Saved ✓</span>}
          </div>
          {scheduleError && <div style={notice(RED)}>{scheduleError}</div>}

          {scheduleLoading ? (
            <div style={emptyState}>Loading schedule…</div>
          ) : !callsAvailable ? (
            <div style={{ ...card, padding: '20px', marginBottom: '28px', fontFamily: 'var(--font-inter)', fontSize: '13px', color: textMuted, lineHeight: 1.6 }}>
              The weekly calls table does not exist yet. Run <b>supabase/schedule.sql</b> in the Supabase SQL Editor, then reload this page.
            </div>
          ) : (
            <>
              {sameDay && (
                <div style={notice(AMBER)}>Both calls are on {DAY_LABELS[prepDay ?? 6]}. That works: members see the earliest one first, then the next one once it has ended.</div>
              )}
              <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', gap: '14px', marginBottom: '28px' }}>
                {CALL_ORDER.map(kind => {
                  const info = CALL_KINDS[kind]
                  const active = !!callValue(kind, 'active')
                  const day = callValue(kind, 'day')
                  const start = callValue(kind, 'start_time') || ''
                  const link = callValue(kind, 'discord_url') || ''
                  const changed = !!callEdits[kind]
                  const dayOutside = day === null || !info.days.includes(day)
                  return (
                    <div key={kind} style={{ ...card, padding: isMobile ? '16px' : '20px 22px', border: `0.5px solid ${changed ? BRAND : cardBorder}`, opacity: active ? 1 : 0.85 }}>
                      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '10px', marginBottom: '16px' }}>
                        <div>
                          <div style={{ fontFamily: 'var(--font-playfair)', fontSize: '17px', fontWeight: 700, color: textPrimary }}>{info.label}</div>
                          <div style={{ fontFamily: 'var(--font-inter)', fontSize: '11px', color: textMuted, marginTop: '2px' }}>Every week, {info.window}</div>
                        </div>
                        <div style={{ display: 'flex', gap: '4px', flexShrink: 0 }}>
                          <button onClick={() => editCall(kind, 'active', true)} style={{ ...pill(active), background: active ? GREEN : 'transparent', border: `1px solid ${active ? GREEN : inputBorder}` }}>On</button>
                          <button onClick={() => editCall(kind, 'active', false)} style={pill(!active)}>Paused</button>
                        </div>
                      </div>

                      <label style={labelStyle}>Host</label>
                      <div style={{ display: 'flex', gap: '6px', marginBottom: '14px', flexWrap: 'wrap' as const }}>
                        {HOSTS.map(h => <button key={h} onClick={() => editCall(kind, 'host', h)} style={pill(callValue(kind, 'host') === h)}>{h}</button>)}
                      </div>

                      <label style={labelStyle}>Day</label>
                      <div style={{ display: 'flex', gap: '6px', marginBottom: '14px', flexWrap: 'wrap' as const }}>
                        {info.days.map(d => (
                          <button key={d} onClick={() => editCall(kind, 'day', d)} style={pill(day === d)}>
                            {DAY_LABELS[d]}{d === todayIndex ? ' · today' : ''}
                          </button>
                        ))}
                      </div>
                      {dayOutside && <div style={{ fontFamily: 'var(--font-inter)', fontSize: '12px', color: AMBER, margin: '-6px 0 12px' }}>Pick a day ({info.window}).</div>}

                      <div style={{ display: 'grid', gridTemplateColumns: '110px minmax(0, 1fr)', gap: '10px', marginBottom: '12px' }}>
                        <div>
                          <label style={labelStyle}>Start</label>
                          <input type="time" value={start.slice(0, 5)} onChange={e => editCall(kind, 'start_time', e.target.value)} style={{ ...inputStyle, borderColor: active && !start ? AMBER : inputBorder }} />
                        </div>
                        <div>
                          <label style={labelStyle}>Time zone</label>
                          <select value={callValue(kind, 'timezone') || DEFAULT_TIMEZONE} onChange={e => editCall(kind, 'timezone', e.target.value)} style={selectStyle}>
                            {TIMEZONES.map(z => <option key={z.value} value={z.value}>{z.label}</option>)}
                          </select>
                        </div>
                      </div>
                      {active && !start && <div style={{ fontFamily: 'var(--font-inter)', fontSize: '12px', color: AMBER, margin: '-4px 0 12px' }}>Add a start time so members know when to join.</div>}

                      <label style={labelStyle}>Description</label>
                      <input value={callValue(kind, 'description') || ''} onChange={e => editCall(kind, 'description', e.target.value)} placeholder={info.defaultDescription} style={{ ...inputStyle, marginBottom: '12px' }} />

                      <label style={labelStyle}>Discord link</label>
                      <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                        <input type="url" value={link} onChange={e => editCall(kind, 'discord_url', e.target.value)} placeholder="Optional, shows the Join button" style={{ ...inputStyle, flex: 1, fontSize: '12px', borderColor: link ? `${GREEN}88` : inputBorder }} />
                        {link && <button onClick={() => editCall(kind, 'discord_url', '')} style={ghostBtn}>Remove</button>}
                      </div>

                      <div style={{ fontFamily: 'var(--font-inter)', fontSize: '12px', color: active ? BRAND : textMuted, marginTop: '14px', fontWeight: 600 }}>
                        {active
                          ? `Members see: ${day !== null ? DAY_LABELS[day] : '—'}${start ? ' ' + start.slice(0, 5) + ' ' + zoneShort(callValue(kind, 'timezone') || DEFAULT_TIMEZONE) : ''} with ${callValue(kind, 'host') || '—'}`
                          : 'Paused: members do not see this call.'}
                      </div>
                    </div>
                  )
                })}
              </div>
            </>
          )}

          {/* Special dates (one-off overrides) */}
          <div style={{ marginBottom: '14px' }}>
            <div style={sectionTitle}>Special dates</div>
            <div style={{ fontFamily: 'var(--font-inter)', fontSize: '12px', color: textMuted, marginTop: '4px' }}>One-off changes for a single date. Use &ldquo;Special Date&rdquo; for things like an FOMC live session, or &ldquo;No Session&rdquo; to cancel the calls that day (holiday). On that date it replaces the weekly calls, and the day after everything is back to normal by itself.</div>
          </div>
          {!overridesAvailable ? (
            <div style={{ ...card, padding: '20px', fontFamily: 'var(--font-inter)', fontSize: '12px', color: textMuted }}>Special dates are being set up and will be available soon.</div>
          ) : (
            <div style={{ ...card, overflow: 'hidden' }}>
              {overrides.map(o => (
                <div key={o.id} style={{ padding: '12px 22px', borderBottom: `0.5px solid ${tableBorder}`, display: 'flex', alignItems: 'center', gap: '14px', flexWrap: 'wrap' as const }}>
                  <div style={{ width: '120px', fontFamily: 'var(--font-inter)', fontSize: '13px', fontWeight: 700, color: textPrimary }}>
                    {new Date(o.date + 'T12:00:00').toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })}
                  </div>
                  <div style={{ flex: 1, minWidth: '180px' }}>
                    <div style={{ fontFamily: 'var(--font-inter)', fontSize: '13px', fontWeight: 600, color: isRestType(o.session_type) ? textMuted : BRAND }}>{o.session_type}{o.start_time && !isRestType(o.session_type) ? ` · ${o.start_time.slice(0, 5)} ${zoneShort(o.timezone)}` : ''}{o.host && !isRestType(o.session_type) ? ` · ${o.host}` : ''}</div>
                    {o.description && <div style={{ fontFamily: 'var(--font-inter)', fontSize: '12px', color: textMuted }}>{o.description}</div>}
                  </div>
                  {isPending('override', o.id) ? renderConfirm('Remove this date?', 'Remove', () => deleteOverride(o.id)) : <button onClick={() => setPending({ type: 'override', id: o.id })} style={dangerBtn}>Remove</button>}
                </div>
              ))}
              <div style={{ padding: isMobile ? '16px' : '16px 22px', background: inputBg }}>
                <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '160px minmax(0, 1.2fr) minmax(0, 0.8fr) 110px minmax(0, 1fr)', gap: '10px', alignItems: 'end', marginBottom: '10px' }}>
                  <div><label style={labelStyle}>Date</label><input type="date" min={localDateKey()} value={overrideForm.date} onChange={e => setOverrideForm({ ...overrideForm, date: e.target.value })} style={{ ...inputStyle, background: cardBg }} /></div>
                  <div>
                    <label style={labelStyle}>Session</label>
                    <select value={overrideForm.session_type} onChange={e => setOverrideForm({ ...overrideForm, session_type: e.target.value })} style={{ ...selectStyle, backgroundColor: cardBg }}>
                      {SESSION_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                    </select>
                  </div>
                  <div>
                    <label style={labelStyle}>Host</label>
                    <select value={overrideForm.host} disabled={overrideRest} onChange={e => setOverrideForm({ ...overrideForm, host: e.target.value })} style={{ ...selectStyle, backgroundColor: cardBg, opacity: overrideRest ? 0.4 : 1 }}>
                      <option value="">—</option>
                      {HOSTS.map(h => <option key={h} value={h}>{h}</option>)}
                    </select>
                  </div>
                  <div><label style={labelStyle}>Start</label><input type="time" value={overrideForm.start_time} disabled={overrideRest} onChange={e => setOverrideForm({ ...overrideForm, start_time: e.target.value })} style={{ ...inputStyle, background: cardBg, opacity: overrideRest ? 0.4 : 1 }} /></div>
                  <div>
                    <label style={labelStyle}>Time zone</label>
                    <select value={overrideForm.timezone} disabled={overrideRest} onChange={e => setOverrideForm({ ...overrideForm, timezone: e.target.value })} style={{ ...selectStyle, backgroundColor: cardBg, opacity: overrideRest ? 0.4 : 1 }}>
                      {TIMEZONES.map(z => <option key={z.value} value={z.value}>{z.label}</option>)}
                    </select>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' as const }}>
                  <input value={overrideForm.description} onChange={e => setOverrideForm({ ...overrideForm, description: e.target.value })} placeholder={overrideRest ? 'e.g. Christmas, no calls this day' : 'e.g. FOMC live session'} style={{ ...inputStyle, background: cardBg, flex: 2, minWidth: '200px' }} />
                  <input type="url" value={overrideForm.discord_url} disabled={overrideRest} onChange={e => setOverrideForm({ ...overrideForm, discord_url: e.target.value })} placeholder="Discord link (optional)" style={{ ...inputStyle, background: cardBg, flex: 1, minWidth: '180px' }} />
                  <button onClick={addOverride} disabled={!overrideForm.date || savingOverride} style={primaryBtn(!!overrideForm.date && !savingOverride)}>{savingOverride ? 'Adding…' : '+ Add date'}</button>
                </div>
                {overrideError && <div style={{ fontFamily: 'var(--font-inter)', fontSize: '12px', color: RED, marginTop: '8px' }}>{overrideError}</div>}
              </div>
            </div>
          )}

          {/* One save bar for the whole week */}
          {unsavedCalls > 0 && (
            <div style={{ position: 'fixed', left: '50%', bottom: '24px', transform: 'translateX(-50%)', zIndex: 50, display: 'flex', alignItems: 'center', gap: '12px', padding: '10px 12px 10px 20px', background: '#0d1e36', borderRadius: '14px', boxShadow: '0 10px 30px rgba(0,0,0,0.25)', maxWidth: 'calc(100vw - 32px)', boxSizing: 'border-box' as const }}>
              <span style={{ fontFamily: 'var(--font-inter)', fontSize: '13px', color: '#ffffff', whiteSpace: 'nowrap' as const }}>{unsavedCalls} {unsavedCalls === 1 ? 'call' : 'calls'} changed</span>
              <button onClick={() => setCallEdits({})} style={{ ...ghostBtn, color: 'rgba(255,255,255,0.75)', border: '0.5px solid rgba(255,255,255,0.25)' }}>Discard</button>
              <button onClick={saveSchedule} disabled={scheduleSaving} style={primaryBtn(!scheduleSaving)}>{scheduleSaving ? 'Saving…' : 'Save schedule'}</button>
            </div>
          )}
        </div>
      )}
      {/* ═══════════ MESSAGES ═══════════ */}
      {activeTab === 'messages' && (() => {
        const visible = messages.filter(m => messageFilter === 'all' || (messageFilter === 'open' ? !m.handled : m.handled))
        return (
          <div>
            <div style={{ display: 'flex', alignItems: 'flex-end', gap: '12px', marginBottom: '14px', flexWrap: 'wrap' as const }}>
              <div style={{ flex: 1, minWidth: '240px' }}>
                <div style={sectionTitle}>Contact messages</div>
                <div style={{ fontFamily: 'var(--font-inter)', fontSize: '12px', color: textMuted, marginTop: '4px' }}>Everything sent through the Contact page. Reply by email, then mark the message as handled.</div>
              </div>
              <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' as const }}>
                {([['open', `Open ${messages.filter(m => !m.handled).length}`], ['handled', `Handled ${messages.filter(m => m.handled).length}`], ['all', `All ${messages.length}`]] as const).map(([k, l]) => (
                  <button key={k} onClick={() => setMessageFilter(k)} style={pill(messageFilter === k)}>{l}</button>
                ))}
              </div>
            </div>
            <div style={{ ...card, overflow: 'hidden' }}>
              {messagesLoading ? (
                <div style={emptyState}>Loading messages…</div>
              ) : !messagesAvailable ? (
                <div style={emptyState}>The messages table does not exist yet. Run supabase/public-site.sql in the Supabase SQL Editor.</div>
              ) : visible.length === 0 ? (
                <div style={emptyState}>{messageFilter === 'open' ? 'No open messages' : 'No messages'}</div>
              ) : visible.map((m, idx) => {
                const expanded = openMessage === m.id
                return (
                  <div key={m.id} style={{ padding: '14px 22px', borderBottom: idx < visible.length - 1 ? `0.5px solid ${tableBorder}` : 'none', opacity: m.handled ? 0.65 : 1 }}>
                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: '14px', flexWrap: 'wrap' as const }}>
                      <div style={{ flex: 1, minWidth: '220px', cursor: 'pointer' }} onClick={() => setOpenMessage(expanded ? null : m.id)}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' as const }}>
                          {!m.handled && <span style={{ width: '7px', height: '7px', borderRadius: '50%', background: BRAND, flexShrink: 0 }} />}
                          <span style={{ fontFamily: 'var(--font-inter)', fontSize: '13px', fontWeight: 600, color: textPrimary }}>{m.name}</span>
                          <span style={{ fontFamily: 'var(--font-inter)', fontSize: '12px', color: textMuted }}>{m.email}</span>
                        </div>
                        <div style={{ fontFamily: 'var(--font-inter)', fontSize: '10px', fontWeight: 600, color: accent, letterSpacing: '0.06em', textTransform: 'uppercase' as const, marginTop: '4px' }}>{SUBJECT_LABELS[m.subject] || m.subject} · {formatDate(m.created_at)}</div>
                        <div style={{ fontFamily: 'var(--font-inter)', fontSize: '13px', color: textMuted, marginTop: '6px', lineHeight: 1.6, whiteSpace: expanded ? 'pre-wrap' as const : 'nowrap' as const, overflow: 'hidden', textOverflow: 'ellipsis' }}>{m.message}</div>
                      </div>
                      <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' as const }}>
                        {isPending('message', m.id) ? (
                          renderConfirm('Delete message?', 'Delete', () => deleteMessage(m.id))
                        ) : (
                          <>
                            <a href={`mailto:${m.email}?subject=${encodeURIComponent('Re: your message to Flow Capitals')}`} style={{ ...ghostBtn, textDecoration: 'none', display: 'inline-block' }}>Reply</a>
                            <button onClick={() => toggleMessageHandled(m)} style={ghostBtn}>{m.handled ? 'Reopen' : 'Mark handled'}</button>
                            <button onClick={() => setPending({ type: 'message', id: m.id })} style={dangerBtn}>Delete</button>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        )
      })()}
    </div>
  )
}
