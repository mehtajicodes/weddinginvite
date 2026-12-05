import { useEffect, useRef, useState } from 'react'
import { motion, useScroll, useTransform, useSpring, useMotionValueEvent, useInView, useAnimationControls } from 'framer-motion'
import { WEDDING } from '../data/wedding.js'
import { eventById } from '../lib/calendar.js'
import { fx } from '../lib/fx.js'
import SectionHead from '../components/SectionHead.jsx'
import EventInfo from '../components/EventInfo.jsx'
import Reveal from '../components/Reveal.jsx'
import { Corner, Mandala } from '../components/Ornaments.jsx'
import { G, RingDefs, Band, Diamond, VelvetBox, Sparkle, Heart, StarIcon, sparklePath } from './Ring.art.jsx'
import './Ring.css'

const SPARK_COLORS = ['#fff8e1', '#ffffff', '#f3dc9b', '#d4af37', '#f9d9a8']

/* ambient decor: [left%, top%, size, delay, duration] */
const HEARTS = [
  [6, 30, 18, 0, 11], [88, 22, 14, 2.5, 13], [14, 62, 22, 5, 12], [80, 55, 16, 1.2, 10],
  [50, 88, 14, 3.6, 12], [93, 80, 20, 6, 14], [30, 95, 16, 7.5, 11], [68, 40, 12, 4.4, 13],
]
const STARS = [
  [8, 8, 16, 0], [90, 12, 12, 1.1], [24, 20, 10, 2.2], [76, 30, 14, 0.6], [4, 46, 12, 1.7],
  [96, 50, 16, 2.8], [18, 74, 14, 0.3], [84, 70, 10, 1.9], [44, 60, 9, 2.5], [60, 92, 13, 1.3],
]
const BOKEH = [
  [-6, 6, 160, 'a'], [70, 14, 120, 'b'], [10, 40, 90, 'c'], [82, 44, 180, 'a'],
  [-10, 70, 200, 'b'], [64, 78, 110, 'c'], [36, 26, 70, 'b'], [40, 96, 140, 'a'],
]

function Bokeh({ p, b, i }) {
  const [l, t, s, k] = b
  const y = useTransform(p, [0, 1], [60 + i * 10, -80 - i * 14])
  return <motion.span className={`ring__bokeh ring__bokeh--${k}`} style={{ left: `${l}%`, top: `${t}%`, width: s, height: s, y, animationDelay: `${-i * 1.7}s` }} />
}

export default function Ring() {
  const ev = eventById('ring')
  const { groom, bride } = WEDDING
  const secRef = useRef(null)
  const stageRef = useRef(null)
  const svgRef = useRef(null)
  const lockedRef = useRef(false)
  const [locked, setLocked] = useState(false)
  const [shineKey, setShineKey] = useState(0)
  const pulse = useAnimationControls()
  const boxOpen = useInView(stageRef, { once: true, amount: 0.3 })
  const live = useInView(secRef, { amount: 0 })
  const lockTimer = useRef(0)
  useEffect(() => () => clearTimeout(lockTimer.current), [])

  /* section-level progress for parallax */
  const { scrollYProgress: secP } = useScroll({ target: secRef, offset: ['start end', 'end start'] })
  const mandalaRot = useTransform(secP, [0, 1], [-40, 80])

  /* stage progress: rings fly in from opposite sides and lock at the centre */
  const { scrollYProgress: raw } = useScroll({ target: stageRef, offset: ['start 0.98', 'center 0.8'] })
  const p = useSpring(raw, { stiffness: 90, damping: 20, mass: 0.4 })
  const xA = useTransform(p, [0, 1], [-250, 0])
  const xB = useTransform(p, [0, 1], [250, 0])
  const yA = useTransform(p, [0, 0.6, 1], [-70, 12, 0])
  const yB = useTransform(p, [0, 0.6, 1], [70, -12, 0])
  const rA = useTransform(p, [0, 1], [-150, 0])
  const rB = useTransform(p, [0, 1], [150, 0])
  const op = useTransform(p, [0, 0.25], [0, 1])
  const glow = useTransform(p, [0.4, 1], [0.15, 1])
  const glowS = useTransform(p, [0.4, 1], [0.6, 1])

  const burstAtRings = (count = 60) => {
    const el = svgRef.current
    if (!el) return
    const r = el.getBoundingClientRect()
    fx.burst(r.left + (r.width * 200) / 400, r.top + (r.height * G.cy) / 380, { kind: 'spark', colors: SPARK_COLORS, count, power: 6.5 })
  }

  useMotionValueEvent(raw, 'change', (v) => {
    if (v > 0.97 && !lockedRef.current) {
      lockedRef.current = true
      lockTimer.current = setTimeout(() => {
        setLocked(true)
        burstAtRings(70)
        pulse.start({ scale: [1, 1.12, 0.97, 1], transition: { duration: 0.9, ease: 'easeOut' } })
      }, 260)
    }
  })

  const onRingsTap = (e) => {
    const x = e.clientX
    const y = e.clientY
    if (x || y) fx.burst(x, y, { kind: 'spark', colors: SPARK_COLORS, count: 50, power: 6 })
    else burstAtRings(50)
    setShineKey((k) => k + 1)
    pulse.start({ scale: [1, 1.08, 1], rotate: [0, -4, 3, 0], transition: { duration: 0.7, ease: 'easeOut' } })
  }

  return (
    <section id="ring" className={`sec ring${live ? ' is-live' : ''}`} ref={secRef}>
      {/* background layers */}
      <div className="ring__bg" aria-hidden="true">
        {BOKEH.map((b, i) => <Bokeh key={i} p={secP} b={b} i={i} />)}
        {HEARTS.map(([l, t, s, d, dur], i) => (
          <span key={i} className="ring__heart" style={{ left: `${l}%`, top: `${t}%`, width: s, animationDelay: `${d}s`, animationDuration: `${dur}s` }}>
            <Heart className="ring__heart-svg" />
          </span>
        ))}
        {STARS.map(([l, t, s, d], i) => (
          <StarIcon key={i} className="ring__star" style={{ left: `${l}%`, top: `${t}%`, width: s, height: s, animationDelay: `${d}s` }} />
        ))}
      </div>
      <div className="ring__lace ring__lace--top" aria-hidden="true" />
      <div className="ring__lace ring__lace--bottom" aria-hidden="true" />
      <Corner className="ring__corner ring__corner--tl" size={80} />
      <Corner className="ring__corner ring__corner--tr" size={80} />

      <div className="sec__inner">
        <SectionHead hindi={ev.hindi} kicker="The Ring Ceremony" title={ev.name} sub={ev.tagline} />

        <div className="ring__grid">
          {/* ── stage: velvet box + interlocking rings ── */}
          <div className="ring__stage" ref={stageRef}>
            <motion.div className="ring__mandala" style={{ rotate: mandalaRot }} aria-hidden="true">
              <Mandala size={360} spin={160} />
            </motion.div>

            <svg ref={svgRef} className="ring__svg" viewBox="0 0 400 380" role="img" aria-label={`Two gold rings interlocking above an open velvet ring box — ${groom.name} and ${bride.name}`}>
              <RingDefs />
              <mask id="ring-mask" maskUnits="userSpaceOnUse" x="0" y="0" width="400" height="380">
                <motion.circle cx={G.ax} cy={G.cy} r={G.r} fill="none" stroke="#fff" strokeWidth={G.band} style={{ x: xA, y: yA }} />
                <motion.circle cx={G.bx} cy={G.cy} r={G.r} fill="none" stroke="#fff" strokeWidth={G.band} style={{ x: xB, y: yB }} />
              </mask>

              {/* halo + light beam out of the box */}
              <motion.circle cx="200" cy={G.cy} r="130" fill="url(#ring-glow)" style={{ opacity: glow, scale: glowS }} />
              <motion.path
                d="M188 294 L120 96 L280 96 L212 294Z"
                fill="url(#ring-beam)"
                initial={{ opacity: 0, scaleY: 0.2 }}
                animate={boxOpen ? { opacity: 0.55, scaleY: 1 } : {}}
                style={{ originY: 1 }}
                transition={{ duration: 1.2, delay: 0.7, ease: 'easeOut' }}
              />
              <g className="ring__beam-flicker">
                <path d="M196 292 L170 120 M204 292 L230 120 M200 292 V110" stroke="#fff" strokeOpacity=".35" strokeWidth=".8" />
              </g>

              <VelvetBox open={boxOpen} mono={`${groom.name[0]} ♡ ${bride.name[0]}`} />

              {/* the pair */}
              <motion.g animate={pulse} style={{ originX: '200px', originY: `${G.cy}px` }}>
                <g className={`ring__float${locked ? ' is-on' : ''}`}>
                  <g className={`ring__turn${locked ? ' is-on' : ''}`}>
                    <motion.g style={{ x: xA, y: yA, rotate: rA, opacity: op }}>
                      <Band cx={G.ax} grad="ring-goldA" />
                    </motion.g>
                    <motion.g style={{ x: xB, y: yB, rotate: rB, opacity: op }}>
                      <Band cx={G.bx} grad="ring-goldB" />
                      <Diamond cx={G.bx} />
                      <Sparkle x={G.bx + 11} y={G.cy - G.r - 29} s={0.9} className="ring__glint" />
                      <Sparkle x={G.bx - 12} y={G.cy - G.r - 14} s={0.5} className="ring__glint ring__glint--2" />
                    </motion.g>
                    {/* ring A passes over B at the lower crossing → true interlock */}
                    <motion.g style={{ x: xA, y: yA, rotate: rA, opacity: op }}>
                      <g clipPath="url(#ring-clipA)"><Band cx={G.ax} grad="ring-goldA" /></g>
                    </motion.g>
                    {/* shine sweeps (masked to the bands) */}
                    <g mask="url(#ring-mask)">
                      <rect className={`ring__shine${locked ? ' is-on' : ''}`} x="40" y="60" width="44" height="200" fill="url(#ring-shine)" transform="rotate(18 62 160)" />
                      <motion.rect
                        key={shineKey}
                        x="40" y="60" width="54" height="200" fill="url(#ring-shine)"
                        initial={{ x: -40, opacity: 0 }}
                        animate={shineKey ? { x: [ -40, 330 ], opacity: [0, 1, 1, 0] } : {}}
                        transition={{ duration: 0.9, ease: 'easeInOut' }}
                      />
                    </g>
                  </g>
                </g>
              </motion.g>

              {/* lock sparkle at the crossing */}
              <motion.g
                initial={false}
                animate={locked ? { scale: [0, 1.6, 1], opacity: [0, 1, 0.9], rotate: [0, 90] } : { scale: 0, opacity: 0 }}
                transition={{ duration: 1, ease: 'easeOut' }}
                style={{ originX: '200px', originY: '103px' }}
              >
                <g transform="translate(200 103)">
                  <path className="ring__lockstar" d={sparklePath} fill="#fff" transform="scale(1.3)" />
                </g>
              </motion.g>
            </svg>

            <button type="button" className="ring__tap" onClick={onRingsTap} aria-label="Make the rings sparkle" />

            <Reveal variant="zoom" delay={0.4} className="ring__hint">
              <StarIcon className="ring__hint-star" /> Tap the rings
            </Reveal>
          </div>

          {/* ── words + details ── */}
          <div className="ring__text">
            <Reveal variant="blur" className="ring__names">
              <span className="ring__name">{groom.name}</span>
              <span className="ring__amp" aria-hidden="true">
                <svg viewBox="0 0 60 34">
                  <circle cx="22" cy="17" r="12" />
                  <circle cx="38" cy="17" r="12" />
                </svg>
              </span>
              <span className="sr-only">and</span>
              <span className="ring__name">{bride.name}</span>
            </Reveal>
            <Reveal variant="down" delay={0.15} className="ring__hindi" lang="hi">{groom.hindi} · {bride.hindi}</Reveal>
            <Reveal variant="right" delay={0.2}>
              <p className="ring__desc">{ev.desc}</p>
            </Reveal>
            <Reveal stagger={0.12} className="ring__chips">
              <Reveal.Item variant="flip" className="ring__chip">Exchange of rings</Reveal.Item>
              <Reveal.Item variant="flip" className="ring__chip">Blessings of elders</Reveal.Item>
              <Reveal.Item variant="flip" className="ring__chip">Celebration lunch</Reveal.Item>
            </Reveal>
            <EventInfo ev={ev} className="ring__info" />
          </div>
        </div>
      </div>
    </section>
  )
}
