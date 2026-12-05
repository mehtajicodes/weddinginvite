import { useCallback, useRef, useState } from 'react'
import { motion, useScroll, useSpring, useTransform } from 'framer-motion'
import { WEDDING } from '../data/wedding.js'
import { eventById } from '../lib/calendar.js'
import { fx } from '../lib/fx.js'
import SectionHead from '../components/SectionHead.jsx'
import EventInfo from '../components/EventInfo.jsx'
import Reveal from '../components/Reveal.jsx'
import { Mandala } from '../components/Ornaments.jsx'
import { HennaHand, JhoolaSwing, JhoolaBranch, Tassel, Booti, HennaCone } from './Mehendi.art.jsx'
import './Mehendi.css'

const PINK = '#e75480'
const GREEN = '#4f7a28'

const TASSELS = [
  { len: 46, c: PINK }, { len: 78, c: GREEN }, { len: 58, c: PINK }, { len: 92, c: GREEN }, { len: 52, c: PINK },
  { len: 84, c: GREEN }, { len: 60, c: PINK }, { len: 74, c: GREEN }, { len: 48, c: PINK },
]

const BOOTIS = [
  { kind: 'paisley', c: GREEN, s: 54, top: '16%', left: '4%', speed: -90, rot: -20 },
  { kind: 'flower', c: PINK, s: 44, top: '30%', left: '84%', speed: -150, rot: 10 },
  { kind: 'leaf', c: GREEN, s: 40, top: '52%', left: '88%', speed: -60, rot: 30 },
  { kind: 'paisley', c: PINK, s: 46, top: '64%', left: '3%', speed: -130, rot: 160 },
  { kind: 'flower', c: GREEN, s: 36, top: '82%', left: '80%', speed: -80, rot: 0 },
  { kind: 'leaf', c: PINK, s: 34, top: '92%', left: '10%', speed: -110, rot: -40 },
]

const BOKEH = Array.from({ length: 12 }, (_, i) => ({
  left: `${(i * 37 + 7) % 96}%`,
  top: `${(i * 53 + 11) % 94}%`,
  size: 10 + ((i * 7) % 4) * 9,
  c: [PINK, '#9cc26a', '#f7b32b'][i % 3],
  d: 7 + (i % 5) * 1.6,
  delay: -i * 1.3,
}))

export default function Mehendi() {
  const ev = eventById('mehendi')
  const groom = WEDDING.groom.name
  const secRef = useRef(null)
  const handRef = useRef(null)
  const [found, setFound] = useState(false)
  const [push, setPush] = useState(0)

  const { scrollYProgress: handP } = useScroll({ target: handRef, offset: ['start 0.9', 'center 0.55'] })
  const draw = useSpring(handP, { stiffness: 90, damping: 24, mass: 0.6 })
  const pct = useTransform(draw, (v) => `${Math.round(Math.min(1, Math.max(0, v)) * 100)}%`)
  const barScale = useTransform(draw, [0, 1], [0, 1])

  const { scrollYProgress: secP } = useScroll({ target: secRef, offset: ['start end', 'end start'] })
  const haloRot = useTransform(secP, [0, 1], [-30, 40])
  const haloY = useTransform(secP, [0, 1], [40, -40])
  const jhoolaY = useTransform(secP, [0, 1], [50, -30])

  const reveal = useCallback((e) => {
    setFound(true)
    const hit = document.querySelector('.mehendi__r-hit')
    const r = hit?.getBoundingClientRect()
    const x = e?.clientX || (r ? r.left + r.width / 2 : innerWidth / 2)
    const y = e?.clientY || (r ? r.top + r.height / 2 : innerHeight / 2)
    fx.burst(x, y, { kind: 'spark', colors: [PINK, '#f7b32b', '#ffd1e0', '#9cc26a'], count: 46, power: 5 })
    if (!e?.clientX) hit?.closest('svg')?.scrollIntoView?.({ block: 'center', behavior: 'smooth' })
  }, [])

  const pushSwing = (e) => {
    setPush((n) => n + 1)
    // keyboard "clicks" report 0,0 — fall back to the seat's centre
    const r = e.currentTarget.getBoundingClientRect()
    const x = e.clientX || r.left + r.width / 2
    const y = e.clientY || r.top + r.height * 0.8
    fx.burst(x, y, { kind: 'petal', colors: [PINK, '#ff8fb1', GREEN, '#f7b32b'], count: 22, power: 5 })
  }

  return (
    <section id="mehendi" className="sec mehendi" ref={secRef}>
      {/* ── backdrop layers ── */}
      <div className="mehendi__bg" aria-hidden="true">
        <svg className="mehendi__jaal" width="100%" height="100%">
          <defs>
            <pattern id="mehendi-jaal" width="56" height="56" patternUnits="userSpaceOnUse">
              <path d="M28 4C36 14 36 22 28 28C20 22 20 14 28 4ZM28 52C20 42 20 34 28 28C36 34 36 42 28 52ZM4 28C14 20 22 20 28 28C22 36 14 36 4 28ZM52 28C42 36 34 36 28 28C34 20 42 20 52 28Z" fill="none" stroke="#4f7a28" strokeWidth=".8" />
              <circle cx="0" cy="0" r="2" fill="#e75480" />
              <circle cx="56" cy="0" r="2" fill="#e75480" />
              <circle cx="0" cy="56" r="2" fill="#e75480" />
              <circle cx="56" cy="56" r="2" fill="#e75480" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#mehendi-jaal)" />
        </svg>
        {BOKEH.map((b, i) => (
          <span key={i} className="mehendi__bokeh" style={{ left: b.left, top: b.top, width: b.size, height: b.size, '--c': b.c, animationDuration: `${b.d}s`, animationDelay: `${b.delay}s` }} />
        ))}
        {BOOTIS.map((b, i) => (
          <BootiFloat key={i} b={b} prog={secP} i={i} />
        ))}
      </div>

      <div className="mehendi__valance" aria-hidden="true">
        <div className="mehendi__tassels">
          {TASSELS.map((t, i) => (
            <span key={i} className="mehendi__tassel" style={{ animationDelay: `${-i * 0.45}s`, animationDuration: `${3.2 + (i % 3) * 0.5}s` }}>
              <Tassel len={t.len} color={t.c} />
            </span>
          ))}
        </div>
      </div>

      <div className="sec__inner">
        <Reveal variant="left" className="mehendi__cone" aria-hidden="true"><HennaCone /></Reveal>
        <SectionHead hindi={ev.hindi} kicker="The Mehendi Ceremony" title={ev.name} sub={ev.tagline} />

        <div className="mehendi__grid">
          {/* ── hand stage ── */}
          <div className="mehendi__stage">
            <motion.div className="mehendi__halo" style={{ rotate: haloRot, y: haloY }} aria-hidden="true">
              <Mandala size={520} spin={160} />
            </motion.div>
            <Reveal variant="zoom" className="mehendi__hand-wrap">
              <div ref={handRef} className="mehendi__hand-box">
                <HennaHand progress={draw} found={found} onFind={reveal} />
              </div>
            </Reveal>
            <div className="mehendi__progress" aria-hidden="true">
              <span className="mehendi__progress-label">Henna applied</span>
              <span className="mehendi__progress-track"><motion.i style={{ scaleX: barScale }} /></span>
              <motion.span className="mehendi__progress-pct">{pct}</motion.span>
            </div>
            <Reveal variant="up" delay={0.1} className={`mehendi__hint${found ? ' is-found' : ''}`}>
              {found ? (
                <p aria-live="polite">
                  <span className="mehendi__hint-spark" aria-hidden="true">✦</span> You found it — the <b>R</b> for {groom}, hidden in the paisley!
                </p>
              ) : (
                <>
                  <p>Can you spot {groom}’s name hidden in the design?</p>
                  <button type="button" className="mehendi__hint-btn" onClick={() => reveal()}>Show me</button>
                </>
              )}
            </Reveal>
          </div>

          {/* ── story + swing + details ── */}
          <div className="mehendi__side">
            <Reveal variant="right" className="mehendi__quote">
              <span className="mehendi__quote-mark" aria-hidden="true">❝</span>
              <p>{ev.desc}</p>
            </Reveal>

            <motion.div className="mehendi__jhoola" style={{ y: jhoolaY }}>
              <Reveal variant="swing" className="mehendi__jhoola-in">
                <JhoolaBranch />
                {/* the button stays mounted (keeps keyboard focus); only the inner swing remounts per push */}
                <button type="button" className="mehendi__swing" aria-label="Give the jhoola a push" onClick={pushSwing}>
                  <motion.span
                    key={push}
                    className="mehendi__swing-body"
                    style={{ originX: 0.5, originY: 0 }}
                    initial={{ rotate: push ? 0 : -4 }}
                    animate={{ rotate: push ? [0, 15, -12, 9, -7, 5, -4] : [-4, 4] }}
                    transition={push
                      ? { duration: 4.2, ease: 'easeInOut' }
                      : { duration: 2.6, repeat: Infinity, repeatType: 'mirror', ease: 'easeInOut' }}
                    onAnimationComplete={() => push && setPush(0)}
                  >
                    <JhoolaSwing />
                  </motion.span>
                </button>
                <p className="mehendi__jhoola-tip">Tap the jhoola to give it a push</p>
              </Reveal>
            </motion.div>

            <EventInfo ev={ev} className="mehendi__info" />
          </div>
        </div>
      </div>
    </section>
  )
}

function BootiFloat({ b, prog, i }) {
  const y = useTransform(prog, [0, 1], [0, b.speed])
  return (
    <motion.div className="mehendi__booti" style={{ top: b.top, left: b.left, y, rotate: b.rot }}>
      <span style={{ animationDelay: `${-i * 1.1}s` }}>
        <Booti kind={b.kind} color={b.c} size={b.s} />
      </span>
    </motion.div>
  )
}
