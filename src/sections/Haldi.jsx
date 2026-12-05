import { useRef, useState } from 'react'
import { motion, useScroll, useTransform, useSpring } from 'framer-motion'
import { eventById } from '../lib/calendar.js'
import { fx } from '../lib/fx.js'
import SectionHead from '../components/SectionHead.jsx'
import EventInfo from '../components/EventInfo.jsx'
import Reveal from '../components/Reveal.jsx'
import { Toran } from '../components/Ornaments.jsx'
import { HaldiDefs, Marigold, MangoLadi, BlobShape, HandPrint, Urli, Bouncy } from './Haldi.art.jsx'
import './Haldi.css'

const HALDI_COLORS = ['#f7c600', '#ffde59', '#f28c28', '#f7b32b', '#e8590c', '#fff3a0']

/* decorative splashes that splat in on view: [left%, top%, size px, variant, rotate, delay] */
const SPLASHES = [
  [-14, 12, 140, 0, 10, 0],
  [78, 30, 130, 1, -20, 0.1],
  [-8, 50, 120, 2, 40, 0.05],
  [80, 66, 160, 0, 120, 0.15],
  [4, 84, 110, 1, 200, 0.1],
]
/* hand-prints: [left%, top%, size, rotate, delay, wide-only] */
const HANDS = [
  [76, 5, 58, 18, 0.2, false],
  [6, 33, 58, -22, 0.35, false],
  [92, 54, 54, 30, 0.2, true],
  [10, 73, 66, -10, 0.3, true],
  [82, 88, 60, 14, 0.4, false],
]
/* parallax floating marigolds: [left%, top%, size, tone, from, to] */
const FLOATERS = [
  [3, 20, 46, 'yellow', 120, -160],
  [93, 38, 38, 'orange', -60, 200],
  [16, 60, 34, 'orange', 160, -120],
  [90, 76, 50, 'yellow', 80, -220],
  [46, 95, 30, 'orange', 40, -140],
]

function Floater({ p, f }) {
  const [left, top, size, tone, from, to] = f
  const y = useTransform(p, [0, 1], [from, to])
  return (
    <motion.div className="haldi__floater" style={{ left: `${left}%`, top: `${top}%`, y }} aria-hidden="true">
      <Marigold size={size} tone={tone} className="haldi__spin" />
    </motion.div>
  )
}

export default function Haldi() {
  const ev = eventById('haldi')
  const ref = useRef(null)
  const seq = useRef(0)
  const [splats, setSplats] = useState([])
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const p = useSpring(scrollYProgress, { stiffness: 80, damping: 22, mass: 0.5 })
  const bigRot = useTransform(p, [0, 1], [0, 140])
  const bigRot2 = useTransform(p, [0, 1], [0, -160])
  const urliY = useTransform(p, [0.2, 0.8], [24, -24])

  const onTap = (e) => {
    if (e.target.closest('a, button, [role="button"]')) return
    const r = ref.current.getBoundingClientRect()
    const id = ++seq.current
    setSplats((s) => [
      ...s.slice(-5),
      { id, x: e.clientX - r.left, y: e.clientY - r.top, rot: Math.round(Math.random() * 360), v: id % 3, size: 90 + Math.round(Math.random() * 60) },
    ])
    fx.burst(e.clientX, e.clientY, { kind: 'petal', colors: HALDI_COLORS, count: 30, power: 6 })
  }
  const drop = (id) => setSplats((s) => s.filter((x) => x.id !== id))

  return (
    <section id="haldi" className="sec haldi" ref={ref} onClick={onTap}>
      <HaldiDefs />
      <div className="haldi__rays" aria-hidden="true" />

      {/* background: splashes, hand-prints, floating marigolds */}
      <div className="haldi__bg" aria-hidden="true">
        {SPLASHES.map(([l, t, s, v, rot, d], i) => (
          <motion.svg
            key={i}
            className="haldi__splash"
            viewBox="0 0 100 100"
            style={{ left: `${l}%`, top: `${t}%`, width: s, height: s }}
            initial={{ scale: 0, rotate: rot - 40 }}
            whileInView={{ scale: 1, rotate: rot }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{ type: 'spring', stiffness: 260, damping: 8, delay: d }}
          >
            <BlobShape v={v} />
          </motion.svg>
        ))}
        {HANDS.map(([l, t, s, rot, d, wide], i) => (
          <motion.div
            key={i}
            className={`haldi__handwrap${wide ? ' haldi__handwrap--wide' : ''}`}
            style={{ left: `${l}%`, top: `${t}%`, width: s }}
            initial={{ scale: 1.8, opacity: 0, rotate: rot - 14 }}
            whileInView={{ scale: 1, opacity: 1, rotate: rot }}
            viewport={{ once: true, amount: 0.6 }}
            transition={{ type: 'spring', stiffness: 520, damping: 20, delay: d }}
          >
            <HandPrint color={i % 2 ? '#f08c00' : '#e8590c'} />
          </motion.div>
        ))}
        <motion.div className="haldi__big haldi__big--tr" style={{ rotate: bigRot }}>
          <Marigold size={190} tone="orange" className="haldi__spin" />
        </motion.div>
        <motion.div className="haldi__big haldi__big--bl" style={{ rotate: bigRot2 }}>
          <Marigold size={230} tone="yellow" className="haldi__spin haldi__spin--rev" />
        </motion.div>
        {FLOATERS.map((f, i) => <Floater key={i} p={p} f={f} />)}
      </div>

      <div className="haldi__torans" aria-hidden="true">
        {[0, 1, 2].map((i) => <Toran key={i} count={11} className="haldi__toran" />)}
      </div>
      <MangoLadi className="haldi__ladi--l" />
      <MangoLadi className="haldi__ladi--r" />

      <div className="sec__inner">
        <SectionHead hindi={ev.hindi} kicker="Turmeric · Marigolds · Dhol" title={<Bouncy text={ev.name} />} sub={ev.tagline} />

        <div className="haldi__grid">
          <div className="haldi__art">
            <motion.div style={{ y: urliY }}>
              <Reveal variant="zoom">
                <Urli />
              </Reveal>
            </motion.div>
            <Reveal variant="swing" delay={0.2} className="haldi__hint">
              <HandPrint className="haldi__hint-hand" color="#e8590c" />
              Tap anywhere to play Haldi!
            </Reveal>
          </div>

          <div className="haldi__text">
            <Reveal variant="right" className="haldi__desc-wrap">
              <p className="haldi__desc">{ev.desc}</p>
            </Reveal>
            <div className="haldi__card">
              <Marigold size={58} tone="orange" className="haldi__card-flower haldi__spin" />
              <EventInfo ev={ev} />
            </div>
          </div>
        </div>
      </div>

      {/* tap splats */}
      <div className="haldi__splats" aria-hidden="true">
        {splats.map((s) => (
          <motion.svg
            key={s.id}
            className="haldi__splat"
            viewBox="0 0 100 100"
            style={{ left: s.x, top: s.y, width: s.size, height: s.size, marginLeft: -s.size / 2, marginTop: -s.size / 2 }}
            initial={{ scale: 0, opacity: 1, rotate: s.rot }}
            animate={{ scale: [0, 1.22, 0.92, 1], opacity: [1, 1, 1, 0] }}
            transition={{ duration: 2.2, times: [0, 0.14, 0.26, 1], ease: 'easeOut' }}
            onAnimationComplete={() => drop(s.id)}
          >
            <BlobShape v={s.v} />
          </motion.svg>
        ))}
      </div>
    </section>
  )
}
