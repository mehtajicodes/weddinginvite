import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useScroll, useTransform } from 'framer-motion'
import { WEDDING } from '../data/wedding.js'
import Reveal from '../components/Reveal.jsx'
import SectionHead from '../components/SectionHead.jsx'
import { Divider } from '../components/Ornaments.jsx'
import { EASE } from '../lib/motion.js'
import { fx } from '../lib/fx.js'
import { FamilyTree } from './Family.art.jsx'
import './Family.css'

const SIDES = ['groom', 'bride']
const HEART = 'M12 20 C7 16 3.5 13 3.5 9 C3.5 6.5 5.5 4.5 8 4.5 C9.8 4.5 11.2 5.5 12 7 C12.8 5.5 14.2 4.5 16 4.5 C18.5 4.5 20.5 6.5 20.5 9 C20.5 13 17 16 12 20Z'
const WIDE = '(min-width: 768px)'

function useWide() {
  const [wide, setWide] = useState(() => typeof window !== 'undefined' && window.matchMedia(WIDE).matches)
  useEffect(() => {
    const m = window.matchMedia(WIDE)
    const on = () => setWide(m.matches)
    on()
    m.addEventListener('change', on)
    return () => m.removeEventListener('change', on)
  }, [])
  return wide
}

const Pin = () => (
  <svg viewBox="0 0 24 24" className="family__pin" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21zM12 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z" />
  </svg>
)

/* small arch-crest that crowns each card's maroon band */
const Crest = ({ side }) => (
  <svg viewBox="0 0 120 40" className="family__crest" aria-hidden="true">
    <path d="M10 34 H110" stroke="#d4a24c" strokeWidth=".8" />
    <path d="M60 4 C66 12 72 16 82 18 C72 20 66 24 60 32 C54 24 48 20 38 18 C48 16 54 12 60 4Z" fill="none" stroke="#f3dc9b" strokeWidth="1" />
    <circle cx="60" cy="18" r="3.2" fill={side === 'groom' ? '#f7b32b' : '#e75480'} />
    {[22, 30, 90, 98].map((x) => <circle key={x} cx={x} cy="18" r="1.4" fill="#d4a24c" />)}
  </svg>
)

function FamilyCard({ side }) {
  const f = WEDDING.families[side]
  const person = WEDDING[side]
  return (
    <article className={`family__card family__card--${side}`} aria-label={f.label}>
      <header className="family__band">
        <Crest side={side} />
        <p className="family__label">{f.label}</p>
        <h3 className="family__surname">{f.surname}</h3>
        <p className="family__home"><Pin />{f.home}</p>
      </header>
      <Reveal as="ul" stagger={0.09} amount={0.1} className="family__members">
        {f.members.map((m) => (
          <Reveal.Item as="li" key={m.role} variant={side === 'groom' ? 'left' : 'right'} className="family__member">
            <span className="family__role">{m.role}</span>
            <span className="family__names">{m.names}</span>
          </Reveal.Item>
        ))}
      </Reveal>
      <footer className="family__foot">
        <Divider />
        <p>with love, the family of <span className="script">{person.name}</span></p>
      </footer>
    </article>
  )
}

const flip = {
  enter: (dir) => ({ opacity: 0, rotateY: dir * 70, x: dir * 50, scale: 0.94 }),
  center: { opacity: 1, rotateY: 0, x: 0, scale: 1, transition: { duration: 0.6, ease: EASE } },
  exit: (dir) => ({ opacity: 0, rotateY: dir * -70, x: dir * -50, scale: 0.94, transition: { duration: 0.35, ease: 'easeIn' } }),
}

export default function Family() {
  const W = WEDDING
  const wide = useWide()
  const secRef = useRef(null)
  const [side, setSide] = useState('groom')
  const [dir, setDir] = useState(1)

  const { scrollYProgress } = useScroll({ target: secRef, offset: ['start end', 'end start'] })
  const bgY = useTransform(scrollYProgress, [0, 1], ['-10%', '10%'])
  const bgRot = useTransform(scrollYProgress, [0, 1], [-12, 12])

  const choose = (s) => {
    if (s === side) return
    setDir(s === 'bride' ? 1 : -1)
    setSide(s)
  }
  const onTabKey = (e) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return
    e.preventDefault()
    const next = side === 'groom' ? 'bride' : 'groom'
    choose(next)
    document.getElementById(`family-tab-${next}`)?.focus()
  }
  const bless = (e) => {
    const r = e.currentTarget.getBoundingClientRect()
    fx.burst(r.left + r.width / 2, r.top + r.height / 2, { kind: 'petal', colors: ['#e75480', '#c1121f', '#f7b32b', '#f28c28', '#ffd166'], count: 40, power: 6.5 })
  }

  return (
    <section id="family" className="sec family" ref={secRef}>
      <motion.div className="family__bg" style={{ y: bgY, rotate: bgRot }} aria-hidden="true" />
      <div className="family__falling" aria-hidden="true">
        {Array.from({ length: 6 }).map((_, i) => <i key={i} />)}
      </div>

      <div className="sec__inner">
        <SectionHead
          hindi="॥ परिवार ॥"
          kicker="With the blessings of our elders"
          title="Our Families"
          sub={`Two homes — ${W.groom.home} & ${W.bride.home} — now one heart`}
        />

        <div className="family__tree-wrap">
          <FamilyTree onHeart={bless} />
          <Reveal variant="blur" delay={0.2} className="family__caption">
            <span className="script">Two families, one heart</span>
            <span className="family__caption-hint">tap the heart</span>
          </Reveal>
        </div>

        {wide && (
          <div className="family__duo">
            <Reveal variant="left" className="family__col"><FamilyCard side="groom" /></Reveal>
            <Reveal variant="zoom" delay={0.3} className="family__link">
              <span className="family__link-line" aria-hidden="true" />
              <motion.button
                type="button"
                className="family__link-heart"
                onClick={bless}
                whileTap={{ scale: 0.85 }}
                aria-label="Shower blessings"
              >
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d={HEART} /></svg>
              </motion.button>
              <span className="family__link-line" aria-hidden="true" />
            </Reveal>
            <Reveal variant="right" className="family__col"><FamilyCard side="bride" /></Reveal>
          </div>
        )}

        {!wide && (
          <div className="family__mobile">
            <Reveal variant="zoom" className="family__toggle-wrap">
              <div className="family__toggle" role="tablist" aria-label="Choose a family">
                {SIDES.map((s) => (
                  <button
                    key={s}
                    type="button"
                    role="tab"
                    id={`family-tab-${s}`}
                    aria-selected={side === s}
                    tabIndex={side === s ? 0 : -1}
                    onKeyDown={onTabKey}
                    aria-controls="family-panel"
                    className={`family__tab ${side === s ? 'is-on' : ''}`}
                    onClick={() => choose(s)}
                  >
                    {side === s && <motion.span layoutId="family-pill" className="family__pill" transition={{ type: 'spring', stiffness: 420, damping: 34 }} />}
                    <span className="family__tab-label">{s === 'groom' ? "Groom's side" : "Bride's side"}</span>
                    <span className="family__tab-name">{W[s].name}</span>
                  </button>
                ))}
                <span className="family__knot" aria-hidden="true">
                  <svg viewBox="0 0 24 24"><path d={HEART} /></svg>
                </span>
              </div>
            </Reveal>

            <div className="family__flip" id="family-panel" role="tabpanel" aria-labelledby={`family-tab-${side}`}>
              <AnimatePresence mode="wait" custom={dir} initial={false}>
                <motion.div
                  key={side}
                  custom={dir}
                  variants={flip}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  style={{ transformPerspective: 1100 }}
                >
                  <FamilyCard side={side} />
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        )}
      </div>
    </section>
  )
}
