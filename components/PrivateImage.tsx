'use client'
import { useEffect, useState, type CSSProperties } from 'react'
import { supabase } from '@/lib/supabase'

// Shows an image from the private trade-screenshots bucket.
// Trades store the old public link; we turn it into a short-lived signed link that only the owner can get.
export function screenshotPath(url: string) {
  return url.includes('/trade-screenshots/') ? decodeURIComponent(url.split('/trade-screenshots/')[1].split('?')[0]) : url
}

export default function PrivateImage({ url, alt, style }: { url: string; alt: string; style?: CSSProperties }) {
  const [src, setSrc] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    supabase.storage.from('trade-screenshots').createSignedUrl(screenshotPath(url), 60 * 60).then(({ data }) => {
      if (cancelled) return
      // Fall back to the stored link if signing fails (e.g. before the database update is run).
      setSrc(data?.signedUrl ?? url)
    })
    return () => { cancelled = true }
  }, [url])

  if (!src) return <div style={{ ...style, background: 'rgba(128,128,128,0.12)' }} />
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt={alt} style={style} />
}
