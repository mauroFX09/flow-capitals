'use client'
import type { CSSProperties } from 'react'

// Shared, quiet loading states for the dashboard.
// Skeletons keep the page's shape while data loads, so nothing jumps around.

function shimmer(dark: boolean): CSSProperties {
  const base = dark ? 'rgba(255,255,255,0.04)' : 'rgba(26,26,26,0.045)'
  const shine = dark ? 'rgba(255,255,255,0.09)' : 'rgba(26,26,26,0.08)'
  return {
    backgroundColor: base,
    backgroundImage: `linear-gradient(90deg, ${base} 0px, ${shine} 120px, ${base} 240px)`,
    backgroundSize: '800px 100%',
    animation: 'fcShimmer 1.4s ease-in-out infinite',
  }
}

export function SkeletonBlock({ dark, width = '100%', height = 16, radius = 8, style }: { dark: boolean; width?: number | string; height?: number | string; radius?: number; style?: CSSProperties }) {
  return <div style={{ width, height, borderRadius: radius, ...shimmer(dark), ...style }} />
}

// Skeleton for a list or grid inside a page (posts, trades, courses).
export function ListSkeleton({ dark, rows = 4, height = 72, grid = false }: { dark: boolean; rows?: number; height?: number; grid?: boolean }) {
  const card: CSSProperties = {
    background: dark ? '#0f1825' : '#ffffff',
    border: `0.5px solid ${dark ? 'rgba(255,255,255,0.07)' : 'rgba(26,26,26,0.08)'}`,
    borderRadius: 14,
    padding: 16,
    display: 'flex',
    flexDirection: 'column',
    gap: 10,
  }
  return (
    <div className="fc-page-enter" style={grid
      ? { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 16 }
      : { display: 'flex', flexDirection: 'column', gap: 10 }}>
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} style={{ ...card, minHeight: height, opacity: 1 - i * 0.12 }}>
          <SkeletonBlock dark={dark} width="38%" height={12} />
          <SkeletonBlock dark={dark} width="72%" height={10} />
          {grid && <SkeletonBlock dark={dark} height={height - 70} radius={10} />}
        </div>
      ))}
    </div>
  )
}

// Full-page skeleton: title, a row of stat cards and a large panel.
export function PageSkeleton({ dark, stats = 4, bg }: { dark: boolean; stats?: number; bg?: string }) {
  const card: CSSProperties = {
    background: dark ? '#0f1825' : '#ffffff',
    border: `0.5px solid ${dark ? 'rgba(255,255,255,0.07)' : 'rgba(26,26,26,0.08)'}`,
    borderRadius: 16,
    padding: 18,
  }
  return (
    <div className="fc-page-enter" style={{ minHeight: '100vh', background: bg ?? (dark ? '#080d14' : '#F5F2EC'), padding: 'clamp(20px, 4vw, 40px)', boxSizing: 'border-box' }}>
      <SkeletonBlock dark={dark} width={90} height={10} style={{ marginBottom: 14 }} />
      <SkeletonBlock dark={dark} width="min(320px, 70%)" height={30} radius={10} style={{ marginBottom: 28 }} />
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 14, marginBottom: 20 }}>
        {Array.from({ length: stats }).map((_, i) => (
          <div key={i} style={card}>
            <SkeletonBlock dark={dark} width="50%" height={9} style={{ marginBottom: 14 }} />
            <SkeletonBlock dark={dark} width="70%" height={22} radius={8} />
          </div>
        ))}
      </div>
      <div style={{ ...card, height: 280 }}>
        <SkeletonBlock dark={dark} width="30%" height={12} style={{ marginBottom: 20 }} />
        <SkeletonBlock dark={dark} height={200} radius={12} />
      </div>
    </div>
  )
}

// Branded splash used once, while the dashboard checks who is signed in.
export function BrandSplash({ dark }: { dark: boolean }) {
  return (
    <div style={{ background: dark ? '#080d14' : '#F5F2EC', minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 22 }}>
      <div style={{ width: 40, height: 40, border: '1.5px solid #2B5EA7', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ width: 10, height: 10, background: '#2B5EA7', borderRadius: 3, animation: 'fcBreathe 1.6s ease-in-out infinite' }} />
      </div>
      <div style={{ width: 120, height: 2, borderRadius: 2, background: dark ? 'rgba(255,255,255,0.08)' : 'rgba(43,94,167,0.12)', overflow: 'hidden' }}>
        <div style={{ width: '40%', height: '100%', background: dark ? '#7aaee8' : '#2B5EA7', borderRadius: 2, animation: 'fcSlide 1.1s ease-in-out infinite' }} />
      </div>
    </div>
  )
}
