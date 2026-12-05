import { useLayoutEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useInView, useMotionValueEvent, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion'
import { WEDDING } from '../data/wedding.js'
import { eventById } from '../lib/calendar.js'
import SectionHead from '../components/SectionHead.jsx'
import EventInfo from '../components/EventInfo.jsx'
import Reveal from '../components/Reveal.jsx'
import { Mandala, Corner } from '../components/Ornaments.jsx'
import { MandapScene, Fire, Kund, Gathbandhan, CoupleSteps } from './Phere.art.jsx'
import './Phere.css'

const DEV = ['१', '२', '३', '४', '५', '६', '७']
const VOW_HI = ['अन्न', 'बल', 'धन', 'परिवार', 'संतान', 'आरोग्य', 'सखा']
const R = 112 // orbit radius in the 300×300 orbit viewBox

/* ── Scroll-driven seven rounds around Agni ───────────────────────────────── */
function VowOrbit({ vows }) {
  const wrap = useRef(null)
  const live = useInView(wrap, { margin: '80px 0px' })
  const { scrollYProgress } = useScroll({ target: wrap, offset: ['start start', 'end end'] })
  const smooth = useSpring(scrollYProgress, { stiffness: 140, damping: 30, mass: 0.4 })
  // a little dwell at both ends so round 1 starts after pinning and round 7 completes before release
  const rounds = useTransform(smooth, [0.03, 0.95], [0, 7], { clamp: true })
  const angle = useTransform(rounds, (r) => r * 2 * Math.PI)
  const x = useTransform(angle, (a) => 150 + R * Math.sin(a))
  const y = useTransform(angle, (a) => 150 - R * Math.cos(a))
  const rot = useTransform(angle, (a) => (a * 180) / Math.PI + 90)
  const arc = useTransform(rounds, (r) => (r >= 7 ? 1 : r % 1))
  const glow = useTransform(rounds, (r) => 0.55 + (r / 7) * 0.45)
  const [idx, setIdx] = useState(0)
  const [done, setDone] = useState(0)
  /* Pinning: body has overflow-x:hidden (a scroll container), which defeats position:sticky,
     so the inner stage is pinned by toggling position:fixed — before / pinned / after. */
  const [mode, setMode] = useState('before')
  const [box, setBox] = useState({ l: 0, w: 0 })

  const modeFor = (p) => (p <= 0 ? 'before' : p >= 1 ? 'after' : 'pinned')
  useMotionValueEvent(scrollYProgress, 'change', (p) => {
    const m = modeFor(p)
    if (m !== mode) setMode(m)
  })
  useLayoutEffect(() => {
    const measure = () => {
      const el = wrap.current
      if (!el) return
      const r = el.getBoundingClientRect()
      setBox({ l: r.left, w: r.width })
      setMode(modeFor(-r.top / Math.max(1, r.height - window.innerHeight)))
    }
    measure()
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [])

  useMotionValueEvent(rounds, 'change', (r) => {
    const i = Math.min(6, Math.floor(r))
    if (i !== idx) setIdx(i)
    const d = Math.min(7, Math.floor(r + 0.001))
    if (d !== done) setDone(d)
  })

  const jump = (i) => {
    const el = wrap.current
    if (!el) return
    const top = el.getBoundingClientRect().top + window.scrollY
    const span = el.offsetHeight - window.innerHeight
    const p = 0.03 + ((i + 0.5) / 7) * 0.92
    window.scrollTo({ top: top + span * p, behavior: 'smooth' })
  }

  const vow = vows[idx]

  return (
    <div className="phere__vows" ref={wrap}>
      <div className={`phere__pin is-${mode}`} style={{ '--pin-l': `${box.l}px`, '--pin-w': `${box.w}px` }}>
        <div className="phere__pin-head">
          <span className="phere__pin-hi" lang="hi">सात फेरे · सात वचन</span>
          <span className="phere__pin-en">Seven rounds · Seven vows</span>
        </div>

        <div className="phere__pin-body">
          <div className="phere__orbit">
            <svg viewBox="0 0 300 300" className="phere__orbit-svg" aria-hidden="true">
              <defs>
                <radialGradient id="phere-orbit-bg" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#ff8a1f" stopOpacity=".28" />
                  <stop offset="55%" stopColor="#8b0000" stopOpacity=".18" />
                  <stop offset="100%" stopColor="#3d0008" stopOpacity="0" />
                </radialGradient>
                <linearGradient id="phere-orbit-trail" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#f7b32b" />
                <stop offset="100%" stopColor="#ff6b8a" />
              </linearGradient>
              </defs>
              <motion.circle cx="150" cy="150" r="148" fill="url(#phere-orbit-bg)" style={{ opacity: glow }} />
              {/* rangoli rings */}
              <circle cx="150" cy="150" r="138" fill="none" stroke="#d4a24c" strokeOpacity=".35" strokeWidth=".8" />
              <circle cx="150" cy="150" r="86" fill="none" stroke="#d4a24c" strokeOpacity=".22" strokeWidth=".8" strokeDasharray="1 5" strokeLinecap="round" />
              {Array.from({ length: 28 }).map((_, i) => (
                <path key={i} d="M150 18c3 4 3 8 0 11-3-3-3-7 0-11z" fill="#d4a24c" opacity=".35" transform={`rotate(${i * (360 / 28)} 150 150)`} />
              ))}
              {/* orbit track */}
              <circle cx="150" cy="150" r={R} fill="none" stroke="#f3dc9b" strokeOpacity=".22" strokeWidth="2" strokeDasharray="2 6" strokeLinecap="round" />
              {/* current round being walked */}
              <motion.circle
                cx="150" cy="150" r={R} fill="none" stroke="url(#phere-orbit-trail)" strokeWidth="3" strokeLinecap="round"
                transform="rotate(-90 150 150)" style={{ pathLength: arc }}
              />
              {/* seven markers that light up as each round completes */}
              {DEV.map((d, i) => {
                const a = (i / 7) * Math.PI * 2
                const mx = 150 + 141 * Math.sin(a)
                const my = 150 - 141 * Math.cos(a)
                const lit = i < done
                return (
                  <g key={d}>
                    <circle cx={mx} cy={my} r="9" fill={lit ? '#d4a24c' : '#3d0008'} stroke="#d4a24c" strokeWidth="1" className="phere__mark" />
                    <text x={mx} y={my + 3.6} textAnchor="middle" fontSize="10" fill={lit ? '#3d0008' : '#f3dc9b'} fontFamily="var(--f-hindi)">{d}</text>
                  </g>
                )
              })}
              {/* agni kund at the centre */}
              <g transform="translate(150 186) scale(.62)"><Kund id="phere-ok" w={84} /></g>
              <g transform="translate(150 181)"><Fire id="phere-of" scale={0.62} live={live} /></g>
              {/* the couple, walking clockwise */}
              <motion.g style={{ x, y, rotate: rot }}>
                <g transform="scale(1.15)"><CoupleSteps /></g>
              </motion.g>
            </svg>
          </div>

          <div className="phere__card-wrap" aria-live="polite">
            <AnimatePresence initial={false}>
              <motion.article
                key={vow.n}
                className="phere__card"
                initial={{ opacity: 0, y: 22, filter: 'blur(4px)' }}
                animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                exit={{ opacity: 0, y: -18, filter: 'blur(4px)' }}
                transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              >
                <div className="phere__card-num" lang="hi">{DEV[idx]}</div>
                <div className="phere__card-meta">
                  <span className="phere__card-k">Phera {vow.n} of 7</span>
                  <span className="phere__card-hi" lang="hi">{VOW_HI[idx]}</span>
                </div>
                <h3 className="phere__card-title">{vow.title}</h3>
                <p className="phere__card-text">{vow.text}</p>
              </motion.article>
            </AnimatePresence>
          </div>
        </div>

        <nav className="phere__dots" aria-label="Jump to a vow">
          {vows.map((v, i) => (
            <button
              key={v.n}
              type="button"
              className={`phere__dot${i === idx ? ' is-on' : ''}${i < done ? ' is-done' : ''}`}
              onClick={() => jump(i)}
              aria-label={`Vow ${v.n}: ${v.title}`}
              aria-current={i === idx ? 'step' : undefined}
            >
              <i />
            </button>
          ))}
        </nav>
        <p className="phere__scroll-hint" aria-hidden="true">{done >= 7 ? 'The seven vows are complete' : 'Keep scrolling — walk the seven rounds'}</p>
      </div>
    </div>
  )
}

function VowList({ vows }) {
  return (
    <div className="phere__vowlist">
      <div className="phere__pin-head">
        <span className="phere__pin-hi" lang="hi">सात फेरे · सात वचन</span>
        <span className="phere__pin-en">Seven rounds · Seven vows</span>
      </div>
      <ol>
        {vows.map((v, i) => (
          <li key={v.n} className="phere__card phere__card--static">
            <div className="phere__card-num" lang="hi">{DEV[i]}</div>
            <div className="phere__card-meta">
              <span className="phere__card-k">Phera {v.n} of 7</span>
              <span className="phere__card-hi" lang="hi">{VOW_HI[i]}</span>
            </div>
            <h3 className="phere__card-title">{v.title}</h3>
            <p className="phere__card-text">{v.text}</p>
          </li>
        ))}
      </ol>
    </div>
  )
}

export default function Phere() {
  const ev = eventById('phere')
  const reduce = useReducedMotion()
  const secRef = useRef(null)
  const onScreen = useInView(secRef, { margin: '160px 0px' })

  const sceneRef = useRef(null)
  const { scrollYProgress: sp } = useScroll({ target: sceneRef, offset: ['start end', 'end start'] })
  const back = useTransform(sp, [0, 1], [26, -26])
  const mid = useTransform(sp, [0, 1], [10, -10])
  const front = useTransform(sp, [0, 1], [-14, 14])
  const mandalaRot = useTransform(sp, [0, 1], [-40, 60])

  const knotRef = useRef(null)
  const { scrollYProgress: kp } = useScroll({ target: knotRef, offset: ['start 95%', 'start 45%'] })
  const draw = useTransform(kp, [0, 0.6], [0, 1])
  const knot = useTransform(kp, [0.5, 0.75], [0, 1])
  const knotScale = useTransform(kp, [0.5, 0.8], [0.5, 1])

  return (
    <section id="phere" ref={secRef} className={`sec phere${onScreen ? '' : ' is-idle'}`} aria-label={ev.name}>
      <div className="phere__bg" aria-hidden="true">
        <motion.div className="phere__mandala" style={{ rotate: mandalaRot }}>
          {onScreen && <Mandala size={720} spin={240} />}
        </motion.div>
        <Corner className="phere__corner phere__corner--tl" size={84} />
        <Corner className="phere__corner phere__corner--tr" size={84} />
      </div>

      <div className="sec__inner">
        <SectionHead hindi={ev.hindi} kicker="Saat Phere · The Sacred Seven" title={ev.name} sub={ev.tagline} />

        <div className="phere__intro">
          <Reveal variant="zoom" className="phere__mandap" amount={0.2}>
            <div ref={sceneRef} className="phere__scene">
              <MandapScene id="phere-m" back={back} mid={mid} front={front} />
            </div>
            <p className="phere__tap-hint">Tap the fire · ring the bells</p>
          </Reveal>

          <Reveal stagger={0.14} className="phere__words">
            <Reveal.Item as="p" variant="blur" className="phere__lede">{ev.desc}</Reveal.Item>
            <Reveal.Item variant="up" className="phere__agni">
              <span className="phere__agni-hi" lang="hi">अग्नि साक्षी</span>
              <p>
                Before Agni Dev, the eternal witness, {WEDDING.groom.name} and {WEDDING.bride.name} will walk seven times around
                the sacred fire — each round a promise, each promise for seven lifetimes.
              </p>
            </Reveal.Item>
            <Reveal.Item variant="left" className="phere__muhurat">
              <span>Shubh Muhurat</span>
              <strong>{ev.time.replace(/^Shubh Muhurat\s*/i, '')}</strong>
              <em lang="hi">{WEDDING.date.hindi}</em>
            </Reveal.Item>
          </Reveal>
        </div>

        {reduce ? <VowList vows={ev.vows} /> : <VowOrbit vows={ev.vows} />}

        <div className="phere__outro">
          <div className="phere__knot" ref={knotRef}>
            <Reveal variant="down" className="phere__knot-k">Gathbandhan</Reveal>
            <Gathbandhan id="phere-k" draw={draw} knot={knot} knotScale={knotScale} />
            <Reveal stagger={0.12}>
              <Reveal.Item as="p" variant="up" className="phere__knot-hi" lang="hi">
                {WEDDING.groom.hindi} <span>♥</span> {WEDDING.bride.hindi}
              </Reveal.Item>
              <Reveal.Item as="p" variant="up" className="phere__knot-text">
                The bride’s chunri is tied to the groom’s patka — a knot of rice, coins and turmeric that binds two
                souls, two families and seven lifetimes into one.
              </Reveal.Item>
            </Reveal>
          </div>
          <EventInfo ev={ev} className="phere__info" />
        </div>
      </div>
    </section>
  )
}
