import { useCallback, useRef, useState } from 'react'
import { motion, useAnimationControls, useScroll, useTransform } from 'framer-motion'
import { WEDDING } from '../data/wedding.js'
import { useInvite } from '../lib/invite.jsx'
import { fx } from '../lib/fx.js'
import { EASE } from '../lib/motion.js'
import { Toran, Diya } from '../components/Ornaments.jsx'
import { Temple, Reflection, Sun, Skyline, Cloud, Birds, Glitter, FloatDiya, Ghat, SceneDefs } from './Hero.art.jsx'
import './Hero.css'

/* Entrance timeline (seconds after the envelope opens). */
const T = {
  draw: 0.15, sun: 0.1, fill: 1.35, flags: 2.3, lamps: 2.0,
  ganesh: 0.45, ram: 0.85, groom: 1.25, weds: 1.85, bride: 2.05, date: 2.75, place: 2.95, cue: 3.5,
}

const isoDate = WEDDING.date.iso.slice(0, 10).split('-') // [yyyy, mm, dd]
const DATE_DOTS = `${isoDate[2]} · ${isoDate[1]} · ${isoDate[0]}`
const STATE = (WEDDING.venue.address.match(/,\s*([A-Za-z][A-Za-z ]+?)\s*\d{6}/) || [])[1]
const PLACE = STATE ? `${WEDDING.city}, ${STATE}` : WEDDING.city

/* Soft temple-bell "ting" — tiny WebAudio sine partials, only ever after a user gesture. */
let actx = null
function ting() {
  try {
    const AC = window.AudioContext || window.webkitAudioContext
    if (!AC) return
    actx = actx || new AC()
    if (actx.state === 'suspended') actx.resume()
    const t = actx.currentTime
    for (const [f, g, d] of [[1318.5, 0.08, 1.8], [2637, 0.03, 1.1], [3520, 0.014, 0.6], [880, 0.025, 1.4]]) {
      const o = actx.createOscillator()
      const gn = actx.createGain()
      o.type = 'sine'
      o.frequency.value = f
      gn.gain.setValueAtTime(0.0001, t)
      gn.gain.exponentialRampToValueAtTime(g, t + 0.008)
      gn.gain.exponentialRampToValueAtTime(0.0001, t + d)
      o.connect(gn).connect(actx.destination)
      o.start(t)
      o.stop(t + d + 0.05)
    }
  } catch { /* audio is optional */ }
}

function Letters({ text, delay, on }) {
  return (
    <span className="hero__name-word" aria-hidden="true">
      {[...text].map((ch, i) => (
        <motion.span
          key={i}
          className="hero__ch"
          initial={{ opacity: 0, y: '0.4em', rotate: -10, scale: 0.85 }}
          animate={on ? { opacity: 1, y: 0, rotate: 0, scale: 1 } : {}}
          transition={{ delay: delay + i * 0.075, duration: 0.8, ease: EASE }}
        >
          {ch}
        </motion.span>
      ))}
    </span>
  )
}

function Flourish({ flip, on, delay }) {
  return (
    <svg className={`hero__flourish ${flip ? 'is-flip' : ''}`} viewBox="0 0 90 16" aria-hidden="true">
      <motion.path
        d="M2 8H52C60 8 62 2 68 2C74 2 76 8 70 10C66 11 64 6 68 5M52 8C60 8 64 14 72 14C80 14 84 8 88 8"
        fill="none" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round"
        initial={{ pathLength: 0 }} animate={on ? { pathLength: 1 } : {}} transition={{ delay, duration: 1.1, ease: EASE }}
      />
      <motion.circle cx="2" cy="8" r="1.8" fill="currentColor" initial={{ opacity: 0 }} animate={on ? { opacity: 1 } : {}} transition={{ delay: delay + 0.6 }} />
    </svg>
  )
}

export default function Hero() {
  const { opened: on } = useInvite()
  const ref = useRef(null)
  const templeRef = useRef(null)
  const bells = useAnimationControls()
  const [hinted, setHinted] = useState(false)

  /* scroll-linked parallax: farther layers drift down (slower), nearer ones up (faster) */
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const skyY = useTransform(p, [0, 1], [0, 260])
  const sunY = useTransform(p, [0, 1], [0, 210])
  const cloudY = useTransform(p, [0, 1], [0, 170])
  const farY = useTransform(p, [0, 1], [0, 130])
  const groundY = useTransform(p, [0, 1], [0, 50])
  const waterY = useTransform(p, [0, 1], [0, 28])
  const nearY = useTransform(p, [0, 1], [0, -34])
  const textY = useTransform(p, [0, 0.6], [0, -140])
  const textO = useTransform(p, [0, 0.42], [1, 0])
  const cueO = useTransform(p, [0, 0.12], [1, 0])

  const ring = useCallback((e) => {
    bells.start((i) => ({
      rotate: [0, 26, -22, 16, -11, 6, -3, 0],
      transition: { duration: 1.9, ease: 'easeOut', delay: i * 0.07 },
    }))
    ting()
    setHinted(true)
    let x = e?.clientX
    let y = e?.clientY
    if (x == null || (x === 0 && y === 0)) {
      const b = templeRef.current?.getBoundingClientRect()
      if (b) { x = b.left + b.width / 2; y = b.top + b.height * 0.74 }
    }
    if (x != null) {
      fx.burst(x, y, { kind: 'petal', count: 42, power: 8, colors: ['#f7b32b', '#f28c28', '#ffd166', '#f3dc9b', '#e75480'] })
      fx.burst(x, y, { kind: 'spark', count: 22, power: 5, colors: ['#fff1c2', '#ffd36b'] })
    }
  }, [bells])

  const onKey = (e) => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); ring() }
  }

  const begin = () => document.getElementById('invitation')?.scrollIntoView({ behavior: 'smooth', block: 'start' })

  const fadeIn = (delay, extra = {}) => ({
    initial: { opacity: 0, ...extra },
    animate: on ? { opacity: 1, y: 0, x: 0, scale: 1 } : {},
    transition: { delay, duration: 1, ease: EASE },
  })

  return (
    <section id="hero" ref={ref} className="sec hero" aria-label={`${WEDDING.groom.name} weds ${WEDDING.bride.name}`}>
      <SceneDefs />
      {/* ── layered scene ─────────────────────────────────────── */}
      <div className="hero__scene">
        <motion.div className="hero__sky" style={{ y: skyY }} aria-hidden="true">
          <motion.div className="hero__dawn" initial={{ opacity: 0 }} animate={{ opacity: on ? 1 : 0 }} transition={{ duration: 3.6, ease: 'easeOut' }} />
          <motion.div className="hero__stars" initial={{ opacity: 1 }} animate={{ opacity: on ? 0.35 : 1 }} transition={{ duration: 5, delay: 0.6 }}>
            {STARS.map(([x, y, s, d], i) => (
              <i key={i} style={{ left: `${x}%`, top: `${y}%`, width: s, height: s, animationDelay: `${d}s` }} />
            ))}
          </motion.div>
        </motion.div>

        <motion.div className="hero__sun-wrap" style={{ y: sunY }} aria-hidden="true">
          <motion.div
            className="hero__sun"
            initial={{ y: 150, opacity: 0.3, scale: 0.9 }}
            animate={on ? { y: 0, opacity: 1, scale: 1 } : {}}
            transition={{ delay: T.sun, duration: 3.2, ease: EASE }}
          >
            <Sun />
          </motion.div>
        </motion.div>

        <motion.div className="hero__clouds" style={{ y: cloudY }} aria-hidden="true">
          <Cloud className="hero__cloud hero__cloud--1" />
          <Cloud className="hero__cloud hero__cloud--2" />
          <Cloud className="hero__cloud hero__cloud--3" />
          <div className="hero__birds"><Birds /></div>
        </motion.div>

        <motion.div className="hero__skyline" style={{ y: farY }} aria-hidden="true">
          <Skyline />
        </motion.div>

        <motion.div className="hero__ground" style={{ y: groundY }}>
          <div className="hero__water" aria-hidden="true">
            <motion.div className="hero__reflect" initial={{ opacity: 0 }} animate={{ opacity: on ? 1 : 0 }} transition={{ delay: T.fill + 0.4, duration: 1.6 }}>
              <Reflection />
            </motion.div>
            <Glitter />
          </div>
          <div className="hero__mist" aria-hidden="true" />
          <motion.div
            className="hero__temple-wrap"
            initial={{ y: 24 }}
            animate={on ? { y: 0 } : {}}
            transition={{ delay: T.draw, duration: 2.6, ease: EASE }}
          >
            <svg
              ref={templeRef}
              className="hero__temple"
              viewBox="0 0 1000 620"
              role="button"
              tabIndex={0}
              aria-label="Ring the temple bells"
              onClick={ring}
              onKeyDown={onKey}
            >
              <Temple on={on} T={T} bells={bells} hinted={hinted} />
            </svg>
          </motion.div>
        </motion.div>

        <motion.div className="hero__ripples" style={{ y: waterY }} aria-hidden="true">
          {RIPPLES.map(([x, y, w, d], i) => (
            <i key={i} style={{ left: `${x}%`, top: `${y}%`, width: `${w}%`, animationDelay: `${d}s` }} />
          ))}
          {FLOATERS.map(([x, y, d], i) => (
            <FloatDiya key={i} className="hero__float" style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${d}s` }} />
          ))}
        </motion.div>

        <motion.div className="hero__near" style={{ y: nearY }} aria-hidden="true">
          <motion.div className="hero__ghat hero__ghat--l" initial={{ x: -60, opacity: 0 }} animate={on ? { x: 0, opacity: 1 } : {}} transition={{ delay: 1.2, duration: 1.4, ease: EASE }}>
            <Ghat className="hero__ghat-svg" />
            <Diya className="hero__ghat-diya" size={64} />
          </motion.div>
          <motion.div className="hero__ghat hero__ghat--r" initial={{ x: 60, opacity: 0 }} animate={on ? { x: 0, opacity: 1 } : {}} transition={{ delay: 1.3, duration: 1.4, ease: EASE }}>
            <Ghat className="hero__ghat-svg" />
            <Diya className="hero__ghat-diya" size={64} />
          </motion.div>
        </motion.div>
      </div>

      <div className="hero__torans" aria-hidden="true">
        <Toran count={11} /><Toran count={11} /><Toran count={11} />
      </div>

      {/* ── text ───────────────────────────────────────────────── */}
      <motion.div className="sec__inner hero__inner" style={{ y: textY, opacity: textO }}>
        <div className="hero__copy">
          <motion.p className="hero__ganesh" lang="hi" {...fadeIn(T.ganesh, { y: -14 })}>{WEDDING.invocation.ganesh}</motion.p>
          <motion.p className="hero__ram" lang="hi" {...fadeIn(T.ram, { scale: 0.9 })}>
            <span className="gold-text">{WEDDING.invocation.ram.replace(/॥/g, '').trim()}</span>
          </motion.p>

          <h1 className="hero__names">
            <span className="sr-only">{`${WEDDING.groom.name} weds ${WEDDING.bride.name}`}</span>
            <Letters text={WEDDING.groom.name} delay={T.groom} on={on} />
            <span className="hero__weds" aria-hidden="true">
              <Flourish flip on={on} delay={T.weds} />
              <motion.span {...fadeIn(T.weds + 0.15, { y: 8 })}>weds</motion.span>
              <Flourish on={on} delay={T.weds} />
            </span>
            <Letters text={WEDDING.bride.name} delay={T.bride} on={on} />
          </h1>

          <div className="hero__meta">
            <motion.p className="hero__date" {...fadeIn(T.date, { y: 12 })}>
              <time dateTime={WEDDING.date.iso.slice(0, 10)}>{DATE_DOTS}</time>
            </motion.p>
            <motion.p className="hero__place" {...fadeIn(T.place, { y: 10 })}>{PLACE}</motion.p>
          </div>
        </div>
      </motion.div>

      <motion.div className="hero__cue-wrap" style={{ opacity: cueO }}>
        <motion.button
          type="button"
          className="hero__cue"
          onClick={begin}
          initial={{ opacity: 0, y: 16 }}
          animate={on ? { opacity: 1, y: 0 } : {}}
          transition={{ delay: T.cue, duration: 0.9, ease: EASE }}
        >
          <span>Scroll to begin</span>
          <svg className="hero__chev" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 9l7 7 7-7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </motion.button>
      </motion.div>
    </section>
  )
}

/* deterministic decoration data */
const STARS = [
  [8, 8, 2, 0.2], [18, 22, 3, 1.4], [27, 6, 2, 2.1], [36, 16, 2, 0.8], [47, 4, 3, 1.9], [58, 13, 2, 0.4],
  [66, 25, 2, 2.6], [74, 7, 3, 1.1], [83, 19, 2, 0.1], [92, 9, 2, 1.6], [12, 34, 2, 2.3], [88, 33, 2, 0.6],
  [40, 30, 2, 1.2], [62, 36, 2, 2.8], [4, 20, 2, 0.9], [96, 24, 2, 1.8],
]
const RIPPLES = [
  [6, 22, 18, 0], [30, 30, 14, 1.2], [62, 26, 16, 0.6], [80, 40, 15, 2.1], [14, 52, 20, 1.7],
  [44, 58, 12, 0.3], [70, 64, 18, 2.6], [24, 76, 16, 1], [56, 84, 14, 1.9],
]
const FLOATERS = [
  [14, 30, 0], [30, 58, 1.1], [68, 46, 0.5], [83, 26, 1.7], [52, 74, 2.2],
]
