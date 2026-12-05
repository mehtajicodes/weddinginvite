import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion, useMotionValue, useSpring } from 'framer-motion'
import { useInvite } from '../lib/invite.jsx'
import { WEDDING } from '../data/wedding.js'
import { fx } from '../lib/fx.js'
import { Corner } from '../components/Ornaments.jsx'
import './Envelope.css'

/* ─────────────────────────────────────────────────────────────────────────────
   ENVELOPE INTRO — full-screen overlay shown until the guest opens the invite.
   Sequence after a tap (ms):  0 seal cracks · 420 flap opens · 1100 card rises
   + petal burst + light rays · 2150 card glides to the centre & grows · 2650
   curtains part while the card flies toward the viewer · ~3600 open() when the
   curtains finish (overlay fades out via AnimatePresence).
   ───────────────────────────────────────────────────────────────────────────── */

const EASE = [0.22, 1, 0.36, 1]
const T = { flap: 420, flapBehind: 880, card: 1100, zoom: 2150, curtain: 2650, done: 3600 }
/* card geometry inside the envelope box (see .envelope__card): left 8% · width 84% · top 4% · height 92%,
   risen by -92% of its own height → its centre sits at -34.64% of the envelope height. */
const CARD_CY = 0.04 - 0.92 * 0.92 + 0.46
const PETALS = ['#f7b32b', '#f28c28', '#ffd166', '#e75480', '#c1121f', '#f3dc9b']

/* Irregular wax-blob outline, generated once. */
const SEAL_PATH = (() => {
  const n = 22
  const pts = []
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2
    const r = 45 + Math.sin(i * 2.7) * 1.8 + Math.cos(i * 5.3) * 1.4 + (i % 3 === 0 ? 1.6 : 0)
    pts.push([50 + Math.cos(a) * r, 50 + Math.sin(a) * r])
  }
  let d = `M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`
  for (let i = 0; i < n; i++) {
    const p = pts[i]
    const q = pts[(i + 1) % n]
    const mx = (p[0] + q[0]) / 2
    const my = (p[1] + q[1]) / 2
    const ma = Math.atan2(my - 50, mx - 50)
    const bulge = 1.8 + (i % 2) * 0.9
    d += ` Q${(mx + Math.cos(ma) * bulge).toFixed(1)} ${(my + Math.sin(ma) * bulge).toFixed(1)} ${q[0].toFixed(1)} ${q[1].toFixed(1)}`
  }
  return d + 'Z'
})()

const CRACK = 'M53 2 L47 20 L56 36 L45 52 L55 68 L47 84 L52 98'
const SPARKS = [
  [8, 14, 0.9, 0], [86, 10, 0.7, 1.2], [18, 36, 0.55, 2.1], [92, 32, 0.8, 0.6], [5, 58, 0.6, 1.7],
  [94, 56, 0.65, 2.6], [12, 80, 0.8, 0.3], [88, 82, 0.7, 1.4], [30, 6, 0.5, 2.9], [70, 4, 0.6, 0.9],
  [40, 92, 0.55, 2.2], [64, 94, 0.75, 1.1], [24, 64, 0.45, 3.1], [77, 70, 0.5, 0.2],
]

function Sparkle({ x, y, s, d }) {
  return (
    <motion.svg
      className="envelope__spark"
      viewBox="0 0 20 20"
      style={{ left: `${x}%`, top: `${y}%`, width: 14 * s + 6, height: 14 * s + 6 }}
      initial={{ opacity: 0, scale: 0.2 }}
      animate={{ opacity: [0, 1, 0.2, 0.9, 0], scale: [0.3, 1, 0.6, 1, 0.3], y: [0, -10, -18], rotate: [0, 90] }}
      transition={{ duration: 5.5 + s * 2, repeat: Infinity, delay: d, ease: 'easeInOut' }}
      aria-hidden="true"
    >
      <path d="M10 0 C11 7 13 9 20 10 C13 11 11 13 10 20 C9 13 7 11 0 10 C7 9 9 7 10 0Z" fill="#f3dc9b" />
    </motion.svg>
  )
}

/* Large background mandala (gold line-art), two counter-rotating rings. */
function BgMandala() {
  return (
    <div className="envelope__mandala" aria-hidden="true">
      <motion.svg viewBox="0 0 400 400" fill="none" stroke="currentColor" animate={{ rotate: 360 }} transition={{ duration: 160, repeat: Infinity, ease: 'linear' }}>
        <circle cx="200" cy="200" r="196" strokeWidth=".8" />
        <circle cx="200" cy="200" r="186" strokeWidth=".5" strokeDasharray="1 5" />
        {Array.from({ length: 24 }).map((_, i) => (
          <g key={i} transform={`rotate(${i * 15} 200 200)`}>
            <path d="M200 16c14 18 14 40 0 58-14-18-14-40 0-58z" strokeWidth=".9" />
            <path d="M200 28c6 10 6 22 0 32-6-10-6-22 0-32z" strokeWidth=".6" />
            <circle cx="200" cy="84" r="2.4" fill="currentColor" stroke="none" />
            <path d="M188 100q12 -10 24 0" strokeWidth=".6" />
          </g>
        ))}
        <circle cx="200" cy="200" r="112" strokeWidth=".7" />
      </motion.svg>
      <motion.svg viewBox="0 0 400 400" fill="none" stroke="currentColor" animate={{ rotate: -360 }} transition={{ duration: 110, repeat: Infinity, ease: 'linear' }}>
        {Array.from({ length: 16 }).map((_, i) => (
          <g key={i} transform={`rotate(${i * 22.5} 200 200)`}>
            <path d="M200 96c22 22 22 50 0 72-22-22-22-50 0-72z" strokeWidth=".8" />
            <path d="M200 120c8 10 8 22 0 32-8-10-8-22 0-32z" strokeWidth=".5" />
          </g>
        ))}
        <circle cx="200" cy="200" r="34" strokeWidth=".8" />
        <circle cx="200" cy="200" r="26" strokeWidth=".5" strokeDasharray="2 3" />
      </motion.svg>
    </div>
  )
}

/* Shared SVG defs (gradients, paisley pattern, seal symbol). All ids prefixed "envelope-". */
function Defs() {
  return (
    <svg className="envelope__defs" width="0" height="0" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="envelope-paper" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fffaf0" />
          <stop offset=".55" stopColor="#f8ecd4" />
          <stop offset="1" stopColor="#efdcb8" />
        </linearGradient>
        <linearGradient id="envelope-side-l" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#efdcb7" />
          <stop offset="1" stopColor="#f7ead0" />
        </linearGradient>
        <linearGradient id="envelope-side-r" x1="1" y1="0" x2="0" y2="0">
          <stop offset="0" stopColor="#ead5ad" />
          <stop offset="1" stopColor="#f6e8cc" />
        </linearGradient>
        <linearGradient id="envelope-bottom" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#f4e4c4" />
          <stop offset="1" stopColor="#fdf5e6" />
        </linearGradient>
        <linearGradient id="envelope-flap" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f6e7c9" />
          <stop offset="1" stopColor="#fffaf0" />
        </linearGradient>
        <linearGradient id="envelope-foil" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#9c7330" />
          <stop offset=".3" stopColor="#f3dc9b" />
          <stop offset=".5" stopColor="#d4a24c" />
          <stop offset=".75" stopColor="#f8e7b4" />
          <stop offset="1" stopColor="#9c7330" />
        </linearGradient>
        <linearGradient id="envelope-inside" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#e2cda5" />
          <stop offset="1" stopColor="#f0e0c0" />
        </linearGradient>
        <pattern id="envelope-paisley" width="34" height="34" patternUnits="userSpaceOnUse">
          <rect width="34" height="34" fill="#6d0f22" />
          <g fill="none" stroke="#d4a24c" strokeWidth=".9" strokeLinecap="round">
            <path d="M9 21c-4-1-5-6-2-9 3-3 8-2 9 2 1 4-2 9-1 13-3-1-5-3-6-6z" />
            <path d="M9.5 17.5c0-1.6 1.6-2.4 2.6-1.4" />
            <path d="M26 4c3 1 4 4 2 6-2 2-5 1-6-1-1-3 1-6 0-9 2 1 3 2 4 4z" transform="rotate(180 26 6)" />
          </g>
          <g fill="#d4a24c">
            <circle cx="11" cy="17" r="1" />
            <circle cx="26" cy="8" r=".9" />
            <circle cx="2" cy="2" r=".9" opacity=".7" />
            <circle cx="19" cy="30" r=".8" opacity=".7" />
            <circle cx="30" cy="22" r=".7" opacity=".6" />
          </g>
        </pattern>
        <radialGradient id="envelope-wax" cx="38%" cy="32%" r="75%">
          <stop offset="0" stopColor="#ef4a4f" />
          <stop offset=".35" stopColor="#c11a26" />
          <stop offset=".75" stopColor="#8c0d18" />
          <stop offset="1" stopColor="#5a050e" />
        </radialGradient>
        <radialGradient id="envelope-wax-in" cx="60%" cy="66%" r="70%">
          <stop offset="0" stopColor="#d22a33" />
          <stop offset=".7" stopColor="#a3121d" />
          <stop offset="1" stopColor="#6e0812" />
        </radialGradient>
        <radialGradient id="envelope-gloss" cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#fff" stopOpacity=".7" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
        <clipPath id="envelope-clip-l"><polygon points="0,0 53,0 53,2 47,20 56,36 45,52 55,68 47,84 52,98 52,100 0,100" /></clipPath>
        <clipPath id="envelope-clip-r"><polygon points="100,0 53,0 53,2 47,20 56,36 45,52 55,68 47,84 52,98 52,100 100,100" /></clipPath>
        <symbol id="envelope-seal-sym" viewBox="0 0 100 100">
          <path d={SEAL_PATH} fill="url(#envelope-wax)" />
          <circle cx="50" cy="50" r="34" fill="url(#envelope-wax-in)" />
          <circle cx="50" cy="50" r="34" fill="none" stroke="#5a050e" strokeOpacity=".55" strokeWidth="1.6" />
          <circle cx="50" cy="50" r="35.6" fill="none" stroke="#ff8a86" strokeOpacity=".35" strokeWidth=".8" />
          {Array.from({ length: 28 }).map((_, i) => {
            const a = (i / 28) * Math.PI * 2
            return <circle key={i} cx={50 + Math.cos(a) * 30} cy={50 + Math.sin(a) * 30} r=".9" fill="#ff9a92" opacity=".45" />
          })}
          <g fontFamily="Cinzel, serif" fontWeight="700" textAnchor="middle">
            <text x="35.6" y="59.6" fontSize="25" fill="#ff9f97" opacity=".35">R</text>
            <text x="64.6" y="59.6" fontSize="25" fill="#ff9f97" opacity=".35">R</text>
            <text x="35" y="59" fontSize="25" fill="#64040d">R</text>
            <text x="64" y="59" fontSize="25" fill="#64040d">R</text>
          </g>
          <path d="M50 42c3 4 3 8 0 12-3-4-3-8 0-12z M46 52c-3 0-4 3-2 4 M54 52c3 0 4 3 2 4" fill="#64040d" stroke="#64040d" strokeWidth=".6" />
          <ellipse cx="36" cy="28" rx="16" ry="9" fill="url(#envelope-gloss)" transform="rotate(-30 36 28)" opacity=".75" />
          <ellipse cx="68" cy="78" rx="8" ry="3" fill="url(#envelope-gloss)" transform="rotate(-30 68 78)" opacity=".25" />
        </symbol>
      </defs>
    </svg>
  )
}

/* Back of the envelope + maroon paisley liner (visible once the flap opens). */
function EnvBack() {
  return (
    <svg className="envelope__back" viewBox="0 0 400 272" preserveAspectRatio="none" aria-hidden="true">
      <rect x="0" y="0" width="400" height="272" rx="6" fill="url(#envelope-inside)" />
      <path d="M10 8h380v150L200 214 10 158z" fill="url(#envelope-paisley)" />
      <path d="M10 8h380v150L200 214 10 158z" fill="none" stroke="url(#envelope-foil)" strokeWidth="2" />
      <path d="M0 0h400v30H0z" fill="#000" opacity=".12" />
    </svg>
  )
}

/* Front pocket: two side flaps + bottom flap, gold foil edges. */
function EnvPocket() {
  return (
    <svg className="envelope__pocket" viewBox="0 0 400 272" preserveAspectRatio="none" aria-hidden="true">
      <path d="M0 4 L186 146 Q200 156 214 146 L400 4 V266 Q400 272 394 272 H6 Q0 272 0 266Z" fill="#000" opacity=".08" transform="translate(0 -3)" />
      <path d="M0 0 L190 140 Q200 148 196 156 L0 272Z" fill="url(#envelope-side-l)" />
      <path d="M400 0 L210 140 Q200 148 204 156 L400 272Z" fill="url(#envelope-side-r)" />
      <path d="M0 272 L184 128 Q200 116 216 128 L400 272Z" fill="#6b4a3c" opacity=".14" transform="translate(0 -4)" />
      <path d="M0 272 L184 128 Q200 116 216 128 L400 272Z" fill="url(#envelope-bottom)" />
      <path d="M14 262 L186 138 Q200 128 214 138 L386 262" fill="none" stroke="url(#envelope-foil)" strokeWidth="1.6" />
      <path d="M22 262 L188 144 Q200 136 212 144 L378 262" fill="none" stroke="url(#envelope-foil)" strokeWidth=".7" opacity=".8" />
      <path d="M10 18 L10 254 M390 18 L390 254" stroke="url(#envelope-foil)" strokeWidth="1.2" opacity=".9" />
      <path d="M4 4h392v264H4z" fill="none" stroke="url(#envelope-foil)" strokeWidth="2.4" rx="4" />
      <g fill="#d4a24c" opacity=".8">
        <path d="M200 236c4 5 4 9 0 13-4-4-4-8 0-13z" />
        <circle cx="188" cy="243" r="1.6" />
        <circle cx="212" cy="243" r="1.6" />
      </g>
    </svg>
  )
}

/* Top flap with two faces: ivory outside, paisley liner inside. */
function FlapFace({ inside }) {
  return (
    <svg className={`envelope__face ${inside ? 'envelope__face--in' : ''}`} viewBox="0 0 400 170" preserveAspectRatio="none" aria-hidden="true">
      {inside ? (
        <>
          <path d="M0 170 L400 170 L214 8 Q200 -2 186 8Z" fill="url(#envelope-paisley)" />
          <path d="M12 166 L388 166 L212 16 Q200 6 188 16Z" fill="none" stroke="url(#envelope-foil)" strokeWidth="2" />
        </>
      ) : (
        <>
          <path d="M0 0 L400 0 L214 162 Q200 172 186 162Z" fill="url(#envelope-flap)" />
          <path d="M14 6 L386 6 L212 154 Q200 163 188 154Z" fill="none" stroke="url(#envelope-foil)" strokeWidth="1.8" />
          <path d="M26 12 L374 12 L210 148 Q200 155 190 148Z" fill="none" stroke="url(#envelope-foil)" strokeWidth=".7" opacity=".85" />
          <g fill="none" stroke="#c9963f" strokeWidth="1" opacity=".75">
            <path d="M200 60c10 14 10 28 0 40-10-12-10-26 0-40z" />
            <path d="M170 92c12-2 22 4 26 14M230 92c-12-2-22 4-26 14" />
            <path d="M150 70c14 0 26 8 32 22M250 70c-14 0-26 8-32 22" opacity=".7" />
          </g>
          <circle cx="200" cy="48" r="2.4" fill="#c9963f" opacity=".8" />
        </>
      )}
    </svg>
  )
}


/* Gold line-art Ram Mandir silhouette that draws itself behind the envelope. */
const TEMPLE_PATHS = [
  // roof line (hidden behind the envelope)
  'M40 232h280',
  // main Nagara shikhara: outer + inner silhouette, horizontal bhumi bands, central rib
  'M130 232V206C130 146 156 98 180 66C204 98 230 146 230 206V232',
  'M146 206C146 154 164 112 180 86C196 112 214 154 214 206',
  'M136 206Q180 196 224 206M140 180Q180 170 220 180M146 156Q180 147 214 156M154 132Q180 124 206 132M164 108Q180 101 196 108',
  'M180 86V206',
  // amalaka + kalash + flag pole
  'M166 62q14-9 28 0q-14 9-28 0z',
  'M172 54q8-13 16 0zM178 41a2 2 0 1 0 4 0a2 2 0 1 0-4 0',
  'M180 39V10',
  // urushringa (sub-spires) hugging the main tower
  'M106 232V214C106 186 118 162 132 146M254 232V214C254 186 242 162 228 146',
  'M110 196Q122 190 134 194M250 196Q238 190 226 194',
  'M126 150q5-6 10 0M224 150q5-6 10 0',
  // side shikharas
  'M44 232V214C44 186 58 162 74 146C90 162 104 186 104 214V232',
  'M50 206Q74 198 98 206M56 182Q74 175 92 182M64 160Q74 155 84 160',
  'M66 143q8-6 16 0q-8 6-16 0zM74 138V122',
  'M316 232V214C316 186 302 162 286 146C270 162 256 186 256 214V232',
  'M310 206Q286 198 262 206M304 182Q286 175 268 182M296 160Q286 155 276 160',
  'M278 143q8-6 16 0q-8 6-16 0zM286 138V122',
  // little flags on side spires + finials on the roof line
  'M74 122l10 3-10 3M286 122l10 3-10 3',
]

function Temple({ hide }) {
  return (
    <motion.div
      className="envelope__temple"
      aria-hidden="true"
      initial={{ opacity: 0 }}
      animate={{ opacity: hide ? 0 : 1 }}
      transition={{ duration: hide ? 0.5 : 1.2, delay: hide ? 0 : 0.6 }}
    >
      <div className="envelope__temple-glow" />
      <svg viewBox="0 0 360 300" fill="none">
        {TEMPLE_PATHS.map((d, i) => (
          <motion.path
            key={i}
            d={d}
            stroke="url(#envelope-foil)"
            strokeWidth={i < 1 ? 1.2 : 1.4}
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 2.2, delay: 0.6 + i * 0.06, ease: 'easeInOut' }}
          />
        ))}
        <motion.path
          d="M180 11 q16 -5 30 2 q-11 5 -7 12 q-13 -5 -23 0z"
          fill="#f28c28"
          stroke="#ffd166"
          strokeWidth=".8"
          style={{ originX: '180px', originY: '18px' }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1, skewY: [0, -8, 4, 0], scaleX: [1, 0.9, 1.05, 1] }}
          transition={{ opacity: { delay: 2.4, duration: 0.8 }, default: { duration: 2.6, repeat: Infinity, ease: 'easeInOut' } }}
        />
        <circle cx="180" cy="62" r="1.8" fill="#f3dc9b" />
      </svg>
    </motion.div>
  )
}

function Seal({ cracked, gone }) {
  return (
    // `gone` is a guard: on a janky device the halves may still be mid-fall when the
    // card starts to rise — never leave wax sitting on the card.
    <motion.div className="envelope__seal" aria-hidden="true" animate={{ opacity: gone ? 0 : 1 }} transition={{ duration: 0.2 }}>
      <motion.div
        className="envelope__seal-glow"
        animate={cracked ? { opacity: 0, scale: 1.8 } : { opacity: [0.35, 0.8, 0.35], scale: [0.95, 1.18, 0.95] }}
        transition={cracked ? { duration: 0.4 } : { duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        className="envelope__seal-body"
        initial={{ scale: 0, rotate: -60, opacity: 0 }}
        animate={cracked ? { scale: [1, 1.08, 1], rotate: 0, opacity: 1 } : { scale: [1, 1.045, 1], rotate: 0, opacity: 1 }}
        transition={cracked ? { duration: 0.22 } : { scale: { duration: 2.6, repeat: Infinity, ease: 'easeInOut', delay: 1.6 }, default: { type: 'spring', stiffness: 220, damping: 14, delay: 1.0 } }}
      >
        <motion.svg
          viewBox="0 0 100 100"
          animate={cracked ? { x: -24, y: 90, rotate: -38, opacity: [1, 1, 0] } : { x: 0, y: 0, rotate: 0, opacity: 1 }}
          transition={{ duration: 0.75, delay: 0.2, ease: [0.55, 0, 0.9, 0.6], opacity: { duration: 0.75, delay: 0.2, times: [0, 0.45, 1] } }}
        >
          <use href="#envelope-seal-sym" clipPath="url(#envelope-clip-l)" />
        </motion.svg>
        <motion.svg
          viewBox="0 0 100 100"
          animate={cracked ? { x: 28, y: 104, rotate: 44, opacity: [1, 1, 0] } : { x: 0, y: 0, rotate: 0, opacity: 1 }}
          transition={{ duration: 0.82, delay: 0.24, ease: [0.55, 0, 0.9, 0.6], opacity: { duration: 0.82, delay: 0.24, times: [0, 0.45, 1] } }}
        >
          <use href="#envelope-seal-sym" clipPath="url(#envelope-clip-r)" />
        </motion.svg>
        <svg viewBox="0 0 100 100" className="envelope__crack">
          <motion.path
            d={CRACK}
            fill="none"
            stroke="#2a0207"
            strokeWidth="2.2"
            strokeLinejoin="round"
            initial={{ pathLength: 0, opacity: 0 }}
            animate={cracked ? { pathLength: 1, opacity: [0, 1, 1, 0] } : { pathLength: 0, opacity: 0 }}
            transition={{ duration: 0.5, times: [0, 0.1, 0.6, 1] }}
          />
        </svg>
      </motion.div>
    </motion.div>
  )
}

function Card() {
  const { groom, bride, date, city } = WEDDING
  return (
    <div className="envelope__card-in">
      <span className="envelope__card-om" lang="hi">॥ शुभ विवाह ॥</span>
      <span className="envelope__card-name script">{groom.name}</span>
      <span className="envelope__card-weds">weds</span>
      <span className="envelope__card-name script">{bride.name}</span>
      <svg className="envelope__card-rule" viewBox="0 0 120 10" aria-hidden="true">
        <path d="M2 5h44M74 5h44" stroke="#c9963f" strokeWidth=".8" />
        <path d="M60 1l4 4-4 4-4-4z" fill="#c9963f" />
        <circle cx="50" cy="5" r="1.3" fill="#c9963f" />
        <circle cx="70" cy="5" r="1.3" fill="#c9963f" />
      </svg>
      <span className="envelope__card-date">{date.pretty}</span>
      <span className="envelope__card-city">{city}</span>
    </div>
  )
}

/* Soft rotating gold rays that bloom behind the card as it rises. */
function Rays({ on }) {
  return (
    <motion.div
      className="envelope__rays"
      aria-hidden="true"
      initial={{ opacity: 0, scale: 0.4 }}
      animate={on ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.4 }}
      transition={{ duration: 1.2, ease: EASE }}
    >
      <motion.i animate={on ? { rotate: 360 } : { rotate: 0 }} transition={on ? { duration: 40, repeat: Infinity, ease: 'linear' } : { duration: 0 }} />
    </motion.div>
  )
}

/* In-overlay petal burst (the global fx canvas sits beneath this overlay). It is
   positioned at the envelope mouth in viewport px and fans out to the sides, so
   the petals frame the rising card instead of covering the names. */
function PetalBurst({ x, y }) {
  const petals = useMemo(
    () =>
      Array.from({ length: 32 }).map((_, i) => {
        const side = i % 2 ? 1 : -1
        const a = -Math.PI / 2 + side * Math.PI * (0.22 + Math.random() * 0.5)
        const p = 130 + Math.random() * 190
        return {
          id: i,
          dx: Math.cos(a) * p,
          dy: Math.sin(a) * p,
          fall: 140 + Math.random() * 220,
          rot: (Math.random() - 0.5) * 720,
          size: 7 + Math.random() * 9,
          color: PETALS[i % PETALS.length],
          delay: Math.random() * 0.12,
          round: i % 3 === 0,
        }
      }),
    [],
  )
  return (
    <div className="envelope__burst" style={{ left: x, top: y }} aria-hidden="true">
      {petals.map((p) => (
        <motion.i
          key={p.id}
          className={p.round ? 'is-round' : ''}
          style={{ width: p.size, height: p.size * (p.round ? 1 : 0.6), background: p.color }}
          initial={{ x: 0, y: 0, opacity: 0, rotate: 0, scale: 0.4 }}
          animate={{
            x: [0, p.dx * 0.8, p.dx],
            y: [0, p.dy, p.dy + p.fall],
            opacity: [0, 1, 1, 0],
            rotate: [0, p.rot],
            scale: [0.4, 1, 0.9],
          }}
          transition={{ duration: 2.1, delay: p.delay, ease: 'easeOut', times: [0, 0.35, 1], opacity: { duration: 2.1, delay: p.delay, times: [0, 0.08, 0.7, 1] } }}
        />
      ))}
    </div>
  )
}

export default function Envelope() {
  const { opened, open, setMusicOn } = useInvite()
  const [phase, setPhase] = useState(0) // 0 idle · 1 crack · 2 flap · 3 card · 4 zoom · 5 curtains
  const [flapBehind, setFlapBehind] = useState(false)
  const [burstAt, setBurstAt] = useState(null) // viewport px of the envelope mouth
  const [fly, setFly] = useState(null) // { x, y, s } — transform that brings the card to the screen centre
  const done = useRef(false)
  const envRef = useRef(null)

  // pointer tilt (desktop nicety; idle only)
  const tx = useMotionValue(0)
  const ty = useMotionValue(0)
  const rX = useSpring(ty, { stiffness: 120, damping: 14 })
  const rY = useSpring(tx, { stiffness: 120, damping: 14 })

  // The opening timeline runs on requestAnimationFrame time (the same clock framer-motion
  // animates on), so on a busy device the steps stay in sync with the animations instead
  // of racing ahead of them like setTimeout would.
  const steps = useRef([])
  const raf = useRef(0)
  const safety = useRef(0)
  const stopTimeline = () => {
    cancelAnimationFrame(raf.current)
    clearTimeout(safety.current)
    steps.current = []
  }
  useEffect(() => stopTimeline, [])

  const later = (ms, fn) => steps.current.push([ms, fn])
  const runTimeline = () => {
    steps.current.sort((a, b) => a[0] - b[0])
    let t0 = null
    const tick = (now) => {
      if (t0 === null) t0 = now
      const el = now - t0
      while (steps.current.length && steps.current[0][0] <= el) steps.current.shift()[1]()
      if (steps.current.length) raf.current = requestAnimationFrame(tick)
    }
    raf.current = requestAnimationFrame(tick)
  }
  const finish = useCallback(() => {
    if (done.current) return
    done.current = true
    stopTimeline()
    open()
  }, [open])

  const start = useCallback(() => {
    if (phase !== 0) return
    setMusicOn(true)
    tx.set(0)
    ty.set(0)
    setPhase(1)
    later(T.flap, () => setPhase(2))
    later(T.flapBehind, () => setFlapBehind(true))
    later(T.card, () => {
      setPhase(3)
      const r = envRef.current?.getBoundingClientRect()
      if (r) {
        const x = r.left + r.width / 2
        const y = r.top + r.height * 0.12
        setBurstAt({ x, y })
        // the global canvas sits under this overlay; these show once the curtains part
        fx.burst(x, y, { kind: 'spark', count: 24, power: 6, colors: ['#f3dc9b', '#ffd166', '#fff3c4'] })
      }
    })
    later(T.zoom, () => {
      const el = envRef.current
      if (el) {
        // layout box (no transforms) of the envelope → where the risen card is on screen
        const r = el.getBoundingClientRect()
        const w = el.offsetWidth
        const h = el.offsetHeight
        const cx = r.left + r.width / 2
        const cy = r.top + r.height / 2 + (CARD_CY - 0.5) * h
        const vw = window.innerWidth
        const vh = window.innerHeight
        const s = Math.max(1, Math.min(1.6, (vw * 0.9) / (w * 0.84), (vh * 0.6) / (h * 0.92)))
        setFly({ x: vw / 2 - cx, y: vh * 0.47 - cy, s })
      }
      setPhase(4)
    })
    later(T.curtain, () => {
      setPhase(5)
      fx.burst(window.innerWidth / 2, window.innerHeight * 0.42, { kind: 'petal', count: 60, power: 10, colors: PETALS })
    })
    runTimeline()
    // open() normally fires when the curtains finish parting; this is a wall-clock safety net
    // (e.g. if the tab is hidden mid-sequence and animation frames stop)
    safety.current = setTimeout(finish, T.done + 2500)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, finish, setMusicOn])

  const skip = (e) => {
    e.stopPropagation()
    setMusicOn(true)
    finish()
  }

  const onKey = (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      start()
    }
  }

  const onMove = (e) => {
    if (phase !== 0 || e.pointerType !== 'mouse') return
    const r = e.currentTarget.getBoundingClientRect()
    tx.set(((e.clientX - r.left) / r.width - 0.5) * 10)
    ty.set(-((e.clientY - r.top) / r.height - 0.5) * 8)
  }
  const onLeave = () => { tx.set(0); ty.set(0) }

  const { groom, bride, date, city, invocation } = WEDDING
  const zoom = phase >= 4
  const away = phase >= 5
  const f = fly || { x: 0, y: 0, s: 1.3 }

  return (
    <AnimatePresence>
      {!opened && (
        <motion.div
          key="envelope"
          className={`envelope${phase ? ' is-opening' : ''}${away ? ' is-away' : ''}`}
          role="dialog"
          aria-modal="true"
          aria-label={`Wedding invitation from ${groom.name} and ${bride.name}`}
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.6, ease: 'easeOut' } }}
        >
          <Defs />

          {/* velvet curtains (split apart at the end) */}
          <motion.div
            className="envelope__curtain envelope__curtain--l"
            animate={away ? { x: '-101%' } : { x: 0 }}
            transition={{ duration: 0.95, ease: [0.7, 0, 0.25, 1] }}
            onAnimationComplete={() => { if (away) finish() }}
            aria-hidden="true"
          >
            <div className="envelope__velvet" />
            <i className="envelope__trim" />
          </motion.div>
          <motion.div className="envelope__curtain envelope__curtain--r" animate={away ? { x: '101%' } : { x: 0 }} transition={{ duration: 0.95, ease: [0.7, 0, 0.25, 1] }} aria-hidden="true">
            <div className="envelope__velvet" />
            <i className="envelope__trim" />
          </motion.div>

          {/* ambient decor */}
          <motion.div className="envelope__decor" animate={{ opacity: away ? 0 : 1 }} transition={{ duration: 0.5 }} aria-hidden="true">
            <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: zoom ? 1.3 : 1 }} transition={{ duration: zoom ? 1 : 2.2, ease: EASE }} className="envelope__mandala-wrap">
              <BgMandala />
            </motion.div>
            <div className="envelope__halo" />
            {SPARKS.map(([x, y, s, d], i) => <Sparkle key={i} x={x} y={y} s={s} d={d} />)}
            <Corner className="envelope__corner envelope__corner--tl" />
            <Corner className="envelope__corner envelope__corner--tr" />
            <Corner className="envelope__corner envelope__corner--bl" />
            <Corner className="envelope__corner envelope__corner--br" />
            <div className="envelope__vignette" />
          </motion.div>

          <button type="button" className="envelope__skip" onClick={skip} aria-label="Skip the intro and open the invitation">
            Skip <span aria-hidden="true">›</span>
          </button>

          <div className="envelope__layout">
            <motion.header
              className="envelope__top"
              initial={{ opacity: 0, y: -24 }}
              animate={{ opacity: zoom ? 0 : 1, y: 0 }}
              transition={{ duration: zoom ? 0.4 : 1.2, ease: EASE, delay: phase ? 0 : 0.2 }}
            >
              <p className="envelope__ganesh" lang="hi">{invocation.ganesh}</p>
              <svg className="envelope__topline" viewBox="0 0 200 12" aria-hidden="true">
                <path d="M4 6h76M120 6h76" stroke="currentColor" strokeWidth=".8" />
                <path d="M100 1l5 5-5 5-5-5z" fill="currentColor" />
                <circle cx="88" cy="6" r="1.5" fill="currentColor" />
                <circle cx="112" cy="6" r="1.5" fill="currentColor" />
              </svg>
            </motion.header>

            {/* the stage = the tap target */}
            <div
              className="envelope__stage"
              role="button"
              tabIndex={phase ? -1 : 0}
              aria-label="Open your invitation"
              aria-disabled={phase ? 'true' : undefined}
              onClick={start}
              onKeyDown={onKey}
              onPointerMove={onMove}
              onPointerLeave={onLeave}
            >
              <motion.div
                className="envelope__float"
                initial={{ opacity: 0, y: 80, scale: 0.86 }}
                animate={phase ? { opacity: 1, y: 0, scale: 1 } : { opacity: 1, y: [0, -7, 0], scale: 1 }}
                transition={
                  phase
                    ? { duration: 0.4 }
                    : { opacity: { duration: 1, delay: 0.5 }, scale: { duration: 1.3, ease: EASE, delay: 0.5 }, y: { duration: 4.2, repeat: Infinity, ease: 'easeInOut', delay: 1.8 } }
                }
              >
                <Temple hide={phase >= 3} />
                <motion.div
                  ref={envRef}
                  className="envelope__env"
                  style={{ rotateX: rX, rotateY: rY, transformPerspective: 1100, originX: 0.5, originY: CARD_CY }}
                  animate={
                    away
                      ? { x: f.x, y: f.y, scale: f.s * 1.45, opacity: 0 }
                      : zoom
                        ? { x: f.x, y: f.y, scale: f.s, opacity: 1 }
                        : { x: 0, y: 0, scale: 1, opacity: 1 }
                  }
                  transition={
                    away
                      ? { duration: 0.85, ease: [0.5, 0, 0.75, 0.4], opacity: { duration: 0.6, delay: 0.25 } }
                      : { duration: 0.75, ease: [0.65, 0, 0.25, 1] }
                  }
                >
                  <Rays on={phase >= 3} />
                  <div className="envelope__shadow" />
                  <motion.div className="envelope__part" animate={{ opacity: zoom ? 0 : 1 }} transition={{ duration: 0.45 }}>
                    <EnvBack />
                  </motion.div>

                  <div className={`envelope__card-clip${zoom ? ' is-free' : ''}`}>
                    <motion.div
                      className="envelope__card"
                      initial={{ y: '0%' }}
                      animate={phase >= 3 ? { y: '-92%' } : { y: '0%' }}
                      transition={{ duration: 0.95, ease: [0.3, 1.25, 0.4, 1] }}
                    >
                      <Card />
                      <motion.div
                        className="envelope__card-sheen"
                        initial={{ x: '-120%' }}
                        animate={phase >= 3 ? { x: '120%' } : { x: '-120%' }}
                        transition={{ duration: 1.2, delay: 0.6, ease: 'easeInOut' }}
                      />
                    </motion.div>
                  </div>

                  <motion.div className="envelope__part envelope__part--pocket" animate={{ opacity: zoom ? 0 : 1 }} transition={{ duration: 0.45 }}>
                    <EnvPocket />
                    <span className="envelope__for script">For You &amp; Family</span>
                  </motion.div>

                  <motion.div
                    className={`envelope__flap${flapBehind ? ' is-behind' : ''}`}
                    animate={{ rotateX: phase >= 2 ? 180 : 0, opacity: zoom ? 0 : 1 }}
                    transition={{ rotateX: { duration: 0.9, ease: [0.45, 0, 0.25, 1] }, opacity: { duration: 0.4 } }}
                  >
                    <FlapFace />
                    <FlapFace inside />
                  </motion.div>

                  <Seal cracked={phase >= 1} gone={phase >= 3} />
                </motion.div>
              </motion.div>
            </div>

            <motion.footer
              className="envelope__bottom"
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: zoom ? 0 : 1, y: 0 }}
              transition={{ duration: zoom ? 0.4 : 1.2, ease: EASE, delay: phase ? 0 : 1.3 }}
            >
              <motion.p
                className="envelope__hint"
                animate={phase ? { opacity: 0, y: 6 } : { opacity: [0.6, 1, 0.6], scale: [0.98, 1.02, 0.98] }}
                transition={phase ? { duration: 0.3 } : { duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M9 11V5.5a1.5 1.5 0 0 1 3 0V11m0-1.5a1.5 1.5 0 0 1 3 0V11m0-.5a1.5 1.5 0 0 1 3 0V15a6 6 0 0 1-6 6h-1.2a5 5 0 0 1-4.1-2.2L4 14.6a1.5 1.5 0 0 1 2.4-1.8L9 15" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                Tap to open your invitation
              </motion.p>
              <p className="envelope__names script">
                <span className="gold-text">{groom.name}</span>
                <span className="envelope__amp gold-text">&amp;</span>
                <span className="gold-text">{bride.name}</span>
              </p>
              <p className="envelope__when">
                {date.day} · {date.month} · {date.year} <span aria-hidden="true">✦</span> {city}
              </p>
            </motion.footer>
          </div>

          {burstAt && <PetalBurst x={burstAt.x} y={burstAt.y} />}
        </motion.div>
      )}
    </AnimatePresence>
  )
}
