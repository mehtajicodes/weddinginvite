import { useCallback, useEffect, useRef } from 'react'
import { motion, useAnimationControls, useInView, useScroll, useTransform } from 'framer-motion'
import { WEDDING } from '../data/wedding.js'
import { eventById } from '../lib/calendar.js'
import { fx } from '../lib/fx.js'
import SectionHead from '../components/SectionHead.jsx'
import EventInfo from '../components/EventInfo.jsx'
import Reveal from '../components/Reveal.jsx'
import { Backdrop, Ballroom, Chandelier, CurtainPanel, Glasses, Tassel } from './Reception.art.jsx'
import './Reception.css'

const GOLD = ['#f3dc9b', '#d4af37', '#fff6d5', '#ffd36b', '#b8892c']

/* floating bokeh lights: [left%, top%, size px, duration s, delay s, opacity] */
const BOKEH = [
  [6, 12, 46, 14, 0, 0.5], [84, 8, 30, 11, 2, 0.6], [18, 34, 22, 12, 4, 0.55], [72, 28, 58, 17, 1, 0.35],
  [92, 46, 26, 13, 3, 0.5], [4, 58, 34, 15, 5, 0.45], [60, 52, 18, 10, 0.5, 0.6], [30, 70, 52, 18, 2.5, 0.3],
  [80, 74, 40, 16, 6, 0.4], [44, 88, 24, 12, 1.5, 0.5], [12, 90, 30, 14, 3.5, 0.45], [52, 18, 14, 9, 4.5, 0.6],
  [38, 44, 36, 19, 7, 0.3], [94, 92, 22, 11, 0.8, 0.5],
]

export default function Reception() {
  const ev = eventById('reception')
  const { groom, bride } = WEDDING
  const secRef = useRef(null)
  const live = useInView(secRef, { margin: '160px 0px' })

  /* curtains part as the stage scrolls into view */
  const stageRef = useRef(null)
  const { scrollYProgress: open } = useScroll({ target: stageRef, offset: ['start 92%', 'start 48%'] })
  const panelScale = useTransform(open, [0, 1], [1, 0.17])
  const tasselO = useTransform(open, [0.6, 1], [0, 1])
  const { scrollYProgress: pass } = useScroll({ target: stageRef, offset: ['start end', 'end start'] })
  const chandY = useTransform(pass, [0, 1], [-30, 40])
  const roomY = useTransform(pass, [0, 1], [0, -18])
  const titleScale = useTransform(open, [0.4, 1], [0.9, 1])

  /* glasses clink: on first view, then on tap */
  const glass = useAnimationControls()
  const flash = useAnimationControls()
  const cheers = useAnimationControls()
  const glassRef = useRef(null)
  const timers = useRef([])
  const glassesInView = useInView(glassRef, { once: true, amount: 0.8 })
  const clink = useCallback(() => {
    glass.start((c) => ({
      rotate: [0, -c * 5, -c * 2.5, -c * 5, 0],
      transition: { duration: 1.5, times: [0, 0.32, 0.46, 0.58, 1], ease: 'easeInOut' },
    }))
    const ting = { opacity: [0, 1, 0], scale: [0.3, 1.25, 0.6], rotate: [0, 45, 90] }
    flash.start({ ...ting, transition: { duration: 0.5, delay: 0.42 } }).then(() => flash.start({ ...ting, transition: { duration: 0.45, delay: 0.02 } }))
    cheers.start({ opacity: [0, 1, 1], y: [12, -4, 0], scale: [0.6, 1.12, 1], transition: { duration: 0.8, delay: 0.5, ease: 'easeOut' } })
    const el = glassRef.current
    if (!el) return
    const hit = () => {
      const r = el.getBoundingClientRect()
      fx.burst(r.left + r.width / 2, r.top + r.height * 0.2, { kind: 'spark', count: 26, power: 4.2, colors: GOLD })
    }
    timers.current.push(setTimeout(hit, 480), setTimeout(hit, 870))
  }, [glass, flash, cheers])
  useEffect(() => () => timers.current.forEach(clearTimeout), [])
  useEffect(() => {
    if (!glassesInView) return
    const t = setTimeout(clink, 500)
    return () => clearTimeout(t)
  }, [glassesInView, clink])

  const sparkle = (e) => {
    if (glassRef.current?.contains(e.target)) return
    fx.burst(e.clientX, e.clientY, { kind: 'spark', count: 36, power: 5, colors: GOLD })
  }

  return (
    <section id="reception" ref={secRef} className={`sec reception${live ? '' : ' is-idle'}`} aria-label={ev.name}>
      <div className="reception__bg" aria-hidden="true">
        {BOKEH.map(([l, t, s, d, dl, o], i) => (
          <span key={i} className="reception__bokeh" style={{ left: `${l}%`, top: `${t}%`, width: s, height: s, animationDuration: `${d}s`, animationDelay: `${-dl}s`, '--bo': o }} />
        ))}
      </div>

      <div className="sec__inner">
        <SectionHead hindi={ev.hindi} kicker="A Royal Evening" title={ev.name} sub={ev.tagline} />

        <div className="reception__grid">
          <div className="reception__stage-wrap">
            <div className="reception__stage" ref={stageRef} onClick={sparkle}>
              <div className="reception__backdrop" aria-hidden="true"><Backdrop id="reception-bd" /></div>
              <div className="reception__spot" aria-hidden="true" />

              <motion.div className="reception__chand" style={{ y: chandY }} aria-hidden="true">
                <motion.div
                  key={live ? 'swing' : 'still'}
                  className="reception__chand-swing"
                  animate={live && { rotate: [-2.2, 2.2, -2.2] }}
                  transition={{ duration: 6.5, repeat: Infinity, ease: 'easeInOut' }}
                >
                  <Chandelier id="reception-ch" live={live} />
                </motion.div>
              </motion.div>

              <motion.div className="reception__mm" style={{ scale: titleScale }} initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.6 }}>
                <Reveal variant="down" delay={0.2} className="reception__mm-k">Introducing</Reveal>
                <motion.p
                  className="reception__mm-title gold-text"
                  variants={{
                    hidden: { clipPath: 'inset(0 100% 0 0)', opacity: 0.3 },
                    show: { clipPath: 'inset(0 0% 0 0)', opacity: 1, transition: { duration: 1.6, delay: 0.3, ease: [0.65, 0, 0.35, 1] } },
                  }}
                >
                  Mr.&nbsp;&amp;&nbsp;Mrs.
                </motion.p>
                <Reveal variant="up" delay={0.9} className="reception__mm-names">
                  {groom.name} <span>&amp;</span> {bride.name}
                </Reveal>
              </motion.div>

              <motion.div
                ref={glassRef}
                className="reception__glasses"
                role="button"
                tabIndex={0}
                aria-label="Clink the glasses"
                onClick={clink}
                onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), clink())}
              >
                <motion.span className="reception__cheers" initial={{ opacity: 0 }} animate={cheers} aria-hidden="true">Cheers!</motion.span>
                <Glasses id="reception-gl" controls={glass} flash={flash} />
              </motion.div>

              <motion.div className="reception__room" style={{ y: roomY }} aria-hidden="true">
                <Ballroom id="reception-br" />
              </motion.div>

              {/* velvet curtains + valance */}
              <div className="reception__curtains" aria-hidden="true">
                <motion.div className="reception__panel reception__panel--l" style={{ scaleX: panelScale }}>
                  <CurtainPanel id="reception-cl" />
                </motion.div>
                <motion.div className="reception__panel reception__panel--r" style={{ scaleX: panelScale }}>
                  <CurtainPanel id="reception-cr" />
                </motion.div>
                <motion.div className="reception__tie reception__tie--l" style={{ opacity: tasselO }}><Tassel id="reception-tl" /></motion.div>
                <motion.div className="reception__tie reception__tie--r" style={{ opacity: tasselO }}><Tassel id="reception-tr" /></motion.div>
                <svg className="reception__valance" viewBox="0 0 400 46" preserveAspectRatio="none">
                  <defs>
                    <linearGradient id="reception-val" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#0a1330" />
                      <stop offset="100%" stopColor="#24387a" />
                    </linearGradient>
                  </defs>
                  <path d={'M0 0h400v26' + Array.from({ length: 8 }, (_, i) => `q-25 18-50 0`).join('') + 'z'} fill="url(#reception-val)" />
                  <path d={'M400 26' + Array.from({ length: 8 }, () => 'q-25 18-50 0').join('')} stroke="#d4af37" strokeWidth="2.4" fill="none" />
                  <path d="M0 6h400" stroke="#d4af37" strokeWidth="1.4" strokeDasharray="2 4" />
                  {Array.from({ length: 8 }).map((_, i) => <circle key={i} cx={25 + i * 50} cy="38" r="3" fill="#f3dc9b" />)}
                </svg>
              </div>
            </div>
            <p className="reception__hint">Tap for a sparkle · clink the glasses</p>
          </div>

          <div className="reception__details">
            <Reveal stagger={0.14} className="reception__words">
              <Reveal.Item as="p" variant="blur" className="reception__lede">{ev.desc}</Reveal.Item>
              <Reveal.Item variant="up" className="reception__trio">
                {[
                  ['Blessings', 'आशीर्वाद', <path key="b" d="M12 3c2 3 2 6 0 9-2-3-2-6 0-9zM5 9c3 0 6 2 7 5-3 0-6-2-7-5zM19 9c-3 0-6 2-7 5 3 0 6-2 7-5zM6 20h12M8 17h8" />],
                  ['Grand dinner', 'भोज', <path key="d" d="M4 14h16a8 8 0 0 1-16 0zM12 6v3M9 4l1 3M15 4l-1 3M3 20h18" />],
                  ['First dance', 'प्रथम नृत्य', <path key="f" d="M9 18V6l10-2v12M9 18a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0zM19 16a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0zM9 10l10-2" />],
                ].map(([en, hi, icon]) => (
                  <div key={en} className="reception__pill">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{icon}</svg>
                    <b>{en}</b>
                    <i lang="hi">{hi}</i>
                  </div>
                ))}
              </Reveal.Item>
            </Reveal>
            <EventInfo ev={ev} className="reception__info" />
          </div>
        </div>
      </div>
    </section>
  )
}
