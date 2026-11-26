import { useEffect, useRef, useState } from 'react'
import { useInView } from '../lib/useInView'
import { WEDDING } from '../data/wedding'

const TARGET = new Date(WEDDING.date.iso).getTime()

function parts(now) {
  let s = Math.max(0, Math.floor((TARGET - now) / 1000))
  const d = Math.floor(s / 86400); s -= d * 86400
  const h = Math.floor(s / 3600); s -= h * 3600
  const m = Math.floor(s / 60); s -= m * 60
  return { d, h, m, s, done: TARGET <= now }
}
const pad = (n) => String(n).padStart(2, '0')

/** One-line live countdown: 79 days · 04 hrs · 12 min · 09 sec (ticks only while visible). */
export default function Countdown() {
  const ref = useRef(null)
  const inView = useInView(ref, { rootMargin: '60px 0px' })
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    if (!inView) return
    setNow(Date.now())
    const id = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(id)
  }, [inView])

  const p = parts(now)
  const Unit = ({ v, u }) => (
    <span className="inline-flex items-baseline gap-[3px]">
      <span className="font-display font-semibold text-wine" style={{ fontSize: 'clamp(20px, 6.4vw, 26px)' }}>{v}</span>
      <span className="font-sans font-medium uppercase text-ink-soft" style={{ fontSize: 'clamp(9px, 2.7vw, 11px)', letterSpacing: '.08em' }}>{u}</span>
    </span>
  )
  const Dot = () => <span className="text-gold" style={{ fontSize: 'clamp(12px, 3.6vw, 15px)' }}>·</span>

  return (
    <div ref={ref} className="flex items-baseline justify-center gap-[clamp(5px,1.8vw,10px)] whitespace-nowrap tabular-nums" aria-live="off">
      {p.done ? (
        <span className="font-display text-2xl italic text-wine">Just married ✦</span>
      ) : (
        <>
          <Unit v={p.d} u="days" /><Dot />
          <Unit v={pad(p.h)} u="hrs" /><Dot />
          <Unit v={pad(p.m)} u="min" /><Dot />
          <Unit v={pad(p.s)} u="sec" />
        </>
      )}
    </div>
  )
}
