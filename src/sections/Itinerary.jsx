import { useMemo, useRef } from 'react'
import { motion, useScroll, useSpring, useTransform } from 'framer-motion'
import { WEDDING } from '../data/wedding.js'
import SectionHead from '../components/SectionHead.jsx'
import Reveal from '../components/Reveal.jsx'
import { Corner } from '../components/Ornaments.jsx'
import EventIcon from './Itinerary.icons.jsx'
import './Itinerary.css'

const TZ = 'Asia/Kolkata'

/* relative luminance of a #rrggbb colour */
const lum = (hex) => {
  const n = parseInt(hex.slice(1), 16)
  const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => {
    const s = v / 255
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]
}

/* group WEDDING.events by their IST start date */
function useDays() {
  return useMemo(() => {
    const map = new Map()
    for (const ev of WEDDING.events) {
      const key = new Date(ev.start).toLocaleDateString('en-CA', { timeZone: TZ })
      if (!map.has(key)) map.set(key, [])
      map.get(key).push(ev)
    }
    return [...map.entries()].map(([key, events], i) => {
      const d = new Date(`${key}T12:00:00+05:30`)
      return {
        key,
        n: i + 1,
        label: d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', timeZone: TZ }),
        hindiDay: d.toLocaleDateString('hi-IN', { weekday: 'long', timeZone: TZ }),
        events,
      }
    })
  }, [])
}

const shortVenue = (v) => v.split(/,| — /)[0].trim()

function EventCard({ ev, side, idx }) {
  const [c0, c1] = ev.colors
  const dark = (lum(c0) + lum(c1)) / 2 < 0.4
  const scrollTo = (e) => {
    const el = document.getElementById(ev.id)
    if (!el) return
    e.preventDefault()
    el.scrollIntoView({ behavior: 'smooth', block: 'start' })
    history.replaceState(null, '', `#${ev.id}`)
  }
  return (
    <Reveal variant={side === 'l' ? 'left' : 'right'} amount={0.35} className={`itinerary__ev itinerary__ev--${side}`}>
      <span className="itinerary__knot" aria-hidden="true" style={{ '--c0': c0, '--c1': c1 }} />
      <motion.a
        href={`#${ev.id}`}
        onClick={scrollTo}
        className="itinerary__card"
        style={{ '--c0': c0, '--c1': c1 }}
        whileHover={{ y: -4 }}
        whileTap={{ scale: 0.97 }}
      >
        <span className={`itinerary__icon itinerary__icon--${ev.id}${dark ? ' is-dark' : ''}`} style={{ animationDelay: `${idx * -0.7}s` }}>
          <EventIcon id={ev.id} />
        </span>
        <span className="itinerary__head">
          <span className="itinerary__name">{ev.name.split(' — ')[0]}</span>
          <span className="itinerary__hindi" lang="hi">{ev.hindi}</span>
        </span>
        <span className="itinerary__body">
          <span className="itinerary__tag">{ev.tagline}</span>
          <span className="itinerary__meta">
            <span className="itinerary__time">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 7v5l3 2M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z" /></svg>
              {ev.time}
            </span>
            <span className="itinerary__venue">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21zM12 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z" /></svg>
              {shortVenue(ev.venue)}
            </span>
          </span>
        </span>
        <span className="itinerary__go" aria-hidden="true">
          <svg viewBox="0 0 24 24"><path d="M9 6l6 6-6 6" /></svg>
        </span>
      </motion.a>
    </Reveal>
  )
}

export default function Itinerary() {
  const days = useDays()
  const sec = useRef(null)
  const line = useRef(null)
  const { scrollYProgress } = useScroll({ target: line, offset: ['start 70%', 'end 70%'] })
  const fill = useSpring(scrollYProgress, { stiffness: 110, damping: 24, mass: 0.4 })
  const tip = useTransform(fill, (v) => `${Math.min(100, Math.max(0, v * 100))}%`)
  const { scrollYProgress: secP } = useScroll({ target: sec, offset: ['start end', 'end start'] })
  const archY = useTransform(secP, [0, 1], ['-8%', '18%'])
  const archY2 = useTransform(secP, [0, 1], ['10%', '-14%'])
  const first = WEDDING.events[0]
  const last = WEDDING.events[WEDDING.events.length - 1]
  const span = `${new Date(first.start).toLocaleDateString('en-GB', { day: 'numeric', timeZone: TZ })}–${new Date(last.start).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: TZ })}`

  let idx = 0
  return (
    <section id="itinerary" className="sec itinerary" ref={sec}>
      <div className="itinerary__bg" aria-hidden="true">
        <motion.svg className="itinerary__arch itinerary__arch--l" viewBox="0 0 200 400" style={{ y: archY }}>
          <path d="M10 400V150C10 70 60 24 100 10c40 14 90 60 90 140v250" />
          <path d="M34 400V160c0-62 36-102 66-114 30 12 66 52 66 114v240" />
        </motion.svg>
        <motion.svg className="itinerary__arch itinerary__arch--r" viewBox="0 0 200 400" style={{ y: archY2 }}>
          <path d="M10 400V150C10 70 60 24 100 10c40 14 90 60 90 140v250" />
          <path d="M34 400V160c0-62 36-102 66-114 30 12 66 52 66 114v240" />
        </motion.svg>
        <Corner className="itinerary__corner itinerary__corner--bl" size={90} />
        <Corner className="itinerary__corner itinerary__corner--br" size={90} />
      </div>

      <div className="sec__inner">
        <SectionHead
          hindi="उत्सव"
          kicker={`${days.length} days of celebration`}
          title="Wedding Festivities"
          sub="Tap any celebration to see the details"
        />

        <div className="itinerary__timeline" ref={line}>
          <div className="itinerary__spine" aria-hidden="true">
            <motion.div className="itinerary__spine-fill" style={{ scaleY: fill }} />
            <motion.div className="itinerary__spine-tip" style={{ top: tip }} />
          </div>

          {days.map((day) => (
            <div key={day.key} className="itinerary__day">
              <Reveal variant="zoom" amount={0.6} className="itinerary__dayhead">
                <span className="itinerary__medal">
                  <small>Day</small>
                  <b>{day.n}</b>
                </span>
                <span className="itinerary__daytext">
                  <span className="itinerary__daylabel">{day.label}</span>
                  <span className="itinerary__dayhindi" lang="hi">{day.hindiDay}</span>
                </span>
              </Reveal>
              <div className="itinerary__events">
                {day.events.map((ev) => {
                  const i = idx++
                  return <EventCard key={ev.id} ev={ev} side={i % 2 ? 'r' : 'l'} idx={i} />
                })}
              </div>
            </div>
          ))}
        </div>
        <Reveal variant="up" className="itinerary__end">
          <span className="itinerary__end-dot" aria-hidden="true" />
          <span className="itinerary__end-text">{WEDDING.city} · {span}</span>
          <span className="itinerary__end-tag">{WEDDING.hashtag}</span>
        </Reveal>
      </div>
    </section>
  )
}
