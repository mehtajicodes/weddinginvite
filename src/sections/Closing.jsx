import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useInView, useScroll, useSpring, useTransform } from 'framer-motion'
import { WEDDING } from '../data/wedding.js'
import Reveal from '../components/Reveal.jsx'
import { Diya, Divider, Mandala } from '../components/Ornaments.jsx'
import { fx } from '../lib/fx.js'
import { EASE } from '../lib/motion.js'
import { Skyline } from './Closing.art.jsx'
import './Closing.css'

/* deterministic star field */
const STARS = Array.from({ length: 46 }, (_, i) => {
  const r = (n) => ((Math.sin(i * 127.1 + n * 311.7) * 43758.5453) % 1 + 1) % 1
  return { x: r(1) * 100, y: r(2) * 62, s: 0.6 + r(3) * 1.6, d: r(4) * 4 }
})
const EMBERS = Array.from({ length: 10 }, (_, i) => i)

export default function Closing() {
  const { closing, groom, bride, hashtag } = WEDDING
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, amount: 0.3 })
  const [toast, setToast] = useState(false)
  const toastT = useRef(0)
  useEffect(() => () => clearTimeout(toastT.current), [])

  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end end'] })
  const p = useSpring(scrollYProgress, { stiffness: 70, damping: 20, mass: 0.4 })
  const ringRot = useTransform(p, [0, 1], [-90, 90])
  const skyY = useTransform(p, [0, 1], [40, 0])
  const glowO = useTransform(p, [0.2, 1], [0.2, 1])
  const moonY = useTransform(p, [0, 1], [60, -20])

  useEffect(() => {
    if (!inView) return
    const t = setTimeout(() => fx.rain({ count: 70, kind: 'petal', colors: ['#f7b32b', '#f28c28', '#e75480', '#ffd166', '#fff3d6'] }), 500)
    return () => clearTimeout(t)
  }, [inView])

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(hashtag)
    } catch {
      const ta = Object.assign(document.createElement('textarea'), { value: hashtag })
      ta.setAttribute('readonly', '')
      ta.style.position = 'fixed'
      ta.style.opacity = '0'
      document.body.appendChild(ta)
      ta.select()
      try { document.execCommand('copy') } catch { /* ignore */ }
      ta.remove()
    }
    setToast(true)
    clearTimeout(toastT.current)
    toastT.current = setTimeout(() => setToast(false), 1800)
  }

  const sparkle = (e) => {
    const r = e.currentTarget.getBoundingClientRect()
    fx.burst(r.left + r.width / 2, r.top + r.height / 2, { kind: 'spark', count: 46, power: 6, colors: ['#f3dc9b', '#ffd166', '#f7b32b', '#fff'] })
  }
  const diyaBurst = (e) => {
    const r = e.currentTarget.getBoundingClientRect()
    fx.burst(r.left + r.width / 2, r.top + r.height * 0.3, { kind: 'spark', count: 16, power: 3.5, colors: ['#ffd36b', '#ffb703', '#fff6c4'] })
  }

  const G = groom.name[0]
  const B = bride.name[0]

  return (
    <section id="closing" className="sec closing" ref={ref}>
      <div className="closing__stars" aria-hidden="true">
        {STARS.map((s, i) => (
          <i key={i} style={{ left: `${s.x}%`, top: `${s.y}%`, width: s.s * 2, height: s.s * 2, animationDelay: `${-s.d}s` }} />
        ))}
        <span className="closing__shoot" />
      </div>
      <motion.div className="closing__moon" style={{ y: moonY }} aria-hidden="true" />
      <motion.div className="closing__horizon" style={{ opacity: glowO }} aria-hidden="true" />
      <div className="closing__embers" aria-hidden="true">
        {EMBERS.map((i) => <i key={i} style={{ '--i': i }} />)}
      </div>

      <div className="sec__inner">
        <Reveal variant="blur" className="closing__shubh-wrap">
          <p className="closing__shubh gold-text" lang="hi">शुभ विवाह</p>
        </Reveal>

        <Reveal variant="zoom" delay={0.15} className="closing__mono-wrap">
          <button type="button" className="closing__mono" onClick={sparkle} aria-label={`${groom.name} and ${bride.name} — tap for sparkles`}>
            <motion.span className="closing__ring" style={{ rotate: ringRot }} aria-hidden="true">
              <Mandala size={300} spin={160} />
            </motion.span>
            <span className="closing__ring-glow" aria-hidden="true" />
            <span className="closing__mono-core" aria-hidden="true">
              <motion.span
                className="closing__mono-l"
                initial={{ x: -40, opacity: 0 }}
                whileInView={{ x: 0, opacity: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 1.1, ease: EASE, delay: 0.5 }}
              >
                {G}
              </motion.span>
              <motion.svg
                viewBox="0 0 24 24"
                className="closing__mono-heart"
                initial={{ scale: 0 }}
                whileInView={{ scale: 1 }}
                viewport={{ once: true }}
                transition={{ type: 'spring', stiffness: 260, damping: 12, delay: 1.2 }}
              >
                <path d="M12 21s-8-5.2-8-11a4.6 4.6 0 0 1 8-3 4.6 4.6 0 0 1 8 3c0 5.8-8 11-8 11z" fill="currentColor" />
              </motion.svg>
              <motion.span
                className="closing__mono-r"
                initial={{ x: 40, opacity: 0 }}
                whileInView={{ x: 0, opacity: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 1.1, ease: EASE, delay: 0.5 }}
              >
                {B}
              </motion.span>
            </span>
          </button>
        </Reveal>

        <Reveal stagger={0.14} className="closing__copy">
          <Reveal.Item as="h2" variant="blur" className="closing__headline">{closing.headline}</Reveal.Item>
          <Reveal.Item as="p" variant="up" className="closing__text">{closing.text}</Reveal.Item>
          <Reveal.Item variant="zoom"><Divider className="closing__divider" /></Reveal.Item>
          <Reveal.Item as="p" variant="up" className="closing__signoff">{closing.signoff}</Reveal.Item>
          <Reveal.Item as="p" variant="flip" className="closing__families">{closing.families}</Reveal.Item>
          <Reveal.Item as="p" variant="up" className="closing__awaiting">{closing.awaiting}</Reveal.Item>
          <Reveal.Item variant="zoom" className="closing__tag-wrap">
            <button type="button" className="closing__tag" onClick={copy} aria-label={`Copy hashtag ${hashtag}`}>
              <span className="closing__tag-text">{hashtag}</span>
              <span className="closing__tag-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" width="18" height="18">
                  <rect x="8" y="8" width="12" height="12" rx="2.5" fill="none" stroke="currentColor" strokeWidth="1.8" />
                  <path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" fill="none" stroke="currentColor" strokeWidth="1.8" />
                </svg>
              </span>
              <AnimatePresence>
                {toast && (
                  <motion.span
                    className="closing__toast"
                    role="status"
                    initial={{ opacity: 0, y: 10, scale: 0.8 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ type: 'spring', stiffness: 400, damping: 24 }}
                  >
                    Copied!
                  </motion.span>
                )}
              </AnimatePresence>
            </button>
            <span className="closing__tag-hint">Tap to copy · share your moments</span>
          </Reveal.Item>
        </Reveal>
      </div>

      <motion.div className="closing__ground" style={{ y: skyY }}>
        <div className="closing__scape">
        <Skyline />
        <Reveal stagger={0.12} className="closing__diyas" amount={0.4} aria-hidden="true">
          {Array.from({ length: 11 }).map((_, i) => (
            <Reveal.Item key={i} variant="zoom" className={`closing__diya ${i < 2 || i > 8 ? 'closing__diya--wide' : ''} ${i === 5 ? 'closing__diya--hero' : ''}`}>
              <button type="button" className="closing__diya-btn" onClick={diyaBurst} aria-label="Diya" tabIndex={-1}>
                <Diya size={i === 5 ? 58 : 46} />
              </button>
            </Reveal.Item>
          ))}
        </Reveal>
        </div>
        <footer className="closing__footer">
          <p>
            Made with <span className="closing__heart" role="img" aria-label="love">♥</span> for {groom.name} &amp; {bride.name}
          </p>
          <p className="closing__footer-sub">{WEDDING.date.pretty} · {WEDDING.city}</p>
        </footer>
      </motion.div>
    </section>
  )
}
