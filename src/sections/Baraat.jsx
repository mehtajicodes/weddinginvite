import { useEffect, useRef, useState } from 'react'
import { motion, useScroll, useTransform, useSpring, useMotionValue, useMotionValueEvent, useInView } from 'framer-motion'
import { eventById } from '../lib/calendar.js'
import { fx } from '../lib/fx.js'
import SectionHead from '../components/SectionHead.jsx'
import EventInfo from '../components/EventInfo.jsx'
import Reveal from '../components/Reveal.jsx'
import { BaraatDefs, Procession, Firework, JhalarTile, Skyline } from './Baraat.art.jsx'
import './Baraat.css'

const FW_COLORS = ['#ffd166', '#f7b32b', '#ff4d4d', '#ffffff', '#ffe8a3']

/* sky fireworks: [left%, top px, size px, color, color2, delay s, wideOnly] */
const FIREWORKS = [
  [12, 60, 120, '#ffd166', '#ff5a5f', 0, false],
  [74, 8, 126, '#ff8fa3', '#fff3d1', 1.3, false],
  [88, 300, 104, '#f7b32b', '#ff4d4d', 0.7, false],
  [9, 330, 96, '#fff3d1', '#f7b32b', 2.5, false],
  [30, 150, 90, '#ff5a5f', '#ffd166', 3.1, true],
  [64, 200, 80, '#ffe8a3', '#ff8fa3', 1.9, true],
]
const GROOM_AT = 0.42 // groom's x in the procession, as a fraction of its width
const STARS = Array.from({ length: 18 }).map((_, i) => [((i * 37) % 97) + 1, ((i * 53) % 46) + 2, i % 3 === 0 ? 3 : 2, (i % 5) * 0.7])

function splitRoute(venue) {
  const m = /^from\s+(.+?)\s+to\s+(.+)$/i.exec(venue || '')
  if (!m) return null
  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1)
  return [cap(m[1]), cap(m[2])]
}

function Route({ ev }) {
  const ref = useRef(null)
  const pathRef = useRef(null)
  const mx = useMotionValue(22)
  const my = useMotionValue(46)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.95', 'end 0.55'] })
  const len = useSpring(scrollYProgress, { stiffness: 70, damping: 20 })
  useMotionValueEvent(len, 'change', (v) => {
    const p = pathRef.current
    if (!p) return
    const L = p.getTotalLength()
    const pt = p.getPointAtLength(Math.max(0, Math.min(1, v)) * L)
    mx.set(pt.x)
    my.set(pt.y)
  })
  const route = splitRoute(ev.venue)
  if (!route) return null
  return (
    <div className="baraat__route" ref={ref}>
      <svg viewBox="0 0 320 92" className="baraat__route-svg" aria-hidden="true">
        <path d="M24 46 C80 6 120 86 168 46 S260 8 296 46" stroke="rgba(243,220,155,.25)" strokeWidth="2" strokeDasharray="3 6" fill="none" />
        <motion.path ref={pathRef} d="M24 46 C80 6 120 86 168 46 S260 8 296 46" stroke="#f7b32b" strokeWidth="2.6" strokeLinecap="round" fill="none" style={{ pathLength: len }} />
        {/* gate (torana) */}
        <g transform="translate(24 46)">
          <circle r="17" fill="#3d0812" stroke="#f3c65a" strokeWidth="1.4" />
          <path d="M-9 9 V-3 Q0 -14 9 -3 V9 M-12 9 H12 M-6 9 V0 Q0 -7 6 0 V9" stroke="#f3c65a" strokeWidth="1.6" fill="none" />
        </g>
        {/* jaimala (garland) */}
        <g transform="translate(296 46)">
          <circle r="17" fill="#3d0812" stroke="#f3c65a" strokeWidth="1.4" />
          {Array.from({ length: 10 }).map((_, i) => {
            const a = (i / 10) * Math.PI * 2
            return <circle key={i} cx={Math.cos(a) * 9} cy={Math.sin(a) * 9} r="3" fill={i % 2 ? '#f28c28' : '#ff5a5f'} />
          })}
          <circle r="2.4" fill="#f3c65a" />
        </g>
        <motion.g style={{ x: mx, y: my }}>
          <circle r="9" fill="#ffd166" opacity=".3" className="baraat__route-pulse" />
          <circle r="4.6" fill="#fff3d1" stroke="#f7b32b" strokeWidth="2" />
        </motion.g>
      </svg>
      <div className="baraat__route-labels">
        <div><span>Sets off from</span>{route[0]}</div>
        <div><span>Jaimala at</span>{route[1]}</div>
      </div>
    </div>
  )
}

export default function Baraat() {
  const ev = eventById('baraat')
  const secRef = useRef(null)
  const paradeRef = useRef(null)
  const stripRef = useRef(null)
  const live = useInView(secRef, { amount: 0.08 })
  const [taps, setTaps] = useState([])
  const seq = useRef(0)

  /* sky turns from dusk to night as you scroll through */
  const { scrollYProgress: secP } = useScroll({ target: secRef, offset: ['start end', 'end start'] })
  const night = useTransform(secP, [0.1, 0.55], [0, 1])
  const moonY = useTransform(secP, [0, 1], [50, -50])
  const horizon = useTransform(night, [0, 1], [1, 0.6])

  /* the procession walks right as you scroll */
  const { scrollYProgress: pp } = useScroll({ target: paradeRef, offset: ['start end', 'end start'] })
  const p = useSpring(pp, { stiffness: 60, damping: 20, mass: 0.6 })
  const over = useMotionValue(500) // strip width − parade width
  const focus = useMotionValue(250) // shift that centres the groom
  useEffect(() => {
    const measure = () => {
      if (!stripRef.current || !paradeRef.current) return
      const sw = stripRef.current.offsetWidth
      const pw = paradeRef.current.offsetWidth
      over.set(sw - pw)
      focus.set(sw > pw ? Math.min(Math.max(GROOM_AT * sw - pw / 2, 0), sw - pw) : (sw - pw) / 2)
    }
    measure()
    const ro = new ResizeObserver(measure)
    paradeRef.current && ro.observe(paradeRef.current)
    return () => ro.disconnect()
  }, [over, focus])
  const stripX = useTransform([p, over, focus], ([v, o, f]) => {
    const amp = Math.max(o / 2, 0) + 50
    return -f + amp * (2 * v - 1)
  })
  const skyX = useTransform(p, [0, 1], [-30, 30])

  /* occasional real sparks while the section is on screen */
  useEffect(() => {
    if (!live) return
    const id = setInterval(() => {
      const el = secRef.current
      if (!el || document.hidden) return
      const r = el.getBoundingClientRect()
      const y0 = Math.max(r.top + 40, 40)
      const y1 = Math.min(r.top + 520, innerHeight * 0.45)
      if (y1 - y0 < 40) return
      const x = innerWidth * (0.15 + Math.random() * 0.7)
      const y = y0 + Math.random() * (y1 - y0)
      fx.burst(x, y, { kind: 'spark', colors: FW_COLORS, count: 26, power: 4.2 })
    }, 3200)
    return () => clearInterval(id)
  }, [live])

  const onTap = (e) => {
    if (e.target.closest('a, button, [role="button"]')) return
    fx.burst(e.clientX, e.clientY, { kind: 'spark', colors: FW_COLORS, count: 60, power: 6.5 })
    const r = secRef.current.getBoundingClientRect()
    const id = ++seq.current
    const c = [['#ffd166', '#ff5a5f'], ['#ff8fa3', '#fff3d1'], ['#f7b32b', '#ffffff']][id % 3]
    setTaps((t) => [...t.slice(-3), { id, x: e.clientX - r.left, y: e.clientY - r.top, c }])
    setTimeout(() => setTaps((t) => t.filter((k) => k.id !== id)), 1300)
  }

  const descParts = ev.desc.split(/(Jaimala)/)

  return (
    <section id="baraat" className={`sec baraat${live ? ' is-live' : ''}`} ref={secRef} onClick={onTap}>
      {/* sky */}
      <div className="baraat__sky" aria-hidden="true">
        <motion.div className="baraat__night" style={{ opacity: night }} />
        <motion.div className="baraat__stars" style={{ opacity: night }}>
          {STARS.map(([l, t, s, d], i) => (
            <i key={i} style={{ left: `${l}%`, top: `${t}%`, width: s, height: s, animationDelay: `${d}s` }} />
          ))}
        </motion.div>
        <motion.div className="baraat__moon" style={{ y: moonY }} />
        {FIREWORKS.map(([l, t, s, c, c2, d, wide], i) => (
          <Firework
            key={i}
            color={c}
            color2={c2}
            className={wide ? 'baraat__fw--wide' : ''}
            style={{ left: `${l}%`, top: t, width: s, marginLeft: -s / 2, animationDelay: `${d}s`, '--d': `${d}s` }}
          />
        ))}
      </div>

      {/* jhalar bulb lights */}
      <div className="baraat__jhalar" aria-hidden="true">
        {Array.from({ length: 16 }).map((_, i) => <JhalarTile key={i} i={i} />)}
      </div>

      <div className="sec__inner baraat__head">
        <SectionHead hindi={ev.hindi} kicker="Dhol · Ghodi · Fireworks" title={ev.name} sub={ev.tagline} />
      </div>

      {/* procession */}
      <div className="baraat__parade" ref={paradeRef}>
        <motion.div className="baraat__horizon" style={{ opacity: horizon }} aria-hidden="true" />
        <motion.div className="baraat__skyline" style={{ x: skyX }} aria-hidden="true">
          <Skyline />
        </motion.div>
        <div className="baraat__ground" aria-hidden="true" />
        <motion.div className="baraat__strip" ref={stripRef} style={{ x: stripX }}>
          <svg className="baraat__svg" viewBox="0 0 1000 380" role="img" aria-label="The baraat procession: lamp bearers, a dancing lady, the groom in sehra with his sword on a decorated white ghodi under a royal umbrella, dancers, dhol and trumpet players">
            <BaraatDefs />
            <ellipse cx="500" cy="362" rx="520" ry="34" fill="url(#baraat-groundglow)" />
            <Procession />
          </svg>
        </motion.div>
      </div>

      <div className="sec__inner baraat__body">
        <div className="baraat__grid">
          <div className="baraat__text">
            <Reveal variant="left">
              <p className="baraat__desc">
                {descParts.map((s, i) => (s === 'Jaimala' ? <em key={i} className="baraat__jaimala">{s}</em> : s))}
              </p>
            </Reveal>
            <Reveal variant="zoom" delay={0.15}>
              <Route ev={ev} />
            </Reveal>
            <Reveal variant="up" delay={0.2} className="baraat__hint">
              <svg viewBox="-12 -12 24 24" aria-hidden="true"><path d="M0 -10 V-4 M0 4 V10 M-10 0 H-4 M4 0 H10 M-7 -7 L-3 -3 M3 3 L7 7 M7 -7 L3 -3 M-3 3 L-7 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
              Tap the sky for fireworks
            </Reveal>
          </div>
          <EventInfo ev={ev} className="baraat__info" />
        </div>
      </div>

      {/* tap fireworks */}
      <div className="baraat__taps" aria-hidden="true">
        {taps.map((t) => (
          <Firework key={t.id} once color={t.c[0]} color2={t.c[1]} style={{ left: t.x, top: t.y, width: 150, marginLeft: -75, marginTop: -75 }} />
        ))}
      </div>
    </section>
  )
}
