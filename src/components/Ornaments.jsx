/* Small shared SVG ornaments. All use currentColor unless noted, so colour them with CSS `color`.
   Their ambient loops are plain CSS animations (keyframes `orn-*` in base.css): cheaper than JS
   loops, and paused automatically while their section is off screen (see .sec.is-offscreen). */
import { useId } from 'react'

export function Divider({ className = '', style }) {
  return (
    <svg className={`divider ${className}`} style={style} viewBox="0 0 240 24" fill="none" aria-hidden="true">
      <path d="M4 12h84M152 12h84" stroke="currentColor" strokeWidth="1" strokeLinecap="round" />
      <path d="M88 12c8-8 16-8 22 0-6 8-14 8-22 0zM152 12c-8-8-16-8-22 0 6 8 14 8 22 0z" stroke="currentColor" strokeWidth="1" />
      <path d="M120 3l5 9-5 9-5-9z" fill="currentColor" />
      <circle cx="4" cy="12" r="2" fill="currentColor" />
      <circle cx="236" cy="12" r="2" fill="currentColor" />
    </svg>
  )
}

/* Marigold toran (hanging garland) across the top of a section. Swings gently. */
export function Toran({ count = 11, className = '', style }) {
  const w = 400
  const step = w / (count - 1)
  return (
    <svg className={`toran ${className}`} style={{ width: '100%', height: 'auto', ...style }} viewBox="0 0 400 70" preserveAspectRatio="none" aria-hidden="true">
      <path d="M0 6 Q100 26 200 6 T400 6" stroke="#4f7a28" strokeWidth="3" fill="none" />
      {Array.from({ length: count }).map((_, i) => {
        const x = i * step
        const len = 26 + (i % 2) * 14
        return (
          // each strand swings from its own top (transform-box: fill-box in .orn-strand)
          <g
            key={i}
            className="orn-strand"
            style={{ animationDuration: `${3 + (i % 3) * 0.6}s`, animationDelay: `${-i * 0.15}s` }}
          >
            <line x1={x} y1="8" x2={x} y2={8 + len} stroke="#4f7a28" strokeWidth="1.2" />
            {[0, 1, 2].map((k) => (
              <circle key={k} cx={x} cy={14 + k * ((len - 8) / 2)} r={k === 2 ? 6 : 4.6} fill={k % 2 ? '#f28c28' : '#f7b32b'} />
            ))}
            <path d={`M${x - 4} ${len + 14} l4 8 l4 -8z`} fill="#4f7a28" />
          </g>
        )
      })}
    </svg>
  )
}

/* A lit diya with flickering flame. size in px. */
export function Diya({ size = 48, className = '', style }) {
  const uid = useId().replace(/:/g, '')
  const glow = `diya-glow-${uid}`
  const flame = `diya-flame-${uid}`
  return (
    <svg className={`diya ${className}`} width={size} height={size} viewBox="0 0 64 64" style={style} aria-hidden="true">
      <defs>
        <radialGradient id={glow} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ffd36b" stopOpacity=".9" />
          <stop offset="100%" stopColor="#ffd36b" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={flame} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fff6c4" />
          <stop offset="55%" stopColor="#ffb703" />
          <stop offset="100%" stopColor="#e85d04" />
        </linearGradient>
      </defs>
      <circle className="orn-diya-glow" cx="32" cy="26" r="20" fill={`url(#${glow})`} />
      {/* the flame flickers from its base at the wick (transform-box: fill-box) */}
      <path className="orn-diya-flame" d="M32 10c5 7 7 11 7 15a7 7 0 0 1-14 0c0-4 2-8 7-15z" fill={`url(#${flame})`} />
      <path d="M6 38h52c-2 10-12 18-26 18S8 48 6 38z" fill="#c2551b" />
      <path d="M6 38h52c-1 3-3 5-6 7H12c-3-2-5-4-6-7z" fill="#e07a2e" />
      <path d="M14 46h36" stroke="#f7b32b" strokeWidth="1.5" strokeDasharray="2 3" />
    </svg>
  )
}

/* Rotating mandala ring for backgrounds. */
export function Mandala({ size = 320, className = '', style, spin = 120 }) {
  return (
    <svg
      className={`mandala ${className}`}
      width={size}
      height={size}
      viewBox="0 0 200 200"
      style={{ animationDuration: `${spin}s`, ...style }}
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
    >
      <circle cx="100" cy="100" r="96" strokeWidth=".6" />
      <circle cx="100" cy="100" r="80" strokeWidth=".6" strokeDasharray="2 4" />
      <circle cx="100" cy="100" r="30" strokeWidth=".8" />
      {Array.from({ length: 16 }).map((_, i) => (
        <g key={i} transform={`rotate(${i * 22.5} 100 100)`}>
          <path d="M100 30c8 12 8 26 0 40-8-14-8-28 0-40z" strokeWidth=".8" />
          <path d="M100 6c5 6 5 14 0 20-5-6-5-14 0-20z" strokeWidth=".6" />
          <circle cx="100" cy="76" r="2" fill="currentColor" stroke="none" />
        </g>
      ))}
    </svg>
  )
}

/* Corner flourish — place absolutely; rotate via CSS for other corners. */
export function Corner({ size = 90, className = '', style }) {
  return (
    <svg className={`corner ${className}`} width={size} height={size} viewBox="0 0 100 100" fill="none" stroke="currentColor" style={style} aria-hidden="true">
      <path d="M4 96V30C4 15 15 4 30 4h66" strokeWidth="1.4" />
      <path d="M12 96V36c0-13 11-24 24-24h60" strokeWidth=".7" />
      <path d="M22 22c10 0 16 6 16 16-10 0-16-6-16-16z" fill="currentColor" fillOpacity=".25" strokeWidth=".8" />
      <circle cx="30" cy="30" r="3" fill="currentColor" stroke="none" />
      <path d="M50 12c6 4 6 10 0 14-6-4-6-10 0-14zM12 50c4 6 10 6 14 0-4-6-10-6-14 0z" strokeWidth=".8" />
    </svg>
  )
}
