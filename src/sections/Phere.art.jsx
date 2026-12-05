/* Phere — inline SVG art: sacred fire, mandap scene, gathbandhan knot, walking couple token. */
import { motion, useAnimationControls, useInView } from 'framer-motion'
import { createContext, useCallback, useContext, useRef } from 'react'
import { fx } from '../lib/fx.js'

/* Ambient loops only run while their illustration is on screen (saves the main thread on phones).
   Loops are keyed on `live`, so going off-screen remounts them as static shapes. */
const Live = createContext(true)
const L = (live) => (live ? 'a' : 's')

const r1 = (n) => Math.round(n * 10) / 10

/* A flame centred at x=0, base y=0, height h. Same command structure for every call → morphable. */
const flame = (w, h, tx = 0, k = 0) =>
  `M${r1(-w)} 0C${r1(-w)} ${r1(-h * 0.36)} ${r1(-w * 0.5 + k)} ${r1(-h * 0.6)} ${r1(tx)} ${r1(-h)}` +
  `C${r1(w * 0.5 + k)} ${r1(-h * 0.6)} ${r1(w)} ${r1(-h * 0.36)} ${r1(w)} 0` +
  `C${r1(w * 0.6)} ${r1(w * 0.75)} ${r1(-w * 0.6)} ${r1(w * 0.75)} ${r1(-w)} 0Z`

/* layered flames: [width, height, morph-duration, gradient] */
const LAYERS = [
  { w: 34, h: 96, d: 1.9, g: 'outer', o: 0.9 },
  { w: 26, h: 80, d: 1.35, g: 'mid', o: 0.95 },
  { w: 17, h: 60, d: 1.05, g: 'inner', o: 1 },
  { w: 8, h: 34, d: 0.8, g: 'core', o: 1 },
]
const TONGUES = [
  { x: -24, w: 10, h: 46, d: 1.2, delay: 0.2 },
  { x: 22, w: 11, h: 54, d: 1.45, delay: 0.5 },
  { x: -8, w: 7, h: 70, d: 1.1, delay: 0.8 },
  { x: 10, w: 6, h: 64, d: 0.95, delay: 0.1 },
]
const EMBERS = Array.from({ length: 9 }, (_, i) => ({
  x: ((i * 37) % 50) - 25,
  drift: ((i * 53) % 40) - 20,
  rise: 120 + ((i * 29) % 60),
  d: 2.2 + ((i * 7) % 10) / 6,
  delay: (i * 0.41) % 2.6,
  r: 1.2 + (i % 3) * 0.6,
}))

/* Sacred fire with glow, layered morphing flames, side tongues and rising embers.
   Place it with a transform; base of the flames sits on (0,0). `id` prefixes gradient ids. */
export function Fire({ id, scale = 1, embers = true, flare, live: liveProp }) {
  const ctx = useContext(Live)
  const live = liveProp ?? ctx
  const g = (n) => `${id}-${n}`
  return (
    <g transform={`scale(${scale})`}>
      <defs>
        <radialGradient id={g('glow')} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ffd36b" stopOpacity=".75" />
          <stop offset="45%" stopColor="#ff8a1f" stopOpacity=".28" />
          <stop offset="100%" stopColor="#ff5a00" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={g('outer')} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0%" stopColor="#b3170d" />
          <stop offset="55%" stopColor="#e8420c" />
          <stop offset="100%" stopColor="#ff7b1a" stopOpacity=".15" />
        </linearGradient>
        <linearGradient id={g('mid')} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0%" stopColor="#ff5a0a" />
          <stop offset="60%" stopColor="#ff9a1f" />
          <stop offset="100%" stopColor="#ffc24a" stopOpacity=".3" />
        </linearGradient>
        <linearGradient id={g('inner')} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0%" stopColor="#ffb52e" />
          <stop offset="70%" stopColor="#ffe07a" />
          <stop offset="100%" stopColor="#fff3c0" stopOpacity=".5" />
        </linearGradient>
        <linearGradient id={g('core')} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0%" stopColor="#fff7d6" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity=".7" />
        </linearGradient>
      </defs>

      <motion.ellipse
        key={'glow' + L(live)}
        cx="0" cy="-40" rx="120" ry="110" fill={`url(#${g('glow')})`}
        animate={live && { opacity: [0.65, 1, 0.75, 0.95, 0.65], scale: [1, 1.06, 0.98, 1.04, 1] }}
        transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
      />

      <motion.g animate={flare} style={{ originX: 0.5, originY: 1 }}>
        {TONGUES.map((t, i) => (
          <motion.path
            key={'t' + i + L(live)}
            transform={`translate(${t.x} 2)`}
            fill={`url(#${g('mid')})`}
            opacity=".85"
            initial={{ d: flame(t.w, t.h * 0.7, 0, 0) }}
            animate={live && { d: [flame(t.w, t.h * 0.7, 0, 0), flame(t.w * 0.8, t.h, t.x > 0 ? 5 : -5, 3), flame(t.w, t.h * 0.55, t.x > 0 ? -3 : 3, -2), flame(t.w, t.h * 0.7, 0, 0)] }}
            transition={{ duration: t.d, repeat: Infinity, ease: 'easeInOut', delay: t.delay }}
          />
        ))}
        {LAYERS.map((l, i) => (
          <motion.path
            key={'l' + i + L(live)}
            fill={`url(#${g(l.g)})`}
            opacity={l.o}
            initial={{ d: flame(l.w, l.h) }}
            animate={live && {
              d: [
                flame(l.w, l.h, 0, 0),
                flame(l.w * 0.94, l.h * 1.1, -l.w * 0.22, -3),
                flame(l.w * 1.04, l.h * 0.9, l.w * 0.15, 2),
                flame(l.w * 0.97, l.h * 1.05, l.w * 0.28, 4),
                flame(l.w, l.h, 0, 0),
              ],
            }}
            transition={{ duration: l.d, repeat: Infinity, ease: 'easeInOut', delay: i * 0.13 }}
          />
        ))}
      </motion.g>

      {embers && live && EMBERS.map((e, i) => (
        <motion.circle
          key={'e' + i}
          cx={e.x} cy={-20} r={e.r}
          fill={i % 3 ? '#ffb43a' : '#fff1b0'}
          initial={{ y: 0, x: 0, opacity: 0 }}
          animate={{ y: [0, -e.rise], x: [0, e.drift * 0.4, e.drift], opacity: [0, 1, 0.8, 0] }}
          transition={{ duration: e.d, repeat: Infinity, ease: 'easeOut', delay: e.delay }}
        />
      ))}
    </g>
  )
}

/* Havan kund (copper/brick stepped vessel) — top rim at y=0, centred on x=0. */
export function Kund({ id, w = 80 }) {
  const h = w / 2
  return (
    <g>
      <defs>
        <linearGradient id={`${id}-copper`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#6e2a0c" />
          <stop offset="45%" stopColor="#c8692a" />
          <stop offset="60%" stopColor="#e89148" />
          <stop offset="100%" stopColor="#6e2a0c" />
        </linearGradient>
      </defs>
      <path d={`M${-h} 0h${w}l-6 12h${-(w - 12)}z`} fill={`url(#${id}-copper)`} />
      <path d={`M${-h - 8} 12h${w + 16}l-4 10h${-(w + 8)}z`} fill={`url(#${id}-copper)`} />
      <path d={`M${-h - 16} 22h${w + 32}l-3 10h${-(w + 26)}z`} fill={`url(#${id}-copper)`} />
      <path d={`M${-h} 0h${w}`} stroke="#ffd27a" strokeWidth="1.6" />
      <path d={`M${-h - 8} 12h${w + 16}M${-h - 16} 22h${w + 32}`} stroke="#f3dc9b" strokeOpacity=".6" strokeWidth="1" />
      {/* swastik-free simple dots ornament on front */}
      {[-1, 0, 1].map((k) => <circle key={k} cx={k * (w / 4)} cy="6" r="1.6" fill="#ffe3a0" />)}
      {/* logs */}
      <path d={`M${-h * 0.7} 0l${h * 1.1} -10M${h * 0.7} 0l${-h * 1.1} -10`} stroke="#3a1a0a" strokeWidth="5" strokeLinecap="round" />
    </g>
  )
}

/* ── Mandap ────────────────────────────────────────────────────────────────── */
const rise = (delay) => ({ hidden: { opacity: 0, y: 40 }, show: { opacity: 1, y: 0, transition: { duration: 1, delay, ease: [0.22, 1, 0.36, 1] } } })
const drop = (delay) => ({ hidden: { opacity: 0, y: -50 }, show: { opacity: 1, y: 0, transition: { duration: 1.1, delay, ease: [0.22, 1, 0.36, 1] } } })
const unfurl = (delay) => ({ hidden: { opacity: 0, scaleY: 0 }, show: { opacity: 1, scaleY: 1, transition: { duration: 1.2, delay, ease: [0.22, 1, 0.36, 1] } } })
const ignite = (delay) => ({ hidden: { opacity: 0, scale: 0.2 }, show: { opacity: 1, scale: 1, transition: { duration: 1.4, delay, ease: [0.34, 1.56, 0.64, 1] } } })

function Pillar({ x, top, bottom, w, front, id }) {
  const fill = front ? `url(#${id}-gold)` : `url(#${id}-goldBack)`
  const shaftTop = top + 18
  const shaftBot = bottom - 22
  return (
    <g>
      {/* capital bracket */}
      <path d={`M${x - w * 0.95} ${top}h${w * 1.9}l-${w * 0.35} 9h-${w * 1.2}z`} fill={fill} />
      <path d={`M${x - w * 0.6} ${top + 9}h${w * 1.2}c0 6-4 9-${w * 0.6} 9s-${w * 0.6}-3-${w * 0.6}-9z`} fill={fill} />
      {/* shaft */}
      <rect x={x - w / 2} y={shaftTop} width={w} height={shaftBot - shaftTop} fill={fill} />
      <rect x={x - w / 2 + w * 0.18} y={shaftTop} width={w * 0.12} height={shaftBot - shaftTop} fill="#fff3c8" opacity={front ? 0.35 : 0.15} />
      <rect x={x + w / 2 - w * 0.22} y={shaftTop} width={w * 0.1} height={shaftBot - shaftTop} fill="#5a2a00" opacity=".35" />
      {/* carved bands */}
      {[0.12, 0.38, 0.64].map((t) => {
        const y = shaftTop + (shaftBot - shaftTop) * t
        return (
          <g key={t}>
            <rect x={x - w / 2 - 2} y={y} width={w + 4} height={5} rx="1.5" fill={fill} stroke="#7a4a12" strokeOpacity=".5" strokeWidth=".6" />
            {front && <path d={`M${x - w / 2} ${y + 10}l${w / 2} 8l${w / 2} -8`} fill="none" stroke="#8a5a18" strokeOpacity=".55" strokeWidth=".9" />}
          </g>
        )
      })}
      {/* pot base */}
      <path d={`M${x - w / 2} ${shaftBot}c-${w * 0.5} 4-${w * 0.55} 14-${w * 0.1} 18h${w * 1.2}c${w * 0.45}-4 ${w * 0.4}-14-${w * 0.1}-18z`} fill={fill} />
      <rect x={x - w * 0.85} y={bottom - 5} width={w * 1.7} height={5} rx="1" fill={fill} />
    </g>
  )
}

/* marigold string from (x,y) hanging down `len`. */
function Garland({ x, y, len, step = 7, sway = 1, delay = 0 }) {
  const live = useContext(Live)
  const n = Math.floor(len / step)
  return (
    <motion.g
      key={L(live)}
      style={{ originX: 0.5, originY: 0 }}
      animate={live && { rotate: [-1.5 * sway, 1.5 * sway, -1.5 * sway] }}
      transition={{ duration: 4 + sway, repeat: Infinity, ease: 'easeInOut', delay }}
    >
      <line x1={x} y1={y} x2={x} y2={y + len} stroke="#3f6b1e" strokeWidth=".8" />
      {Array.from({ length: n }).map((_, i) => (
        <circle key={i} cx={x} cy={y + 4 + i * step} r={i % 4 === 3 ? 2.6 : 3.4} fill={i % 4 === 3 ? '#e75480' : i % 2 ? '#f28c28' : '#f7b32b'} />
      ))}
      <path d={`M${x - 3} ${y + len + 2}l3 7 3-7z`} fill="#3f6b1e" />
    </motion.g>
  )
}

/* garland swag along a quadratic curve */
function Swag({ x1, x2, y, dip, n = 16 }) {
  const pts = Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n
    const x = x1 + (x2 - x1) * t
    const yy = y + 4 * dip * t * (1 - t)
    return [x, yy]
  })
  return (
    <g>
      {pts.map(([x, yy], i) => <circle key={i} cx={x} cy={yy} r={i % 3 === 1 ? 3.1 : 3.8} fill={i % 3 === 1 ? '#e75480' : i % 2 ? '#f28c28' : '#f7b32b'} />)}
    </g>
  )
}

function Bell({ x, y, len, id, onRing, controls }) {
  return (
    <motion.g
      style={{ originX: 0.5, originY: 0, cursor: 'pointer' }}
      animate={controls}
      onTap={onRing}
      onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), onRing(e))}
      tabIndex={0}
      className="phere__hit"
      role="button"
      aria-label="Ring the temple bell"
    >
      <rect x={x - 14} y={y} width="28" height={len + 34} fill="transparent" />
      <line x1={x} y1={y} x2={x} y2={y + len} stroke="#d4a24c" strokeWidth="1.2" />
      <circle cx={x} cy={y + len + 1} r="2.2" fill="#d4a24c" />
      <path d={`M${x - 8} ${y + len + 20}c0-12 3-18 8-18s8 6 8 18l3 3h-22z`} fill={`url(#${id}-gold)`} stroke="#7a4a12" strokeWidth=".6" />
      <circle cx={x} cy={y + len + 25} r="2.6" fill="#b07a20" />
    </motion.g>
  )
}

/* centre of the element for keyboard activations (no pointer coordinates) */
const pointOf = (e) => {
  const p = e?.changedTouches?.[0] || e
  if (p?.clientX != null && (p.clientX || p.clientY)) return { x: p.clientX, y: p.clientY }
  const r = e?.currentTarget?.getBoundingClientRect?.()
  return r ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : null
}

export function MandapScene({ id, back, mid, front }) {
  const svgRef = useRef(null)
  const live = useInView(svgRef, { margin: '120px 0px' })
  const bellL = useAnimationControls()
  const bellR = useAnimationControls()
  const flare = useAnimationControls()

  const ring = useCallback((ctrl) => (e) => {
    ctrl.start({ rotate: [0, 22, -18, 12, -8, 4, 0], transition: { duration: 1.6, ease: 'easeOut' } })
    const p = pointOf(e)
    if (p) fx.burst(p.x, p.y, { kind: 'spark', count: 22, power: 4, colors: ['#f3dc9b', '#d4a24c', '#fff1b0'] })
  }, [])

  const stoke = (e) => {
    flare.start({ scale: [1, 1.35, 1.1, 1], transition: { duration: 1.2, ease: 'easeOut' } })
    const p = pointOf(e)
    if (p) fx.burst(p.x, p.y - 20, { kind: 'spark', count: 46, power: 6, angle: -Math.PI / 2, spread: 1.6, colors: ['#ffd36b', '#ff8a1f', '#fff1b0', '#ff5a0a'] })
  }

  return (
    <Live.Provider value={live}>
    <motion.svg
      ref={svgRef}
      className="phere__mandap-svg"
      viewBox="0 0 440 470"
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount: 0.3 }}
      role="group"
      aria-label="A mandap of marigolds with four carved pillars and the sacred fire burning at its centre"
    >
      <defs>
        <linearGradient id={`${id}-gold`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#9c7330" />
          <stop offset="35%" stopColor="#f3dc9b" />
          <stop offset="55%" stopColor="#d4a24c" />
          <stop offset="100%" stopColor="#8a5f22" />
        </linearGradient>
        <linearGradient id={`${id}-goldBack`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#5a3a12" />
          <stop offset="50%" stopColor="#a07a3a" />
          <stop offset="100%" stopColor="#4a2e0e" />
        </linearGradient>
        <linearGradient id={`${id}-dome`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#f3dc9b" />
          <stop offset="50%" stopColor="#d4a24c" />
          <stop offset="100%" stopColor="#7a4f16" />
        </linearGradient>
        <linearGradient id={`${id}-rose`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#7d0a22" />
          <stop offset="45%" stopColor="#c8204a" />
          <stop offset="75%" stopColor="#e75480" />
          <stop offset="100%" stopColor="#9b1436" />
        </linearGradient>
        <linearGradient id={`${id}-floor`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#5a0a12" />
          <stop offset="100%" stopColor="#2a0207" />
        </linearGradient>
        <linearGradient id={`${id}-leaf`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#7fae3c" />
          <stop offset="100%" stopColor="#2f5a14" />
        </linearGradient>
        <radialGradient id={`${id}-halo`} cx="50%" cy="62%" r="55%">
          <stop offset="0%" stopColor="#ff9a2e" stopOpacity=".42" />
          <stop offset="60%" stopColor="#b3170d" stopOpacity=".12" />
          <stop offset="100%" stopColor="#3d0008" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* warm halo behind everything */}
      <motion.ellipse key={'halo' + L(live)} cx="220" cy="300" rx="230" ry="210" fill={`url(#${id}-halo)`}
        animate={live && { opacity: [0.75, 1, 0.8] }} transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }} />

      {/* ── BACK layer: back pillars, back drape ───────────────────────── */}
      <motion.g style={{ y: back }}>
        <motion.g variants={rise(0.15)}>
          <Pillar id={id} x={130} top={150} bottom={374} w={13} />
          <Pillar id={id} x={310} top={150} bottom={374} w={13} />
          {/* back cloth wall */}
          <path d="M136 156h168v214H136z" fill="#4a0510" opacity=".55" />
          <path d="M136 156c28 26 56 26 84 0c28 26 56 26 84 0" fill="none" stroke="#d4a24c" strokeOpacity=".5" strokeWidth="1" />
          {/* faint om-like sun disc */}
          <circle cx="220" cy="214" r="30" fill="none" stroke="#d4a24c" strokeOpacity=".35" strokeWidth="1" />
          <circle cx="220" cy="214" r="22" fill="none" stroke="#d4a24c" strokeOpacity=".25" strokeWidth="1" strokeDasharray="2 3" />
          {Array.from({ length: 12 }).map((_, i) => (
            <path key={i} d="M220 180l3 8h-6z" fill="#d4a24c" opacity=".35" transform={`rotate(${i * 30} 220 214)`} />
          ))}
        </motion.g>
      </motion.g>

      {/* ── MID layer: platform, kund + fire ──────────────────────────── */}
      <motion.g style={{ y: mid }}>
        <motion.g variants={rise(0)}>
          <path d="M44 372h352l30 28H14z" fill={`url(#${id}-floor)`} />
          <path d="M14 400h412v24H14z" fill="#3a0309" />
          <path d="M14 400h412" stroke="#d4a24c" strokeWidth="1.6" />
          <path d="M44 372h352" stroke="#d4a24c" strokeOpacity=".6" strokeWidth="1" />
          {Array.from({ length: 21 }).map((_, i) => (
            <path key={i} d={`M${24 + i * 19.6} 412l5-6 5 6-5 6z`} fill="#d4a24c" opacity=".7" />
          ))}
          {/* rangoli ring on the floor */}
          <ellipse cx="220" cy="390" rx="118" ry="10" fill="none" stroke="#f7b32b" strokeOpacity=".55" strokeWidth="1.2" strokeDasharray="3 4" />
          <ellipse cx="220" cy="390" rx="96" ry="7" fill="none" stroke="#e75480" strokeOpacity=".5" strokeWidth="1" />
          {/* kalash pots on platform */}
          {[110, 330].map((x) => (
            <g key={x}>
              <path d={`M${x - 11} 384c-4-12 2-20 11-20s15 8 11 20z`} fill="#b8641e" />
              <path d={`M${x - 7} 366h14l-2-5h-10z`} fill="#d48a3a" />
              <path d={`M${x - 9} 362c3-9 15-9 18 0`} fill="#4f7a28" />
              <circle cx={x} cy={358} r="5" fill="#8a5a2a" />
              <path d={`M${x - 10} 376h20`} stroke="#f7b32b" strokeWidth="1.4" />
            </g>
          ))}
        </motion.g>

        {/* small diyas along the platform edge */}
        <motion.g variants={rise(0.9)}>
          {[150, 178, 262, 290].map((x, i) => (
            <g key={x}>
              <ellipse className="phere__diya-flame" style={{ animationDelay: `${i * 0.23}s` }} cx={x} cy={389} rx="2.4" ry="5" fill="#ffd36b" />
              <path d={`M${x - 6} 393h12c-1 4-4 5-6 5s-5-1-6-5z`} fill="#c2551b" />
            </g>
          ))}
        </motion.g>

        <motion.g variants={rise(0.3)}>
          <g transform="translate(220 360)"><Kund id={id} w={84} /></g>
        </motion.g>
        <g transform="translate(220 352)">
          <motion.g variants={ignite(1)}>
            <g
              onClick={stoke}
              onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), stoke(e))}
              tabIndex={0}
              className="phere__hit"
              style={{ cursor: 'pointer' }}
              role="button"
              aria-label="Offer to the sacred fire"
            >
              <rect x="-50" y="-110" width="100" height="120" fill="transparent" />
              <Fire id={`${id}-fire`} flare={flare} />
            </g>
          </motion.g>
        </g>
      </motion.g>

      {/* ── FRONT layer: canopy, front pillars, drapes, garlands, bells, banana leaves ── */}
      <motion.g style={{ y: front }}>
        {/* banana-leaf posts */}
        <motion.g variants={rise(0.45)}>
          {[{ x: 22, s: 1 }, { x: 418, s: -1 }].map(({ x, s }) => (
            <g key={x}>
              <rect x={x - 3} y="200" width="6" height="210" fill="#5c7d2a" />
              <rect x={x - 1} y="200" width="1.6" height="210" fill="#9cc25a" opacity=".6" />
              {[
                { y: 205, len: 70, ang: -60 }, { y: 225, len: 62, ang: -20 }, { y: 250, len: 54, ang: 25 },
                { y: 205, len: 64, ang: -110 }, { y: 235, len: 56, ang: -150 },
              ].map((l, i) => (
                <motion.g
                  key={i + L(live)}
                  style={{ originX: 0, originY: 0.5 }}
                  animate={live && { rotate: [0, 3, 0] }}
                  transition={{ duration: 3.4 + i * 0.4, repeat: Infinity, ease: 'easeInOut', delay: i * 0.3 }}
                >
                  <g transform={`translate(${x} ${l.y}) rotate(${s > 0 ? l.ang : 180 - l.ang}) `}>
                    <path d={`M0 0c${l.len * 0.3} -12 ${l.len * 0.75} -12 ${l.len} -2c-${l.len * 0.3} 12-${l.len * 0.72} 12-${l.len} 2z`} fill={`url(#${id}-leaf)`} />
                    <path d={`M0 0L${l.len} -2`} stroke="#c7e08a" strokeWidth=".8" opacity=".7" />
                  </g>
                </motion.g>
              ))}
            </g>
          ))}
        </motion.g>

        <motion.g variants={rise(0.2)}>
          <Pillar id={id} x={62} top={124} bottom={410} w={24} front />
          <Pillar id={id} x={378} top={124} bottom={410} w={24} front />
        </motion.g>

        {/* canopy */}
        <motion.g variants={drop(0.35)}>
          {/* corner chhatris */}
          {[62, 378].map((x) => (
            <g key={x}>
              <path d={`M${x - 28} 112c0-20 14-30 28-40 14 10 28 20 28 40z`} fill={`url(#${id}-dome)`} />
              <path d={`M${x} 72v-10`} stroke="#d4a24c" strokeWidth="2" />
              <circle cx={x} cy="59" r="3.4" fill="#f3dc9b" />
              <path d={`M${x - 28} 112h56`} stroke="#7a4f16" strokeWidth="1" />
            </g>
          ))}
          {/* main onion dome */}
          <path d="M132 112c0-44 52-56 88-88 36 32 88 44 88 88z" fill={`url(#${id}-dome)`} />
          <path d="M150 112c0-34 40-48 70-74 30 26 70 40 70 74" fill="none" stroke="#fff3c8" strokeOpacity=".45" strokeWidth="1.2" />
          <path d="M220 24v-8" stroke="#d4a24c" strokeWidth="2" />
          {/* kalash finial */}
          <path d="M213 16c-3-6 1-10 7-10s10 4 7 10z" fill="#f3dc9b" />
          <path d="M216 6l4-6 4 6z" fill="#f7b32b" />
          {/* dome lattice */}
          {[-48, -24, 0, 24, 48].map((dx) => (
            <path key={dx} d={`M${220 + dx} 110c${dx * 0.1} -20 ${dx * 0.3} -40 ${-dx * 0.6} -76`} stroke="#7a4f16" strokeOpacity=".35" fill="none" strokeWidth=".9" />
          ))}
          {/* beam */}
          <rect x="26" y="110" width="388" height="16" rx="2" fill={`url(#${id}-gold)`} />
          <rect x="26" y="114" width="388" height="2" fill="#7a0a14" opacity=".7" />
          {Array.from({ length: 24 }).map((_, i) => <circle key={i} cx={36 + i * 16} cy="121" r="2" fill="#8b0000" />)}
          {/* scalloped valance */}
          <path d={Array.from({ length: 16 }, (_, i) => `M${30 + i * 24} 126a12 12 0 0 0 24 0`).join('') + 'z'} fill="#8b0000" />
          <path d={Array.from({ length: 16 }, (_, i) => `M${30 + i * 24} 126a12 12 0 0 0 24 0`).join('')} fill="none" stroke="#d4a24c" strokeWidth="1.2" />
          {Array.from({ length: 16 }).map((_, i) => <circle key={i} cx={42 + i * 24} cy="141" r="2" fill="#f7b32b" />)}
        </motion.g>

        {/* rose drapes: swept from the beam to a tie-back on each front pillar, then falling to the floor */}
        <motion.g variants={unfurl(0.7)} style={{ originY: 0 }}>
          {[{ x: 74, s: 1 }, { x: 366, s: -1 }].map(({ x, s }) => {
            const X = (d) => x + s * d
            return (
              <motion.g
                key={x + L(live)}
                style={{ originX: s > 0 ? 0 : 1, originY: 0 }}
                animate={live && { skewX: [0, s * 1.2, 0] }}
                transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut' }}
              >
                {/* upper swept panel */}
                <path d={`M${X(-2)} 128H${X(74)}C${X(62)} 158 ${X(40)} 214 ${X(8)} 256L${X(-2)} 260Z`} fill={`url(#${id}-rose)`} />
                {[18, 34, 52].map((d, i) => (
                  <path key={d} d={`M${X(5)} 254Q${X(d * 0.7)} ${196 - i * 4} ${X(d)} 130`} stroke={i === 1 ? '#ff9ab8' : '#5a0518'} strokeOpacity={i === 1 ? 0.35 : 0.45} strokeWidth="1.1" fill="none" />
                ))}
                <path d={`M${X(74)} 128C${X(62)} 158 ${X(40)} 214 ${X(8)} 256`} stroke="#f3dc9b" strokeWidth="1.8" fill="none" />
                {/* lower fall */}
                <path d={`M${X(-2)} 262L${X(7)} 262C${X(14)} 300 ${X(22)} 338 ${X(28)} 372H${X(-2)}Z`} fill={`url(#${id}-rose)`} />
                <path d={`M${X(4)} 266C${X(8)} 300 ${X(11)} 336 ${X(13)} 372`} stroke="#5a0518" strokeOpacity=".45" strokeWidth="1.1" fill="none" />
                <path d={`M${X(7)} 262C${X(14)} 300 ${X(22)} 338 ${X(28)} 372`} stroke="#f3dc9b" strokeWidth="1.4" fill="none" />
                {/* gold tie-back with tassel */}
                <ellipse cx={X(3)} cy="259" rx="8" ry="4.2" fill={`url(#${id}-gold)`} stroke="#7a4a12" strokeWidth=".6" />
                <circle cx={X(10)} cy="262" r="3.4" fill="#f7b32b" />
                <path d={`M${X(10)} 265v16`} stroke="#f7b32b" strokeWidth="3" strokeLinecap="round" />
                <path d={`M${X(8)} 270v12M${X(12)} 270v12`} stroke="#d4a24c" strokeWidth="1" />
              </motion.g>
            )
          })}
        </motion.g>

        {/* marigold swags across the beam + hanging strings */}
        <motion.g variants={drop(0.9)}>
          <Swag x1={70} x2={220} y={128} dip={30} n={18} />
          <Swag x1={220} x2={370} y={128} dip={30} n={18} />
          {[44, 92, 348, 396].map((x, i) => <Garland key={x} x={x} y={126} len={i % 3 ? 96 : 128} sway={1 + (i % 2)} delay={i * 0.4} />)}
          {[164, 196, 244, 276].map((x, i) => <Garland key={x} x={x} y={150} len={i === 1 || i === 2 ? 34 : 48} step={6.5} sway={0.6} delay={i * 0.3} />)}
          {/* hanging kalash at the centre */}
          <motion.g key={'k' + L(live)} style={{ originX: 0.5, originY: 0 }} animate={live && { rotate: [-2.5, 2.5, -2.5] }} transition={{ duration: 4.2, repeat: Infinity, ease: 'easeInOut' }}>
            <line x1="220" y1="126" x2="220" y2="170" stroke="#d4a24c" strokeWidth="1.2" />
            <path d="M210 188c-6-12 0-20 10-20s16 8 10 20c-2 4-6 6-10 6s-8-2-10-6z" fill={`url(#${id}-dome)`} />
            <path d="M212 170h16" stroke="#8b0000" strokeWidth="3" />
            <path d="M211 180h18" stroke="#8b0000" strokeWidth="1.4" />
            <path d="M216 194l4 10 4-10" fill="#f7b32b" />
          </motion.g>
        </motion.g>

        <motion.g variants={drop(1.1)}>
          <Bell id={id} x={118} y={126} len={46} controls={bellL} onRing={ring(bellL)} />
          <Bell id={id} x={322} y={126} len={46} controls={bellR} onRing={ring(bellR)} />
        </motion.g>
      </motion.g>
    </motion.svg>
    </Live.Provider>
  )
}

/* Gathbandhan: a red chunri and a saffron patka tied in one knot. Pass a 0→1 motion value to draw it. */
export function Gathbandhan({ id, draw, knot, knotScale }) {
  const ref = useRef(null)
  const live = useInView(ref, { margin: '80px 0px' })
  const chunri = 'M-6 92C40 52 92 118 160 78'
  const patka = 'M366 92C320 52 268 118 200 78'
  return (
    <svg ref={ref} className="phere__knot-svg" viewBox="0 0 360 192" role="img" aria-label="The gathbandhan — the bride's chunri tied to the groom's patka">
      <defs>
        <linearGradient id={`${id}-chunri`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#c1121f" stopOpacity="0" />
          <stop offset="35%" stopColor="#c1121f" />
          <stop offset="100%" stopColor="#e0242e" />
        </linearGradient>
        <linearGradient id={`${id}-patka`} x1="1" y1="0" x2="0" y2="0">
          <stop offset="0%" stopColor="#f28c28" stopOpacity="0" />
          <stop offset="35%" stopColor="#f7b32b" />
          <stop offset="100%" stopColor="#f28c28" />
        </linearGradient>
        <radialGradient id={`${id}-coin`} cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#fff3c8" />
          <stop offset="60%" stopColor="#d4a24c" />
          <stop offset="100%" stopColor="#8a5f22" />
        </radialGradient>
      </defs>
      {/* chunri: red with gota border */}
      <motion.path d={chunri} stroke={`url(#${id}-chunri)`} strokeWidth="22" strokeLinecap="round" fill="none" style={{ pathLength: draw }} />
      <motion.path d={chunri} stroke="#f3dc9b" strokeOpacity=".9" strokeWidth="1.4" strokeDasharray="1 5" strokeLinecap="round" fill="none" style={{ pathLength: draw }} transform="translate(0 -6)" />
      <motion.path d={chunri} stroke="#f3dc9b" strokeOpacity=".9" strokeWidth="1.4" fill="none" style={{ pathLength: draw }} transform="translate(0 7)" />
      {/* patka: saffron with maroon border */}
      <motion.path d={patka} stroke={`url(#${id}-patka)`} strokeWidth="22" strokeLinecap="round" fill="none" style={{ pathLength: draw }} />
      <motion.path d={patka} stroke="#8b0000" strokeOpacity=".7" strokeWidth="1.4" strokeDasharray="1 5" strokeLinecap="round" fill="none" style={{ pathLength: draw }} transform="translate(0 -6)" />
      <motion.path d={patka} stroke="#8b0000" strokeOpacity=".7" strokeWidth="1.4" fill="none" style={{ pathLength: draw }} transform="translate(0 7)" />

      {/* the knot */}
      <motion.g style={{ opacity: knot, scale: knotScale }}>
        <g transform="translate(180 80) scale(1.22) translate(-180 -80)">
          {/* tails */}
          <path d="M172 92c-6 22-18 40-34 54" stroke="#7d0a22" strokeWidth="13" strokeLinecap="round" fill="none" />
          <path d="M172 92c-6 22-18 40-34 54" stroke="#d81b2b" strokeWidth="10" strokeLinecap="round" fill="none" />
          <path d="M188 92c6 22 18 40 34 54" stroke="#b5651d" strokeWidth="13" strokeLinecap="round" fill="none" />
          <path d="M188 92c6 22 18 40 34 54" stroke="#ffc24a" strokeWidth="10" strokeLinecap="round" fill="none" />
          <path d="M172 92c-6 22-18 40-34 54" stroke="#f3dc9b" strokeWidth="1" strokeDasharray="1 4" fill="none" />
          <path d="M188 92c6 22 18 40 34 54" stroke="#8b0000" strokeOpacity=".6" strokeWidth="1" strokeDasharray="1 4" fill="none" />
          {/* loops — gold-edged so they read against the red */}
          <path d="M176 76c-30-34-58-10-40 6 10 9 26 4 40-6z" fill="#d81b2b" stroke="#f3dc9b" strokeWidth="1.6" />
          <path d="M184 76c30-34 58-10 40 6-10 9-26 4-40-6z" fill="#ffc24a" stroke="#fff1b0" strokeWidth="1.6" />
          <path d="M170 72c-12-14-26-16-30-6" stroke="#5a0518" strokeOpacity=".55" strokeWidth="1.4" fill="none" />
          <path d="M190 72c12-14 26-16 30-6" stroke="#9c5a10" strokeOpacity=".6" strokeWidth="1.4" fill="none" />
          <path d="M150 62c4-3 9-3 13 0M197 62c4-3 9-3 13 0" stroke="#fff" strokeOpacity=".45" strokeWidth="1.4" strokeLinecap="round" fill="none" />
          {/* binding */}
          <ellipse cx="180" cy="80" rx="15" ry="16" fill="#a10d1c" stroke="#f3dc9b" strokeWidth="1.8" />
          <path d="M167 72c8 5 18 5 26 0M166 80c9 5 19 5 28 0M167 88c8 5 18 5 26 0" stroke="#f3dc9b" strokeWidth="1.1" fill="none" />
          <circle cx="180" cy="80" r="3.2" fill="#ffd36b" />
          {/* coin + rice tied at the ends */}
          <circle cx="137" cy="148" r="8" fill={`url(#${id}-coin)`} stroke="#fff3c8" strokeWidth=".8" />
          <circle cx="223" cy="148" r="8" fill={`url(#${id}-coin)`} stroke="#fff3c8" strokeWidth=".8" />
          <path d="M134.6 145.6h4.8v4.8h-4.8zM220.6 145.6h4.8v4.8h-4.8z" fill="#5a0a12" stroke="#8a5f22" strokeWidth=".8" />
          <circle cx="137" cy="148" r="6" fill="none" stroke="#8a5f22" strokeOpacity=".6" strokeWidth=".6" />
          <circle cx="223" cy="148" r="6" fill="none" stroke="#8a5f22" strokeOpacity=".6" strokeWidth=".6" />
          {[[154, 160, 20], [162, 165, -30], [198, 163, 40], [206, 159, -10], [180, 168, 70]].map(([x, y, r], i) => (
            <ellipse key={i} cx={x} cy={y} rx="2.6" ry="1.2" fill="#fff8ec" transform={`rotate(${r} ${x} ${y})`} />
          ))}
        </g>
      </motion.g>
      {/* twinkles */}
      {[[126, 34], [236, 30], [180, 14], [100, 124], [262, 120]].map(([x, y], i) => (
        <motion.path
          key={i + L(live)}
          d={`M${x} ${y - 6}l1.6 4.4 4.4 1.6-4.4 1.6-1.6 4.4-1.6-4.4-4.4-1.6 4.4-1.6z`}
          fill="#f3dc9b"
          style={{ opacity: knot }}
          animate={live && { scale: [0.4, 1.1, 0.4] }}
          transition={{ duration: 2.2, repeat: Infinity, delay: i * 0.45, ease: 'easeInOut' }}
        />
      ))}
    </svg>
  )
}

/* The walking couple: a small medallion with two pairs of footprints side by side, pointing "up" (−y).
   Groom gold, bride alta-red, joined by the gathbandhan thread. */
const SOLE = 'M0 0c-2.5 0-3.7-2.1-3.5-4.8.1-2.2-.7-3.8-.5-6.1C-3.7-13.8-2-15.4-.2-15.4S3.3-13.8 3.3-10.7c0 2.4-.9 4-.6 5.9C3.1-2.2 2.1 0 0 0z'
const TOES = [[-2.6, -18, 1.3], [-0.4, -19.1, 1.15], [1.6, -18.8, 1.02], [3.1, -17.6, 0.9], [4.1, -15.9, 0.78]]
export function CoupleSteps() {
  const k = 0.84
  const foot = (x, y, fill, flip, key) => (
    <g key={key} transform={`translate(${x} ${y}) scale(${flip ? -k : k} ${k})`}>
      <path d={SOLE} fill={fill} />
      {TOES.map(([tx, ty, r], i) => <circle key={i} cx={tx} cy={ty} r={r} fill={fill} />)}
    </g>
  )
  return (
    <g>
      <circle r="18" fill="#2a0005" opacity=".88" />
      <circle r="18" fill="none" stroke="#f3dc9b" strokeWidth="1.2" />
      <circle r="15.2" fill="none" stroke="#d4a24c" strokeOpacity=".45" strokeWidth=".6" strokeDasharray="1 2.4" />
      {/* groom (gold) on the left, bride (alta) on the right; one foot forward each */}
      {foot(-8.6, 4.5, '#f3dc9b', true, 'g1')}
      {foot(-3.4, 11, '#f3dc9b', false, 'g2')}
      {foot(3.4, 3.5, '#ff5d73', true, 'b1')}
      {foot(8.6, 10, '#ff5d73', false, 'b2')}
      <path d="M-6 -12q6 3.6 12 0" stroke="#f7b32b" strokeWidth="1.3" fill="none" strokeLinecap="round" />
      <circle cy="-10.6" r="1.5" fill="#f7b32b" />
    </g>
  )
}
