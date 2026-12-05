import { useCallback, useRef, useState } from 'react'
import { AnimatePresence, motion, useInView, useScroll, useSpring, useTransform } from 'framer-motion'
import { WEDDING } from '../data/wedding.js'
import SectionHead from '../components/SectionHead.jsx'
import Reveal from '../components/Reveal.jsx'
import { Corner } from '../components/Ornaments.jsx'
import { fx } from '../lib/fx.js'
import { EASE } from '../lib/motion.js'
import { GhatScene, PlaneIcon, TrainIcon, CarIcon } from './Venue.art.jsx'
import './Venue.css'

/* "Place — detail" → [place, detail]; also splits "A → B: detail". */
function splitTravel(s = '') {
  const m = s.split(/\s+[—–-]\s+|:\s+/)
  return m.length > 1 ? [m[0], m.slice(1).join(' · ')] : [s, '']
}

const TRAVEL = [
  { key: 'airport', label: 'By Air', Icon: PlaneIcon, variant: 'left' },
  { key: 'rail', label: 'By Rail', Icon: TrainIcon, variant: 'up' },
  { key: 'road', label: 'By Road', Icon: CarIcon, variant: 'right' },
]

const PinIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true" className="venue__pin">
    <path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z" fill="currentColor" />
    <circle cx="12" cy="9.5" r="2.6" fill="var(--ivory)" />
  </svg>
)

export default function Venue() {
  const { venue, travel, city } = WEDDING
  const sceneRef = useRef(null)
  const svgRef = useRef(null)
  const [lamps, setLamps] = useState([])
  const [copied, setCopied] = useState(false)
  const mapRef = useRef(null)
  const mapIn = useInView(mapRef, { once: true, amount: 0.3 })

  /* parallax: layers drift at different speeds as the scene passes */
  const { scrollYProgress } = useScroll({ target: sceneRef, offset: ['start end', 'end start'] })
  const p = useSpring(scrollYProgress, { stiffness: 80, damping: 22, mass: 0.4 })
  const layers = {
    sun: useTransform(p, [0, 1], [-70, 120]),
    birds: useTransform(p, [0, 1], [40, -60]),
    far: useTransform(p, [0, 1], [-30, 50]),
    ghats: useTransform(p, [0, 1], [-14, 24]),
    front: useTransform(p, [0, 1], [10, -24]),
    dusk: useTransform(p, [0.5, 1], [0, 0.45]),
  }
  const headY = useTransform(p, [0, 1], [40, -70])
  const headO = useTransform(p, [0.55, 0.85], [1, 0])

  /* tap the river → float a diya where you tapped */
  const onTap = useCallback((e) => {
    const svg = svgRef.current
    if (!svg) return
    const pt = svg.createSVGPoint()
    pt.x = e.clientX
    pt.y = e.clientY
    const m = svg.getScreenCTM()
    if (!m) return
    const { x, y } = pt.matrixTransform(m.inverse())
    const wy = Math.min(860, Math.max(650, y))
    const id = Date.now() + Math.random()
    setLamps((ls) => [...ls.slice(-9), { id, x, y: wy, s: 0.7 + (wy - 650) / 400, dx: 40 + Math.random() * 80 }])
    setTimeout(() => setLamps((ls) => ls.filter((l) => l.id !== id)), 9200)
    fx.burst(e.clientX, e.clientY, { kind: 'spark', count: 18, power: 3, colors: ['#ffe29a', '#ffb347', '#fff6c4'] })
  }, [])

  const copyAddress = async () => {
    const text = `${venue.name}, ${venue.address}`
    try {
      await navigator.clipboard.writeText(text)
    } catch {
      const ta = Object.assign(document.createElement('textarea'), { value: text })
      ta.setAttribute('readonly', '')
      ta.style.position = 'fixed'
      ta.style.opacity = '0'
      document.body.appendChild(ta)
      ta.select()
      try { document.execCommand('copy') } catch { /* ignore */ }
      ta.remove()
    }
    setCopied(true)
    setTimeout(() => setCopied(false), 1800)
  }

  return (
    <section id="venue" className="sec venue">
      {/* ── Sunset over the Saryu ─────────────────────────────────────────── */}
      <div className="venue__scene" ref={sceneRef}>
        <GhatScene layers={layers} userLamps={lamps} svgRef={svgRef} onTap={onTap} />
        <motion.div className="venue__scene-head" style={{ y: headY, opacity: headO }}>
          <SectionHead
            hindi="विवाह स्थल · अयोध्या धाम"
            kicker="The Venue"
            title={city}
            sub="On the sacred banks of the Saryu, where every evening ends in a thousand lamps"
          />
        </motion.div>
        <Reveal variant="up" delay={0.6} className="venue__hint">
          <span className="venue__hint-dot" aria-hidden="true" />
          Tap the river to float a diya
        </Reveal>
      </div>

      <div className="sec__inner">
        {/* ── Venue card + map ──────────────────────────────────────────── */}
        <div className="venue__main">
          <Reveal variant="up" className="venue__card">
            <Corner size={54} className="venue__corner venue__corner--tl" />
            <Corner size={54} className="venue__corner venue__corner--br" />
            <Reveal stagger={0.1}>
              <Reveal.Item variant="down" className="venue__card-kicker">
                <PinIcon /> Wedding Venue
              </Reveal.Item>
              <Reveal.Item as="h3" variant="blur" className="venue__name">{venue.name}</Reveal.Item>
              <Reveal.Item variant="zoom" className="venue__rule" aria-hidden="true"><i /><b /><i /></Reveal.Item>
              <Reveal.Item as="address" variant="up" className="venue__address">{venue.address}</Reveal.Item>
              <Reveal.Item variant="up" className="venue__actions">
                <a className="btn" href={venue.maps} target="_blank" rel="noreferrer">
                  <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
                    <path d="M9 4L3 6v14l6-2 6 2 6-2V4l-6 2-6-2zM9 4v14M15 6v14" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
                  </svg>
                  Open in Google Maps
                </a>
                <button type="button" className="btn btn--ghost venue__copy" onClick={copyAddress}>
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.span
                      key={copied ? 'y' : 'n'}
                      initial={{ y: 10, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      exit={{ y: -10, opacity: 0 }}
                      transition={{ duration: 0.25 }}
                    >
                      {copied ? 'Address copied ✓' : 'Copy address'}
                    </motion.span>
                  </AnimatePresence>
                </button>
              </Reveal.Item>
            </Reveal>
          </Reveal>

          <motion.div
            ref={mapRef}
            className="venue__map"
            initial={{ scale: 0.9, opacity: 0, rotate: -1.5 }}
            whileInView={{ scale: 1, opacity: 1, rotate: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 1, ease: EASE }}
          >
            <div className={`venue__map-inner ${mapIn ? 'is-in' : ''}`}>
              <div className="venue__map-poster" aria-hidden="true">
                <PinIcon />
                <span>{city}</span>
              </div>
              <iframe
                className="venue__iframe"
                src={venue.embed}
                title={`Map — ${venue.name}, ${city}`}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
              />
            </div>
            <span className="venue__map-tag">
              <PinIcon /> {venue.name}
            </span>
          </motion.div>
        </div>

        {/* ── Getting there ─────────────────────────────────────────────── */}
        <Reveal stagger={0.12} className="venue__subhead">
          <Reveal.Item variant="up" className="venue__subkicker">Getting there</Reveal.Item>
          <Reveal.Item as="h3" variant="blur" className="venue__subtitle">Reaching {city}</Reveal.Item>
        </Reveal>

        <Reveal stagger={0.14} className="venue__travel">
          {TRAVEL.map(({ key, label, Icon, variant }) => {
            const [place, detail] = splitTravel(travel[key])
            return (
              <Reveal.Item key={key} variant={variant} className="venue__tcard">
                <div className="venue__tmedal"><Icon /></div>
                <div className="venue__tbody">
                  <div className="venue__tlabel">{label}</div>
                  <p className="venue__tplace">{place}</p>
                  {detail && <span className="venue__tdetail">{detail}</span>}
                </div>
              </Reveal.Item>
            )
          })}
        </Reveal>

        <div className="venue__lower">
          <Reveal variant="left" className="venue__stay">
            <div className="venue__stay-head">
              <svg viewBox="0 0 32 32" aria-hidden="true">
                <path d="M3 25V9M3 18h26v7M29 18v-3a4 4 0 0 0-4-4H15v7" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                <circle cx="9" cy="14" r="2.8" fill="none" stroke="currentColor" strokeWidth="1.8" />
              </svg>
              Where you’ll stay
            </div>
            <Reveal as="ul" stagger={0.12} className="venue__stay-list">
              {travel.stay.map((s, i) => (
                <Reveal.Item as="li" key={s.name} variant="right" className="venue__stay-item">
                  <span className="venue__stay-num" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
                  <div>
                    <div className="venue__stay-name">
                      {s.name}
                      {s.name === venue.name && <em className="venue__badge">Venue</em>}
                    </div>
                    <div className="venue__stay-note">{s.note}</div>
                  </div>
                </Reveal.Item>
              ))}
            </Reveal>
          </Reveal>

          <Reveal variant="right" delay={0.1} className="venue__note">
            <div className="venue__note-art" aria-hidden="true">
              <svg viewBox="0 0 120 60">
                <path d="M4 50h112" stroke="currentColor" strokeWidth="1.4" strokeDasharray="5 6" className="venue__road" />
                <g className="venue__note-car">
                  <path d="M30 44v-6l6-2 6-9c1-2 3-3 5-3h18c2 0 4 1 5 3l6 9 6 2v6z" fill="currentColor" opacity=".9" />
                  <circle cx="42" cy="45" r="5" fill="var(--maroon-deep)" stroke="var(--gold-light)" strokeWidth="2" />
                  <circle cx="72" cy="45" r="5" fill="var(--maroon-deep)" stroke="var(--gold-light)" strokeWidth="2" />
                  <path d="M50 28h9v8H46zM62 28h4l5 8h-9z" fill="var(--maroon-deep)" opacity=".6" />
                </g>
              </svg>
            </div>
            <p className="venue__note-text">{travel.note}</p>
            <a className="btn venue__note-btn" href="#rsvp">Share travel details</a>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
