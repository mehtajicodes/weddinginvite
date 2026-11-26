import { useEffect, useRef, useState } from 'react'
import { useAssets } from '../lib/assets'
import { WEDDING } from '../data/wedding'
import { fx } from '../lib/fx'
import { googleCalendarUrl, icsDataUrl } from '../lib/calendar'
import Section from '../components/Section'
import Reveal from '../components/Reveal'
import Countdown from '../components/Countdown'

const PAPER_H = 430 // height of the unrolled scroll (px)

/** Save the Date — drag (or tap) the tassel to unroll the scroll. */
export default function SaveTheDate() {
  const { art } = useAssets()
  const [opened, setOpened] = useState(false)
  const [started, setStarted] = useState(false)
  const k = useRef(0) // 0 = rolled, 1 = open
  const outerRef = useRef(null)
  const innerRef = useRef(null)
  const rollerRef = useRef(null)
  const cardRef = useRef(null)
  const drag = useRef(null)
  const anim = useRef(0)

  const apply = (v) => {
    k.current = v
    const off = (1 - v) * PAPER_H
    if (outerRef.current) outerRef.current.style.transform = `translate3d(0, ${-off}px, 0)`
    if (innerRef.current) innerRef.current.style.transform = `translate3d(0, ${off}px, 0)`
    if (rollerRef.current) rollerRef.current.style.transform = `translate3d(0, ${v * PAPER_H}px, 0)`
  }

  useEffect(() => { apply(0); return () => cancelAnimationFrame(anim.current) }, [])

  const animateTo = (target, done) => {
    cancelAnimationFrame(anim.current)
    const from = k.current
    const dur = Math.abs(target - from) * (target === 1 ? 1300 : 500) + 120
    const t0 = performance.now()
    const ease = (t) => 1 - Math.pow(1 - t, 3)
    const step = (now) => {
      const t = Math.min(1, (now - t0) / dur)
      apply(from + (target - from) * ease(t))
      if (t < 1) anim.current = requestAnimationFrame(step)
      else done && done()
    }
    anim.current = requestAnimationFrame(step)
  }

  const finish = () => {
    if (opened) return
    setStarted(true)
    animateTo(1, () => {
      setOpened(true)
      const r = cardRef.current?.getBoundingClientRect()
      if (r) fx.burst(r.left + r.width / 2, r.top + Math.min(r.height / 2, window.innerHeight / 2), { count: 70 })
    })
  }

  const onDown = (e) => {
    if (opened) return
    cancelAnimationFrame(anim.current)
    e.currentTarget.setPointerCapture?.(e.pointerId)
    drag.current = { y: e.clientY, k: k.current, moved: 0 }
    setStarted(true)
  }
  const onMove = (e) => {
    const d = drag.current
    if (!d) return
    const dy = e.clientY - d.y
    d.moved = Math.max(d.moved, Math.abs(dy))
    apply(Math.max(0, Math.min(1, d.k + dy / PAPER_H)))
  }
  const onUp = () => {
    const d = drag.current
    drag.current = null
    if (!d) return
    if (d.moved < 8 || k.current > 0.32) finish()
    else animateTo(0)
  }

  const { date, venue } = WEDDING

  return (
    <Section id="save-the-date" className="px-5 pb-14 pt-16">
      <style>{`
        @keyframes std-finger { 0% { transform: translate3d(0,-6px,0); opacity: 0 } 15% { opacity: 1 } 70% { transform: translate3d(0,70px,0); opacity: 1 } 100% { transform: translate3d(0,80px,0); opacity: 0 } }
        @keyframes std-tassel { 0%,100% { transform: rotate(-4deg) } 50% { transform: rotate(4deg) } }
      `}</style>
      <Reveal as="p" className="eyebrow">Mark your calendar</Reveal>
      <Reveal as="h2" delay={0.1} className="section-title mt-2">Save the Date</Reveal>
      <Reveal as="p" delay={0.2} className="small-text mt-2 text-center">
        {opened ? 'We would love for you to be there' : 'Pull the tassel to unroll the scroll'}
      </Reveal>

      <div className="relative mx-auto mt-8" style={{ width: 'min(86vw, 340px)', height: PAPER_H + 40 }}>
        {!started && (
          <div className="pointer-events-none absolute left-1/2 top-[150px] flex -translate-x-1/2 flex-col items-center gap-2 text-gold-deep/70" aria-hidden="true">
            <span className="h-[150px] w-px" style={{ background: 'repeating-linear-gradient(180deg, rgba(156,122,60,.6) 0 4px, transparent 4px 9px)' }} />
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M6 9l6 6 6-6" /></svg>
            <span className="font-sans text-[10px] font-semibold uppercase tracking-[0.3em]">Pull down</span>
          </div>
        )}
        {/* golden rod */}
        <div className="absolute -left-4 -right-4 top-0 z-30 h-[16px] rounded-full"
          style={{ background: 'linear-gradient(180deg,#f8e7b6 0%,#d6b062 40%,#9c7a3c 75%,#c9a45c 100%)', boxShadow: '0 4px 8px -3px rgba(74,18,32,.45)' }}>
          {['-left-2', '-right-2'].map((c) => (
            <span key={c} className={`absolute ${c} top-1/2 h-[24px] w-[24px] -translate-y-1/2 rounded-full`}
              style={{ background: 'radial-gradient(circle at 35% 30%, #fff3c8, #c9a45c 55%, #8a6424)' }} />
          ))}
        </div>

        {/* paper window: visible part grows downward while the content stays still */}
        <div className="absolute inset-x-0 top-[10px] overflow-hidden" style={{ height: PAPER_H }}>
          <div ref={outerRef} className="h-full w-full overflow-hidden will-transform">
            <div ref={innerRef} className="h-full w-full will-transform">
              <div ref={cardRef} className="paper relative h-full w-full overflow-hidden" style={{ boxShadow: 'inset 0 10px 14px -10px rgba(110,80,40,.35)' }}>
                <div className="absolute inset-[10px] border border-gold" />
                <div className="absolute inset-[15px] border border-gold/60" />
                {[
                  { top: 4, left: 4 }, { top: 4, right: 4, sx: -1 }, { bottom: 4, left: 4, sy: -1 }, { bottom: 4, right: 4, sx: -1, sy: -1 },
                ].map((p, i) => (
                  <img key={i} src={art('corner_rose')} alt="" className="absolute w-[78px]"
                    style={{ top: p.top, left: p.left, right: p.right, bottom: p.bottom, transform: `scale(${p.sx || 1}, ${p.sy || 1})` }} />
                ))}
                <div className="relative flex h-full flex-col items-center justify-center px-10 text-center">
                  <img src={art('ganesh')} alt="Shri Ganesh" className="w-[58px]" />
                  <p className="eyebrow mt-3">The wedding of</p>
                  <p className="mt-1 font-display text-[19px] italic text-wine">{WEDDING.groom.name} &amp; {WEDDING.bride.name}</p>
                  <p className="mt-4 font-sans text-[12px] font-semibold uppercase tracking-[0.3em] text-ink-soft">{date.dayName}</p>
                  <div className="mt-1 flex items-center gap-3">
                    <span className="gold-rule w-10" />
                    <span className="font-display font-semibold leading-none text-wine" style={{ fontSize: 76 }}>{date.day}</span>
                    <span className="gold-rule w-10" />
                  </div>
                  <p className="mt-1 font-display text-[24px] text-wine">{date.month} {date.year}</p>
                  <img src={art('divider')} alt="" className="mt-3 w-[160px]" />
                  <p className="mt-2 font-sans text-[13px] font-medium text-ink">Pheras at {date.pheras}</p>
                  <p className="mt-1 font-sans text-[12px] text-ink-soft">{venue.name}</p>
                </div>
                {opened && [
                  { l: '18%', t: '22%', d: 0 }, { l: '80%', t: '30%', d: 0.6 }, { l: '14%', t: '70%', d: 1.1 }, { l: '84%', t: '74%', d: 0.3 }, { l: '50%', t: '12%', d: 0.9 },
                ].map((s, i) => (
                  <img key={i} src={art('sparkle')} alt="" className="anim-twinkle absolute w-[22px]" style={{ left: s.l, top: s.t, animationDelay: `${s.d}s` }} />
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* rolled bottom of the scroll + tassel (moves down as it unrolls) */}
        <div ref={rollerRef} className="absolute inset-x-0 top-[6px] z-20 will-transform">
          <div className="mx-[-6px] h-[22px] rounded-full"
            style={{ background: 'linear-gradient(180deg,#e9dcc4 0%,#fffaf0 35%,#e2cfae 70%,#b89a6c 100%)', boxShadow: '0 6px 10px -4px rgba(74,18,32,.35)' }} />
          <div className="absolute left-1/2 top-[14px] -translate-x-1/2" style={{ display: opened ? 'none' : 'block' }}>
            <button
              type="button"
              aria-label="Pull to reveal the date"
              className="relative flex h-[120px] w-[64px] cursor-grab items-start justify-center active:cursor-grabbing"
              style={{ touchAction: 'none' }}
              onPointerDown={onDown}
              onPointerMove={onMove}
              onPointerUp={onUp}
              onPointerCancel={onUp}
              onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); finish() } }}
            >
              <img src={art('tassel')} alt="" className="w-[38px] origin-top" style={{ animation: 'std-tassel 2.6s ease-in-out infinite' }} />
            </button>
            {!started && (
              <svg className="pointer-events-none absolute left-[38px] top-[34px]" width="40" height="48" viewBox="0 0 40 48" style={{ animation: 'std-finger 2s ease-in-out infinite' }} aria-hidden="true">
                <path d="M14 4c0-2 1.6-3.4 3.4-3.4S20.8 2 20.8 4v16l1.2-.6c1.8-.8 3.8.2 4.2 2l.2.8 1-.4c1.8-.6 3.6.4 4 2.2l.2.8.8-.2c1.8-.4 3.4.8 3.6 2.6l.6 8c.4 6-3.6 11-9.6 11h-4.8c-3 0-5.6-1.4-7.4-3.8L5 30.2c-1.2-1.6-.8-3.8.8-4.8 1.4-.8 3.2-.6 4.2.6L14 30V4z"
                  fill="#fffaf2" stroke="#6e1f2f" strokeWidth="1.6" strokeLinejoin="round" />
              </svg>
            )}
          </div>
        </div>
      </div>

      <div className="mt-8 flex flex-col items-center gap-5">
        <Countdown />
        <div className="flex flex-col items-center gap-2">
          <a className="btn-gold" href={googleCalendarUrl()} target="_blank" rel="noopener noreferrer">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M16 3v4M8 3v4M3 10h18M12 14v4M10 16h4" /></svg>
            Add to calendar
          </a>
          <a className="font-sans text-[11px] text-ink-soft underline decoration-gold/60 underline-offset-4" href={icsDataUrl()} download="wedding.ics">
            Apple / Outlook (.ics)
          </a>
        </div>
      </div>
    </Section>
  )
}
