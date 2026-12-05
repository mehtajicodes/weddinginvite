import { useRef, useState } from 'react'
import { motion, useInView, useScroll, useSpring, useTransform } from 'framer-motion'
import { WEDDING } from '../data/wedding.js'
import SectionHead from '../components/SectionHead.jsx'
import Reveal from '../components/Reveal.jsx'
import { Corner, Mandala } from '../components/Ornaments.jsx'
import { fx } from '../lib/fx.js'
import { EASE } from '../lib/motion.js'
import { Jharokha } from './Couple.art.jsx'
import './Couple.css'

/* ── one person: jharokha portrait + name block ────────────────────────────── */
function Person({ who }) {
  const p = WEDDING[who]
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, amount: 0.35 })
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const fromLeft = who === 'groom'
  return (
    <article className={`couple__person couple__person--${who}`} ref={ref}>
      <motion.div
        className="couple__frame"
        initial={{ opacity: 0, x: fromLeft ? -90 : 90, rotateY: fromLeft ? 28 : -28 }}
        animate={inView ? { opacity: 1, x: 0, rotateY: 0 } : undefined}
        transition={{ duration: 1.2, ease: EASE }}
        style={{ transformPerspective: 1000 }}
      >
        <div className="couple__glow" aria-hidden="true" />
        <Jharokha who={who} inView={inView} parallax={scrollYProgress} />
      </motion.div>

      <Reveal stagger={0.11} delay={0.35} className="couple__bio">
        <Reveal.Item variant="up" className="couple__role">{who === 'groom' ? 'The Groom' : 'The Bride'}</Reveal.Item>
        <Reveal.Item as="h3" variant="blur" className="couple__name">{p.name}</Reveal.Item>
        <Reveal.Item variant="up" className="couple__hindi" lang="hi">{p.hindi}</Reveal.Item>
        <Reveal.Item variant="zoom" className="couple__home">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21zM12 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z" /></svg>
          <span>{p.home}</span>
        </Reveal.Item>
        <Reveal.Item as="p" variant="up" className="couple__about">{p.about}</Reveal.Item>
      </Reveal>
    </article>
  )
}

/* ── the "&" with a beating heart that showers petals on tap ───────────────── */
function Ampersand() {
  const [pops, setPops] = useState(0)
  const burst = (e) => {
    const r = e.currentTarget.getBoundingClientRect()
    fx.burst(r.left + r.width / 2, r.top + r.height / 2, {
      kind: 'petal', count: 48, power: 9,
      colors: ['#e75480', '#c1121f', '#f7b32b', '#d4a24c', '#ffd1dc'],
    })
    setPops((n) => n + 1)
  }
  return (
    <Reveal variant="zoom" delay={0.2} className="couple__amp">
      <span className="couple__amp-line" aria-hidden="true" />
      <div className="couple__amp-core">
        <motion.span
          className="couple__amp-glyph"
          aria-hidden="true"
          animate={{ rotate: [-3, 3, -3] }}
          transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
        >&amp;</motion.span>
        <motion.button
          type="button"
          className="couple__heart"
          onClick={burst}
          aria-label={`Shower ${WEDDING.groom.name} and ${WEDDING.bride.name} with petals`}
          whileTap={{ scale: 0.85 }}
        >
          <motion.svg
            viewBox="0 0 32 32"
            aria-hidden="true"
            animate={{ scale: [1, 1.2, 1, 1.12, 1] }}
            transition={{ duration: 1.3, repeat: Infinity, ease: 'easeInOut', times: [0, 0.15, 0.3, 0.45, 1] }}
          >
            <defs>
              <linearGradient id="couple-heart" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#ff6b8b" />
                <stop offset="1" stopColor="#b3122e" />
              </linearGradient>
            </defs>
            <path d="M16 28S3 20 3 11.5A6.5 6.5 0 0 1 16 8a6.5 6.5 0 0 1 13 3.5C29 20 16 28 16 28z" fill="url(#couple-heart)" stroke="#f3dc9b" strokeWidth="1.2" />
            <path d="M8.5 10.5a3.5 3.5 0 0 1 4-2.5" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" fill="none" opacity=".7" />
          </motion.svg>
          {pops > 0 && (
            <motion.span
              key={pops}
              className="couple__heart-ring"
              initial={{ scale: 0.6, opacity: 0.9 }}
              animate={{ scale: 2.4, opacity: 0 }}
              transition={{ duration: 0.8, ease: 'easeOut' }}
            />
          )}
        </motion.button>
      </div>
      <span className="couple__amp-line" aria-hidden="true" />
      <p className="couple__amp-hint">Tap the heart to shower some love</p>
    </Reveal>
  )
}

/* ── love-story milestone icons ────────────────────────────────────────────── */
const ICONS = [
  // 1 — a glass of thandai with a splash
  <g key="glass">
    <path d="M10 8h12l-1.8 17.5a2 2 0 0 1-2 1.8h-4.4a2 2 0 0 1-2-1.8z" />
    <path d="M11 14h10" />
    <path d="M11.3 14l.8 10.5h7.8l.8-10.5z" fill="currentColor" opacity=".25" stroke="none" />
    <motion.g animate={{ y: [0, -2, 0], opacity: [1, 0.5, 1] }} transition={{ duration: 1.8, repeat: Infinity }}>
      <circle cx="24.5" cy="6" r="1.2" fill="currentColor" stroke="none" />
      <circle cx="26.5" cy="10" r=".9" fill="currentColor" stroke="none" />
      <circle cx="22" cy="3.5" r=".8" fill="currentColor" stroke="none" />
    </motion.g>
  </g>,
  // 2 — a phone with a heart, calls across the ghats
  <g key="phone">
    <rect x="10" y="4" width="12" height="24" rx="2.5" />
    <path d="M14.5 7h3M15 25h2" />
    <motion.path
      d="M16 19.5s-3.6-2.2-3.6-4.6a1.9 1.9 0 0 1 3.6-.9 1.9 1.9 0 0 1 3.6.9c0 2.4-3.6 4.6-3.6 4.6z"
      fill="currentColor" stroke="none"
      style={{ originX: 0.5, originY: 0.5 }}
      animate={{ scale: [1, 1.18, 1] }} transition={{ duration: 1.2, repeat: Infinity }}
    />
    <path d="M25 11a5 5 0 0 1 0 8M27.5 8.5a8.5 8.5 0 0 1 0 13" opacity=".7" />
  </g>,
  // 3 — chai in a kulhad with steam
  <g key="chai">
    <path d="M8 13h14l-1.6 12a2.5 2.5 0 0 1-2.5 2.2h-5.8a2.5 2.5 0 0 1-2.5-2.2z" />
    <path d="M22 15.5h1.6a2.8 2.8 0 0 1 0 5.6H21.4" />
    <path d="M9 17h12" opacity=".6" />
    {[11.5, 15, 18.5].map((x, i) => (
      <motion.path
        key={x}
        d={`M${x} 10c-1.4-1.6 1.4-2.8 0-4.6`}
        animate={{ y: [1, -1.5, 1], opacity: [0.2, 1, 0.2] }}
        transition={{ duration: 2.2, repeat: Infinity, delay: i * 0.35 }}
      />
    ))}
  </g>,
  // 4 — the ring
  <g key="ring">
    <circle cx="16" cy="20" r="7.5" />
    <circle cx="16" cy="20" r="5.2" opacity=".5" />
    <path d="M12.5 8.5h7l2 2.6-5.5 4.4-5.5-4.4z" fill="currentColor" fillOpacity=".25" />
    <motion.path
      d="M26 4v4M24 6h4M5 10v3M3.5 11.5h3"
      animate={{ opacity: [0.15, 1, 0.15], scale: [0.8, 1.1, 0.8] }}
      style={{ originX: 0.5, originY: 0.5 }}
      transition={{ duration: 2, repeat: Infinity }}
    />
  </g>,
]
const HEART_ICON = (
  <path d="M16 27S4 20 4 12a6 6 0 0 1 12-2 6 6 0 0 1 12 2c0 8-12 15-12 15z" />
)

/* ── love story timeline: line draws with scroll ───────────────────────────── */
function Story() {
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 72%', 'end 62%'] })
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 24, mass: 0.4 })
  const dotTop = useTransform(progress, (v) => `${Math.min(100, Math.max(0, v * 100))}%`)
  const forever = `${WEDDING.date.day} ${WEDDING.date.month} ${WEDDING.date.year}`
  return (
    <div className="couple__story">
      <Reveal stagger={0.12} className="couple__story-head">
        <Reveal.Item variant="up" className="couple__story-kicker">How it all began</Reveal.Item>
        <Reveal.Item as="h3" variant="blur" className="couple__story-title">Our Love Story</Reveal.Item>
      </Reveal>

      <div className="couple__timeline" ref={ref}>
        <div className="couple__track" aria-hidden="true">
          <motion.div className="couple__track-fill" style={{ scaleY: progress }} />
          <motion.div className="couple__track-dot" style={{ top: dotTop }} />
        </div>
        <ol className="couple__ms-list">
          {WEDDING.story.map((s, i) => {
            const right = i % 2 === 1
            return (
              <li key={s.year + s.title} className={`couple__ms ${right ? 'couple__ms--r' : 'couple__ms--l'}`}>
                <motion.div
                  className="couple__ms-node"
                  initial={{ scale: 0, rotate: -90 }}
                  whileInView={{ scale: 1, rotate: 0 }}
                  viewport={{ once: true, amount: 0.8 }}
                  transition={{ type: 'spring', stiffness: 220, damping: 16 }}
                >
                  <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    {ICONS[i] || HEART_ICON}
                  </svg>
                </motion.div>
                <Reveal variant={right ? 'right' : 'left'} amount={0.4} className="couple__ms-card">
                  <span className="couple__ms-year">{s.year}</span>
                  <h4 className="couple__ms-title">{s.title}</h4>
                  <p className="couple__ms-text">{s.text}</p>
                </Reveal>
              </li>
            )
          })}
        </ol>
        <Reveal variant="zoom" className="couple__forever">
          <svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 27S4 20 4 12a6 6 0 0 1 12-2 6 6 0 0 1 12 2c0 8-12 15-12 15z" /></svg>
          <span><em>and forever begins</em> {forever}</span>
        </Reveal>
      </div>
    </div>
  )
}

export default function Couple() {
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const mandalaY = useTransform(scrollYProgress, [0, 1], ['-10%', '30%'])
  return (
    <section id="couple" className="sec couple" ref={ref}>
      <div className="couple__bg" aria-hidden="true">
        <motion.div className="couple__mandala couple__mandala--a" style={{ y: mandalaY }}><Mandala size={520} spin={160} /></motion.div>
        <motion.div className="couple__mandala couple__mandala--b" style={{ y: mandalaY }}><Mandala size={420} spin={200} /></motion.div>
        <Corner className="couple__corner couple__corner--tl" size={96} />
        <Corner className="couple__corner couple__corner--tr" size={96} />
      </div>
      <div className="sec__inner">
        <SectionHead
          hindi="वर • वधू"
          kicker="Two hearts · one destiny"
          title={<>The Bride <span className="couple__nowrap">&amp; The Groom</span></>}
          sub={WEDDING.tagline}
        />
        <div className="couple__pair">
          <Person who="groom" />
          <Ampersand />
          <Person who="bride" />
        </div>
        <Story />
      </div>
    </section>
  )
}
