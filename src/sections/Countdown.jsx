import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion, useInView, useScroll, useTransform } from 'framer-motion'
import { WEDDING } from '../data/wedding.js'
import SectionHead from '../components/SectionHead.jsx'
import Reveal from '../components/Reveal.jsx'
import { Mandala } from '../components/Ornaments.jsx'
import { downloadIcs } from '../lib/calendar.js'
import { EASE } from '../lib/motion.js'
import './Countdown.css'

const TZ = 'Asia/Kolkata'
const TARGET = Date.parse(WEDDING.date.iso)

/* IST calendar parts of an ISO timestamp */
function istParts(iso) {
  const d = new Date(iso)
  const f = new Intl.DateTimeFormat('en-GB', { timeZone: TZ, year: 'numeric', month: 'numeric', day: 'numeric' })
  const o = Object.fromEntries(f.formatToParts(d).map((p) => [p.type, p.value]))
  return { y: +o.year, m: +o.month - 1, d: +o.day }
}
const MUHURAT = new Date(WEDDING.date.iso).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit', timeZone: TZ }).toUpperCase()

/* ── live countdown ────────────────────────────────────────────────────────── */
function useCountdown() {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    if (Date.now() >= TARGET) return undefined
    const t = setInterval(() => {
      const n = Date.now()
      setNow(n)
      if (n >= TARGET) clearInterval(t)
    }, 1000)
    return () => clearInterval(t)
  }, [])
  const diff = Math.max(0, TARGET - now)
  const s = Math.floor(diff / 1000)
  return { done: diff <= 0, days: Math.floor(s / 86400), hours: Math.floor((s % 86400) / 3600), minutes: Math.floor((s % 3600) / 60), seconds: s % 60 }
}

function FlipTile({ value, label, pad = 2 }) {
  const v = String(value).padStart(pad, '0')
  return (
    <div className="countdown__tile">
      <div className="countdown__tile-face" aria-hidden="true">
        <AnimatePresence initial={false}>
          <motion.span
            key={v}
            className="countdown__tile-num"
            initial={{ rotateX: -90, opacity: 0 }}
            animate={{ rotateX: 0, opacity: 1 }}
            exit={{ rotateX: 90, opacity: 0 }}
            transition={{ duration: 0.5, ease: EASE }}
          >
            {v}
          </motion.span>
        </AnimatePresence>
        <i className="countdown__tile-hinge" />
      </div>
      <span className="countdown__tile-label">{label}</span>
    </div>
  )
}

function Timer() {
  const c = useCountdown()
  if (c.done) {
    return (
      <Reveal variant="zoom" className="countdown__married">
        <svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 28S3 20 3 11.5A6.5 6.5 0 0 1 16 8a6.5 6.5 0 0 1 13 3.5C29 20 16 28 16 28z" /></svg>
        <p className="countdown__married-title">Just Married</p>
        <p className="countdown__married-sub">
          {WEDDING.groom.name} &amp; {WEDDING.bride.name} began forever on {WEDDING.date.pretty}. Thank you for your blessings!
        </p>
      </Reveal>
    )
  }
  return (
    <Reveal stagger={0.1} className="countdown__timer" role="timer" aria-live="off">
      <p className="sr-only">
        {c.days} days, {c.hours} hours, {c.minutes} minutes to go
      </p>
      {[
        [c.days, 'Days', c.days > 99 ? 3 : 2],
        [c.hours, 'Hours'],
        [c.minutes, 'Minutes'],
        [c.seconds, 'Seconds'],
      ].map(([v, l, pad]) => (
        <Reveal.Item key={l} variant="flip" style={{ transformPerspective: 700 }}>
          <FlipTile value={v} label={l} pad={pad} />
        </Reveal.Item>
      ))}
    </Reveal>
  )
}

/* ── big date reveal ───────────────────────────────────────────────────────── */
function DateReveal() {
  const D = WEDDING.date
  return (
    <div className="countdown__date">
      <Reveal variant="down" className="countdown__month">{D.month}</Reveal>
      <div className="countdown__row">
        <Reveal variant="left" delay={0.25} className="countdown__side">{D.weekday}</Reveal>
        <motion.div
          className="countdown__day"
          initial={{ rotateX: -110, opacity: 0, y: -30 }}
          whileInView={{ rotateX: 0, opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.6 }}
          transition={{ type: 'spring', stiffness: 70, damping: 11, delay: 0.15 }}
          style={{ transformPerspective: 700, transformOrigin: '50% 0%' }}
        >
          <span className="countdown__day-num">{D.day}</span>
        </motion.div>
        <Reveal variant="right" delay={0.25} className="countdown__side">{D.year}</Reveal>
      </div>
      <Reveal variant="up" delay={0.4} className="countdown__muhurat">
        Shubh Muhurat <b>{MUHURAT}</b> <span aria-hidden="true">·</span> {WEDDING.city}
      </Reveal>
      <Reveal variant="blur" delay={0.55} className="countdown__tithi" lang="hi">{D.hindi}</Reveal>
    </div>
  )
}

/* ── February calendar ─────────────────────────────────────────────────────── */
const WEEK = ['S', 'M', 'T', 'W', 'T', 'F', 'S']

/* the deeper (lower-luminance) of an event's two colours — readable on gold/white */
const lum = (hex) => {
  const n = parseInt(hex.slice(1), 16)
  return 0.2126 * ((n >> 16) & 255) + 0.7152 * ((n >> 8) & 255) + 0.0722 * (n & 255)
}
const dotColor = (ev) => (lum(ev.colors[0]) <= lum(ev.colors[1]) ? ev.colors[0] : ev.colors[1])
const fmtDay = (y, m, d) => new Date(Date.UTC(y, m, d, 6)).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', timeZone: TZ })

function MiniCalendar() {
  const main = istParts(WEDDING.date.iso)
  const { cells, byDay } = useMemo(() => {
    const first = new Date(Date.UTC(main.y, main.m, 1)).getUTCDay() // 1 Feb 2027 → Monday (1)
    const len = new Date(Date.UTC(main.y, main.m + 1, 0)).getUTCDate()
    const byDay = {}
    for (const ev of WEDDING.events) {
      const p = istParts(ev.start)
      if (p.y === main.y && p.m === main.m) (byDay[p.d] ||= []).push(ev)
    }
    const cells = [...Array(first).fill(null), ...Array.from({ length: len }, (_, i) => i + 1)]
    while (cells.length % 7) cells.push(null)
    return { cells, byDay }
  }, [main.y, main.m])
  const [sel, setSel] = useState(main.d)
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, amount: 0.5 })
  /* observe an untransformed wrapper: the card's own flip-in transform shrinks its hit-box */
  const wrap = useRef(null)
  const shown = useInView(wrap, { once: true, amount: 0.15 })
  const monthName = new Date(Date.UTC(main.y, main.m, 1)).toLocaleDateString('en-GB', { month: 'long', timeZone: 'UTC' })
  const selEvents = byDay[sel] || []

  return (
    <div ref={wrap} className="countdown__cal-wrap">
    <motion.div
      className="countdown__cal"
      initial={{ opacity: 0, rotateX: -55, y: 40 }}
      animate={shown ? { opacity: 1, rotateX: 0, y: 0 } : undefined}
      transition={{ duration: 1, ease: EASE }}
      style={{ transformPerspective: 1000, transformOrigin: '50% 0%' }}
    >
      <div className="countdown__cal-head">
        <span className="countdown__cal-kicker">Mark your calendar</span>
        <span className="countdown__cal-title">{monthName} <b>{main.y}</b></span>
      </div>
      <div className="countdown__cal-grid" ref={ref} role="group" aria-label={`${monthName} ${main.y}`}>
        {WEEK.map((w, i) => <span key={i} className="countdown__cal-wd" aria-hidden="true">{w}</span>)}
        {cells.map((d, i) => {
          if (!d) return <span key={`e${i}`} className="countdown__cal-cell countdown__cal-cell--empty" />
          const evs = byDay[d]
          const isMain = d === main.d
          if (!evs) return <span key={d} className="countdown__cal-cell">{d}</span>
          return (
            <motion.button
              key={d}
              type="button"
              className={`countdown__cal-cell countdown__cal-cell--event${isMain ? ' countdown__cal-cell--main' : ''}${sel === d ? ' is-sel' : ''}`}
              onClick={() => setSel(d)}
              aria-pressed={sel === d}
              aria-label={`${fmtDay(main.y, main.m, d)}: ${evs.map((e) => e.name).join(', ')}`}
              initial={{ scale: 0.4, opacity: 0 }}
              animate={inView ? { scale: 1, opacity: 1 } : undefined}
              transition={{ type: 'spring', stiffness: 260, damping: 15, delay: 0.25 + (d - 9) * 0.12 }}
              whileTap={{ scale: 0.9 }}
            >
              <span className="countdown__cal-num">{d}</span>
              <span className="countdown__cal-dots" aria-hidden="true">
                {evs.map((e) => <i key={e.id} style={{ background: dotColor(e) }} />)}
              </span>
              {isMain && (
                <svg className="countdown__cal-ring" viewBox="0 0 100 100" aria-hidden="true">
                  <motion.path
                    d="M54 9 C80 9 95 30 91 55 C87 80 63 94 40 89 C17 84 5 62 10 40 C15 20 33 8 60 13"
                    initial={{ pathLength: 0 }}
                    animate={inView ? { pathLength: 1 } : undefined}
                    transition={{ duration: 1.5, ease: 'easeInOut', delay: 0.9 }}
                  />
                  <motion.path
                    className="countdown__cal-heart"
                    d="M86 6 c-3 -5 -10 -3 -9 3 c1 5 9 9 9 9 s8 -4 9 -9 c1 -6 -6 -8 -9 -3z"
                    initial={{ pathLength: 0, fillOpacity: 0 }}
                    animate={inView ? { pathLength: 1, fillOpacity: 1 } : undefined}
                    transition={{ duration: 0.8, delay: 2.3 }}
                  />
                </svg>
              )}
            </motion.button>
          )
        })}
      </div>
      <div className="countdown__cal-detail" aria-live="polite">
        <AnimatePresence mode="wait">
          <motion.div
            key={sel}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.3 }}
          >
            <span className="countdown__cal-when">{fmtDay(main.y, main.m, sel)}</span>
            <span className="countdown__cal-evs">
              {selEvents.map((e) => (
                <a key={e.id} href={`#${e.id}`} className="countdown__cal-chip">
                  <i style={{ background: dotColor(e) }} />
                  {e.name}
                </a>
              ))}
            </span>
          </motion.div>
        </AnimatePresence>
      </div>
    </motion.div>
    </div>
  )
}

/* deterministic twinkles */
const SPARKS = Array.from({ length: 16 }, (_, i) => ({
  left: `${(i * 37 + 11) % 97}%`,
  top: `${(i * 53 + 7) % 93}%`,
  size: 8 + ((i * 7) % 4) * 4,
  delay: `${(i * 0.37) % 3}s`,
  dur: `${2.4 + (i % 4) * 0.6}s`,
}))

export default function Countdown() {
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const mRotate = useTransform(scrollYProgress, [0, 1], [-40, 80])
  const mScale = useTransform(scrollYProgress, [0, 0.5, 1], [0.85, 1.05, 0.9])
  const dateY = useTransform(scrollYProgress, [0, 1], [40, -40])

  return (
    <section id="countdown" className="sec countdown" ref={ref}>
      <div className="countdown__bg" aria-hidden="true">
        <motion.div className="countdown__mandala" style={{ rotate: mRotate, scale: mScale }}>
          <Mandala size={760} spin={180} />
        </motion.div>
        {SPARKS.map((s, i) => (
          <svg
            key={i}
            className="countdown__spark"
            viewBox="0 0 20 20"
            style={{ left: s.left, top: s.top, width: s.size, height: s.size, animationDelay: s.delay, animationDuration: s.dur }}
          >
            <path d="M10 0 C11 7 13 9 20 10 C13 11 11 13 10 20 C9 13 7 11 0 10 C7 9 9 7 10 0Z" />
          </svg>
        ))}
        <div className="countdown__trim countdown__trim--top" />
        <div className="countdown__trim countdown__trim--bot" />
      </div>

      <div className="sec__inner">
        <SectionHead
          hindi="शुभ विवाह"
          kicker="The auspicious day"
          title="Save the Date"
          sub={`${WEDDING.groom.name} & ${WEDDING.bride.name} are getting married`}
        />
        <div className="countdown__grid">
          <motion.div className="countdown__main" style={{ y: dateY }}>
            <DateReveal />
            <Timer />
          </motion.div>
          <div className="countdown__side-col">
            <MiniCalendar />
            <Reveal variant="up" delay={0.2} className="countdown__cta">
              <button type="button" className="btn countdown__btn" onClick={() => downloadIcs(WEDDING.events)}>
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3v3M17 3v3M4 8h16M5 5h14a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zM12 11v6M9 14h6" /></svg>
                Add all events to calendar
              </button>
              <small>{WEDDING.events.length} functions · works with Google, Apple &amp; Outlook</small>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  )
}
