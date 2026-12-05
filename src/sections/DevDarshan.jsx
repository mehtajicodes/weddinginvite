import { useRef } from 'react'
import { motion, useScroll, useTransform, useSpring } from 'framer-motion'
import { WEDDING } from '../data/wedding.js'
import { eventById } from '../lib/calendar.js'
import SectionHead from '../components/SectionHead.jsx'
import EventInfo from '../components/EventInfo.jsx'
import Reveal from '../components/Reveal.jsx'
import { Diya } from '../components/Ornaments.jsx'
import { DevDefs, Bell, Emblem, Temple, Altar, Petals } from './DevDarshan.art.jsx'
import './DevDarshan.css'

/* chain length (svg units), size, pitch (Hz). First & last only show on wider screens. */
const BELLS = [
  { chain: 30, scale: 0.78, pitch: 1175, wide: true },
  { chain: 46, scale: 0.84, pitch: 988 },
  { chain: 86, scale: 1.02, pitch: 740 },
  { chain: 20, scale: 0.92, pitch: 880 },
  { chain: 64, scale: 1.1, pitch: 587 },
  { chain: 34, scale: 0.8, pitch: 1047 },
  { chain: 58, scale: 0.9, pitch: 784, wide: true },
]

export default function DevDarshan() {
  const ev = eventById('devdarshan')
  const chant = WEDDING.invocation.chant
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const p = useSpring(scrollYProgress, { stiffness: 90, damping: 24, mass: 0.4 })

  const sunY = useTransform(p, [0, 0.45], [70, -6])
  const sunScale = useTransform(p, [0, 0.45], [0.86, 1])
  const templeY = useTransform(p, [0, 0.5], [30, -4])
  const glowO = useTransform(p, [0.05, 0.35], [0.25, 1])
  const tickerX = useTransform(p, [0, 1], [0, -260])
  const trail = useTransform(p, [0.4, 0.72], [0, 1])

  return (
    <section id="devdarshan" className="sec devdarshan" ref={ref}>
      <DevDefs />
      <motion.div className="devdarshan__dawn" style={{ opacity: glowO }} aria-hidden="true" />
      <Petals />

      <div className="devdarshan__beam" aria-hidden="true" />
      <div className="devdarshan__bells">
        {BELLS.map((b, i) => (
          <Bell key={i} idx={i} chain={b.chain} scale={b.scale} pitch={b.pitch} className={b.wide ? 'devdarshan__bell--wide' : ''} />
        ))}
      </div>

      <div className="sec__inner">
        <div className="devdarshan__row devdarshan__row--top">
          <div className="devdarshan__vision" aria-hidden="true">
            <motion.div className="devdarshan__sun" style={{ y: sunY, scale: sunScale }}>
              <Reveal variant="zoom">
                <Emblem name={chant.split(' ').slice(0, 2).join(' ')} />
              </Reveal>
            </motion.div>
            <motion.div className="devdarshan__temple-wrap" style={{ y: templeY }}>
              <Reveal variant="up" delay={0.15}>
                <Temple />
              </Reveal>
            </motion.div>
          </div>

          <div className="devdarshan__intro">
            <SectionHead hindi={ev.hindi} kicker="The first blessing" title={ev.name} sub={ev.tagline} />
            <Reveal variant="blur" delay={0.1} className="devdarshan__desc-wrap">
              <p className="devdarshan__desc">{ev.desc}</p>
            </Reveal>
            <Reveal variant="up" delay={0.25} className="devdarshan__hint">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M12 3v2M7 17h10l-1.5-2V11a3.5 3.5 0 0 0-7 0v4zM10.5 19a1.5 1.5 0 0 0 3 0" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              Tap the bells, the shankh &amp; the thaal
            </Reveal>
          </div>
        </div>

        <div className="devdarshan__ticker" role="marquee" aria-label={chant}>
          <motion.div className="devdarshan__ticker-shift" style={{ x: tickerX }}>
            <div className="devdarshan__ticker-track" aria-hidden="true">
              {Array.from({ length: 12 }).map((_, i) => (
                <span key={i} className="devdarshan__ticker-item" lang="hi">
                  {chant}
                  <svg viewBox="0 0 20 20"><path d="M10 1l2.4 6.6L19 10l-6.6 2.4L10 19l-2.4-6.6L1 10l6.6-2.4z" fill="currentColor" /></svg>
                </span>
              ))}
            </div>
          </motion.div>
        </div>

        <div className="devdarshan__row devdarshan__row--bottom">
          <Reveal variant="zoom" className="devdarshan__altar-wrap">
            <Diya size={46} className="devdarshan__side-diya devdarshan__side-diya--l" />
            <Altar trail={trail} />
            <Diya size={46} className="devdarshan__side-diya devdarshan__side-diya--r" />
          </Reveal>
          <div className="devdarshan__info">
            <Reveal variant="flip" className="devdarshan__info-kicker" lang="hi">{WEDDING.invocation.ram}</Reveal>
            <EventInfo ev={ev} />
          </div>
        </div>
      </div>
    </section>
  )
}
