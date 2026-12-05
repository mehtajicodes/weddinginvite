import { useRef, useState } from 'react'
import { motion, useInView, useScroll, useTransform } from 'framer-motion'
import { WEDDING } from '../data/wedding.js'
import Reveal from '../components/Reveal.jsx'
import { Divider, Diya, Mandala } from '../components/Ornaments.jsx'
import { fx } from '../lib/fx.js'
import { Ganesha, Kalash, CardCorner, WedsSeal, InvitationToran } from './Invitation.art.jsx'
import './Invitation.css'

const PETALS = ['#f7b32b', '#f28c28', '#e75480', '#ffd166', '#c1121f']

/* Splits "Shri A & Smt. B" so each parent can sit on its own line on small screens. */
function Parents({ text }) {
  const [a, b] = text.split(' & ')
  return (
    <span className="invitation__parents-names">
      <span>{a}</span>
      {b && <> <span className="invitation__amp">&amp;</span> <span>{b}</span></>}
    </span>
  )
}

function Person({ title, p, side }) {
  return (
    <Reveal stagger={0.14} className={`invitation__person invitation__person--${side}`}>
      <Reveal.Item variant="up" className="invitation__honor">{title}</Reveal.Item>
      <Reveal.Item as="h3" variant={side === 'groom' ? 'left' : 'right'} className="invitation__name">
        {p.full}
      </Reveal.Item>
      <Reveal.Item as="p" variant="blur" className="invitation__parents">
        <span className="invitation__rel">{p.relation}</span>
        <Parents text={p.parents} />
      </Reveal.Item>
    </Reveal>
  )
}

export default function Invitation() {
  const W = WEDDING
  const secRef = useRef(null)
  const deityRef = useRef(null)
  const deityIn = useInView(deityRef, { once: true, amount: 0.35 })
  const [pulse, setPulse] = useState(0)

  /* scroll-linked: mandala drifts + turns, kalash float at different depths */
  const { scrollYProgress } = useScroll({ target: secRef, offset: ['start end', 'end start'] })
  const mRotate = useTransform(scrollYProgress, [0, 1], [-50, 50])
  const mY = useTransform(scrollYProgress, [0, 1], ['-12%', '12%'])
  const mScale = useTransform(scrollYProgress, [0, 0.5, 1], [0.85, 1, 1.1])
  const kY = useTransform(scrollYProgress, [0.1, 0.6], [26, -10])
  const cardY = useTransform(scrollYProgress, [0, 0.4], [40, 0])

  const lines = W.invocation.shloka.split('\n')

  const offer = (e) => {
    const r = e.currentTarget.getBoundingClientRect()
    const x = e.clientX || r.left + r.width / 2
    const y = e.clientY || r.top + r.height / 2
    fx.burst(x, y, { kind: 'petal', colors: PETALS, count: 34, power: 6 })
    setPulse((n) => n + 1)
  }
  const seal = (e) => {
    const r = e.currentTarget.getBoundingClientRect()
    fx.burst(r.left + r.width / 2, r.top + r.height / 2, { kind: 'spark', colors: ['#f3dc9b', '#f7b32b', '#ffffff'], count: 40, power: 5 })
  }

  return (
    <section id="invitation" className="sec invitation" ref={secRef}>
      <div className="invitation__paper" aria-hidden="true" />
      <motion.div className="invitation__mandala" style={{ rotate: mRotate, y: mY, scale: mScale }} aria-hidden="true">
        <Mandala size={600} spin={180} />
      </motion.div>
      <div className="invitation__motes" aria-hidden="true">
        {Array.from({ length: 7 }).map((_, i) => <i key={i} />)}
      </div>

      <div className="sec__inner">
        <motion.article className="invitation__card" style={{ y: cardY }}>
          <CardCorner className="invitation__corner--tl" />
          <CardCorner className="invitation__corner--tr" />
          <CardCorner className="invitation__corner--bl" />
          <CardCorner className="invitation__corner--br" />

          <Reveal variant="down" className="invitation__toran">
            <InvitationToran />
          </Reveal>

          {/* ── Shri Ganesh with kalash on either side ── */}
          <div className="invitation__deity" ref={deityRef}>
            <motion.div className="invitation__side invitation__side--l" style={{ y: kY }}>
              <Reveal variant="left" delay={0.3}><Kalash idx={0} /></Reveal>
              <Reveal variant="zoom" delay={0.6}><Diya size={34} className="invitation__diya" /></Reveal>
            </motion.div>

            <button type="button" className="invitation__ganesha" onClick={offer} aria-label="Offer flowers to Shri Ganesh">
              <Ganesha active={deityIn} pulse={pulse} />
            </button>

            <motion.div className="invitation__side invitation__side--r" style={{ y: kY }}>
              <Reveal variant="right" delay={0.3}><Kalash idx={1} /></Reveal>
              <Reveal variant="zoom" delay={0.6}><Diya size={34} className="invitation__diya" /></Reveal>
            </motion.div>
          </div>
          <motion.p
            className="invitation__hint"
            initial={{ opacity: 0 }}
            animate={deityIn ? { opacity: 1 } : undefined}
            transition={{ delay: 2.8, duration: 1 }}
          >
            tap to offer flowers
          </motion.p>

          {/* ── Invocation ── */}
          <Reveal variant="zoom" className="invitation__invoke" lang="hi">
            {W.invocation.ganesh}
          </Reveal>
          <div className="invitation__shloka" lang="hi">
            {lines.map((l, i) => (
              <Reveal key={i} variant="blur" delay={0.25 + i * 0.45} className="invitation__shloka-line">
                {l}
              </Reveal>
            ))}
          </div>
          <Reveal as="p" variant="up" delay={0.6} className="invitation__meaning">
            “{W.invocation.meaning}”
          </Reveal>

          <Reveal variant="zoom" className="invitation__div"><Divider /></Reveal>

          {/* ── Invitation line ── */}
          <Reveal as="p" variant="flip" className="invitation__line">
            {W.inviteLine}
          </Reveal>

          {/* ── The couple ── */}
          <div className="invitation__couple">
            <Person title="Chi." p={W.groom} side="groom" />

            <Reveal variant="swing" delay={0.2} className="invitation__seal-wrap">
              <motion.button
                type="button"
                className="invitation__seal"
                onClick={seal}
                whileTap={{ scale: 0.9, rotate: -8 }}
                whileHover={{ scale: 1.05 }}
                aria-label={`${W.groom.name} weds ${W.bride.name}`}
              >
                <WedsSeal />
                <span className="invitation__seal-amp" aria-hidden="true">&amp;</span>
              </motion.button>
              <span className="invitation__weds">weds</span>
            </Reveal>

            <Person title="Sau." p={W.bride} side="bride" />
          </div>

          <Reveal variant="up" delay={0.2} className="invitation__foot">
            <Divider />
            <p className="invitation__chant" lang="hi">{W.invocation.ram}</p>
          </Reveal>
        </motion.article>
      </div>
    </section>
  )
}
