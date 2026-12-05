import { useEffect, useRef, useState } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import { WEDDING } from '../data/wedding.js'
import { eventById } from '../lib/calendar.js'
import { fx } from '../lib/fx.js'
import SectionHead from '../components/SectionHead.jsx'
import EventInfo from '../components/EventInfo.jsx'
import Reveal from '../components/Reveal.jsx'
import { DiscoBall, Dhol, Dancers, Equalizer, Stars, Specks } from './Sangeet.art.jsx'
import './Sangeet.css'

const NEON = ['#ff2e93', '#ff4fd8', '#7b2ff7', '#5ff3ff', '#b98cff', '#ffd36b']

const BEAMS = [
  { left: '6%', c: 'var(--sg-pink)', d: 7, delay: 0, from: -28, to: 18 },
  { left: '32%', c: 'var(--sg-cyan)', d: 9, delay: -3, from: 22, to: -20 },
  { left: '64%', c: 'var(--sg-violet)', d: 8, delay: -1.5, from: -18, to: 24 },
  { left: '92%', c: 'var(--sg-pink)', d: 10, delay: -5, from: 26, to: -22 },
]

export default function Sangeet() {
  const ev = eventById('sangeet')
  const [kicker, title] = ev.name.includes('—') ? ev.name.split('—').map((s) => s.trim()) : ['Sangeet', ev.name]
  const ref = useRef(null)
  const [flashes, setFlashes] = useState([])
  const [beatHits, setBeatHits] = useState(0)
  const timers = useRef(new Set())
  useEffect(() => () => { timers.current.forEach(clearTimeout); timers.current.clear() }, [])

  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const beamsY = useTransform(scrollYProgress, [0, 1], [-120, 140])
  const beamsRot = useTransform(scrollYProgress, [0, 1], [-6, 6])
  const starsY = useTransform(scrollYProgress, [0, 1], [-40, 60])
  const ballY = useTransform(scrollYProgress, [0, 0.5, 1], [-60, 0, 50])
  const floorGlow = useTransform(scrollYProgress, [0.15, 0.5, 0.85], [0.35, 1, 0.5])

  const onTap = (e) => {
    if (e.target.closest('a, button')) return
    const r = ref.current.getBoundingClientRect()
    fx.burst(e.clientX, e.clientY, { kind: 'confetti', colors: NEON, count: 70, power: 10 })
    const id = performance.now()
    setFlashes((f) => [...f.slice(-3), { id, x: e.clientX - r.left, y: e.clientY - r.top }])
    setBeatHits((n) => n + 1)
    const t = setTimeout(() => { timers.current.delete(t); setFlashes((f) => f.filter((x) => x.id !== id)) }, 900)
    timers.current.add(t)
  }

  const hitDhol = (e) => {
    const r = e.currentTarget.getBoundingClientRect()
    fx.burst(r.left + r.width / 2, r.top + r.height * 0.4, { kind: 'spark', colors: NEON, count: 40, power: 6 })
    setBeatHits((n) => n + 1)
  }

  return (
    <section id="sangeet" className="sec sangeet" ref={ref} onClick={onTap}>
      {/* ── light rig ── */}
      <div className="sangeet__bg" aria-hidden="true">
        <motion.div className="sangeet__stars-wrap" style={{ y: starsY }}><Stars /></motion.div>
        <Specks />
        <motion.div className="sangeet__beams" style={{ y: beamsY, rotate: beamsRot }}>
          {BEAMS.map((b, i) => (
            <span key={i} className="sangeet__beam" style={{ left: b.left, '--c': b.c, '--from': `${b.from}deg`, '--to': `${b.to}deg`, animationDuration: `${b.d}s`, animationDelay: `${b.delay}s` }} />
          ))}
        </motion.div>
        <div className="sangeet__pulse" />
        <motion.div className="sangeet__haze" style={{ opacity: floorGlow }} />
      </div>

      {flashes.map((f) => (
        <motion.span key={f.id} className="sangeet__flash" style={{ left: f.x, top: f.y }} aria-hidden="true"
          initial={{ scale: 0.45, opacity: 1 }} animate={{ scale: 3.4, opacity: 0 }} transition={{ duration: 0.75, ease: [0.2, 0.7, 0.3, 1] }} />
      ))}
      {flashes.length > 0 && (
        <motion.div key={flashes[flashes.length - 1].id} className="sangeet__strobe" aria-hidden="true"
          initial={{ opacity: 0.35 }} animate={{ opacity: 0 }} transition={{ duration: 0.45 }} />
      )}

      <motion.div className="sangeet__ball" style={{ y: ballY }} aria-hidden="true">
        <div className="sangeet__ball-sway"><DiscoBall /></div>
      </motion.div>

      <div className="sec__inner">
        <Reveal variant="zoom" className="sangeet__sign">
          <span className="sangeet__sign-bolt sangeet__sign-bolt--l" aria-hidden="true" />
          <span className="sangeet__sign-bolt sangeet__sign-bolt--r" aria-hidden="true" />
          <SectionHead hindi={ev.hindi} kicker={kicker} title={title} sub={ev.tagline} />
        </Reveal>

        <div className="sangeet__grid">
          <Reveal variant="zoom" className="sangeet__stage">
            <div className="sangeet__floor" aria-hidden="true" />
            <div className="sangeet__dancers"><Dancers /></div>
            <button type="button" className="sangeet__dhol" aria-label="Play the dhol" onClick={hitDhol}>
              <span className="sangeet__ring" />
              <span className="sangeet__ring" />
              <span className="sangeet__ring" />
              <Dhol />
            </button>
            <Equalizer />
          </Reveal>

          <div className="sangeet__side">
            <Reveal stagger={0.12} className="sangeet__copy">
              <Reveal.Item as="p" variant="right" className="sangeet__desc">{ev.desc}</Reveal.Item>
              <Reveal.Item as="p" variant="up" className="sangeet__cta">
                <span className="sangeet__cta-dot" aria-hidden="true" />
                Tap anywhere to drop the beat
                {beatHits > 0 && <motion.b key={beatHits} className="sangeet__count" initial={{ scale: 1.6 }} animate={{ scale: 1 }} aria-label={`${beatHits} beats dropped`}>×{beatHits}</motion.b>}
              </Reveal.Item>
              <Reveal.Item as="p" variant="up" className="sangeet__tag">
                {WEDDING.hashtag}
              </Reveal.Item>
            </Reveal>
            <EventInfo ev={ev} className="sangeet__info" />
          </div>
        </div>
      </div>
    </section>
  )
}
