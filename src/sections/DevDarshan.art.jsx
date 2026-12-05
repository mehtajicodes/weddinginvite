/* Dev Darshan — inline SVG artwork + tiny WebAudio instruments.
   Every gradient / filter id is prefixed with "devdarshan-". */
import { useEffect, useRef } from 'react'
import { motion, useAnimationControls } from 'framer-motion'
import { fx } from '../lib/fx.js'

/* ── Audio ─────────────────────────────────────────────────────────────────── */
let actx = null
function audio() {
  try {
    if (!actx) {
      const C = window.AudioContext || window.webkitAudioContext
      if (!C) return null
      actx = new C()
    }
    if (actx.state === 'suspended') actx.resume()
    return actx
  } catch {
    return null
  }
}

/* Temple-bell "ding": inharmonic decaying sine partials + a slight beat. */
export function playBell(f = 660) {
  const a = audio()
  if (!a) return
  const t = a.currentTime + 0.01
  const out = a.createGain()
  out.gain.value = 0.55
  out.connect(a.destination)
  const partials = [
    [0.5, 0.18, 3.8],
    [1, 1, 3.4],
    [1.004, 0.45, 3.0],
    [2.76, 0.42, 2.0],
    [5.4, 0.22, 1.1],
    [8.93, 0.1, 0.6],
  ]
  for (const [r, g, d] of partials) {
    const o = a.createOscillator()
    const gn = a.createGain()
    o.type = 'sine'
    o.frequency.value = f * r
    gn.gain.setValueAtTime(0.0001, t)
    gn.gain.exponentialRampToValueAtTime(g * 0.28, t + 0.006)
    gn.gain.exponentialRampToValueAtTime(0.0001, t + d)
    o.connect(gn).connect(out)
    o.start(t)
    o.stop(t + d + 0.05)
  }
}

/* Shankh (conch): a breathy swelling drone with vibrato. */
export function playConch() {
  const a = audio()
  if (!a) return
  const t = a.currentTime + 0.01
  const lp = a.createBiquadFilter()
  lp.type = 'lowpass'
  lp.frequency.setValueAtTime(500, t)
  lp.frequency.linearRampToValueAtTime(1400, t + 0.5)
  lp.frequency.linearRampToValueAtTime(700, t + 2)
  const out = a.createGain()
  out.gain.setValueAtTime(0.0001, t)
  out.gain.exponentialRampToValueAtTime(0.16, t + 0.35)
  out.gain.setValueAtTime(0.16, t + 1.3)
  out.gain.exponentialRampToValueAtTime(0.0001, t + 2.2)
  lp.connect(out).connect(a.destination)
  const lfo = a.createOscillator()
  const lfoG = a.createGain()
  lfo.frequency.value = 5.2
  lfoG.gain.value = 3
  lfo.connect(lfoG)
  for (const [f, type] of [[233, 'sawtooth'], [466.6, 'triangle'], [116.5, 'sine']]) {
    const o = a.createOscillator()
    o.type = type
    o.frequency.setValueAtTime(f * 0.94, t)
    o.frequency.linearRampToValueAtTime(f, t + 0.3)
    lfoG.connect(o.frequency)
    o.connect(lp)
    o.start(t)
    o.stop(t + 2.3)
  }
  lfo.start(t)
  lfo.stop(t + 2.3)
}

/* ── Shared gradients (one hidden <svg>, referenced by every drawing) ─────── */
export function DevDefs() {
  return (
    <svg className="devdarshan__defs" width="0" height="0" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="devdarshan-brass" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#6b420c" />
          <stop offset=".22" stopColor="#c9922f" />
          <stop offset=".42" stopColor="#fff0b3" />
          <stop offset=".58" stopColor="#e2b04c" />
          <stop offset="1" stopColor="#5c3608" />
        </linearGradient>
        <linearGradient id="devdarshan-brass-d" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#4d2e06" />
          <stop offset=".45" stopColor="#d6a245" />
          <stop offset=".6" stopColor="#f4d27c" />
          <stop offset="1" stopColor="#4d2e06" />
        </linearGradient>
        <radialGradient id="devdarshan-sun" cx="50%" cy="45%" r="55%">
          <stop offset="0" stopColor="#fffbe8" />
          <stop offset=".45" stopColor="#ffe08a" />
          <stop offset=".8" stopColor="#ffb347" />
          <stop offset="1" stopColor="#ec7a1c" />
        </radialGradient>
        <radialGradient id="devdarshan-halo" cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#ffe6a3" stopOpacity=".95" />
          <stop offset=".55" stopColor="#ffc76b" stopOpacity=".35" />
          <stop offset="1" stopColor="#ffb347" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="devdarshan-ray" cx="0" cy="0" r="100" gradientUnits="userSpaceOnUse">
          <stop offset=".3" stopColor="#ffe9a8" stopOpacity=".75" />
          <stop offset="1" stopColor="#ffd27a" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="devdarshan-flame" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fffbe0" />
          <stop offset=".45" stopColor="#ffc93d" />
          <stop offset="1" stopColor="#f05a0c" />
        </linearGradient>
        <radialGradient id="devdarshan-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#ffe08a" stopOpacity=".95" />
          <stop offset=".5" stopColor="#ffb347" stopOpacity=".35" />
          <stop offset="1" stopColor="#ffb347" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="devdarshan-conch" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fffdf6" />
          <stop offset=".6" stopColor="#f1e3c8" />
          <stop offset="1" stopColor="#c7ab82" />
        </linearGradient>
        <radialGradient id="devdarshan-plate" cx="50%" cy="40%" r="60%">
          <stop offset="0" stopColor="#fff3c2" />
          <stop offset=".55" stopColor="#e6b552" />
          <stop offset="1" stopColor="#8a5a14" />
        </radialGradient>
        <linearGradient id="devdarshan-niche" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#4a0814" />
          <stop offset="1" stopColor="#24030a" />
        </linearGradient>
        <linearGradient id="devdarshan-wood" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#d9a245" />
          <stop offset="1" stopColor="#7a4f12" />
        </linearGradient>
      </defs>
    </svg>
  )
}

/* ── Temple bell (ghanta) — a button that swings, rings and sparks ────────── */
export function Bell({ chain = 40, scale = 1, pitch = 660, idx = 0, className = '' }) {
  const swing = useAnimationControls()
  const clap = useAnimationControls()
  const token = useRef(0)
  const alive = useRef(true)
  const amp = 2 + chain / 40

  const idle = () =>
    swing.start({
      rotate: [-amp, amp],
      transition: { duration: 2.4 + (idx % 3) * 0.5, repeat: Infinity, repeatType: 'mirror', ease: 'easeInOut', delay: idx * 0.13 },
    })

  useEffect(() => {
    alive.current = true
    idle()
    return () => {
      alive.current = false
      swing.stop()
      clap.stop()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const ring = async (e) => {
    const r = e.currentTarget.getBoundingClientRect()
    playBell(pitch)
    fx.burst(r.left + r.width / 2, r.bottom - 18 * scale, { kind: 'spark', colors: ['#ffe08a', '#fff4c8', '#f7b32b', '#ffd36b'], count: 26, power: 5 })
    const my = ++token.current
    clap.start({ rotate: [0, -38, 30, -22, 14, -8, 0], transition: { duration: 1.5, ease: 'easeOut' } })
    await swing.start({ rotate: [null, 28, -22, 15, -10, 6, -3, 0], transition: { duration: 2.6, ease: 'easeOut' } })
    if (alive.current && token.current === my) idle()
  }

  const H = chain + 88
  const links = Math.floor(chain / 7)
  return (
    <motion.button
      type="button"
      className={`devdarshan__bell ${className}`}
      style={{ originX: 0.5, originY: 0, '--s': scale, '--h': H / 60 }}
      animate={swing}
      onClick={ring}
      aria-label={`Ring temple bell ${idx + 1}`}
    >
      <svg viewBox={`0 0 60 ${H}`} width={60 * scale} height={H * scale} aria-hidden="true">
        {Array.from({ length: links }).map((_, i) => (
          <ellipse key={i} cx="30" cy={i * 7 + 3.5} rx={i % 2 ? 1.2 : 2.6} ry="4" fill="none" stroke="url(#devdarshan-brass-d)" strokeWidth="1.8" />
        ))}
        <rect x="27" y={chain * 0.28} width="6" height="5" rx="1.5" fill="#c1121f" />
        <path d={`M33 ${chain * 0.28 + 4} l3 9 l-2 0z`} fill="#c1121f" />
        <g transform={`translate(0 ${chain})`}>
          <motion.g animate={clap} style={{ originX: 0.5, originY: 0 }}>
            <line x1="30" y1="58" x2="30" y2="78" stroke="#5c3608" strokeWidth="2" />
            <circle cx="30" cy="81" r="4.6" fill="url(#devdarshan-brass-d)" />
          </motion.g>
          <circle cx="30" cy="3.5" r="3.6" fill="none" stroke="url(#devdarshan-brass-d)" strokeWidth="2.2" />
          <path d="M25 16C25 10 27 7.5 30 7.5S35 10 35 16Z" fill="url(#devdarshan-brass)" />
          <rect x="21" y="15" width="18" height="5" rx="2" fill="url(#devdarshan-brass-d)" />
          <path d="M30 19C19 19 16 28 15.5 42C15 54 12 62 6 68H54C48 62 45 54 44.5 42C44 28 41 19 30 19Z" fill="url(#devdarshan-brass)" stroke="#5c3608" strokeWidth=".8" />
          <path d="M16.6 33Q30 37 43.4 33M15.8 49Q30 53 44.2 49" stroke="#7a4f12" strokeWidth="1.2" fill="none" />
          {[20.5, 25.2, 30, 34.8, 39.5].map((x) => <circle key={x} cx={x} cy="41.5" r="1.1" fill="#7a4f12" />)}
          <path d="M23 24C19.5 34 19 50 15.5 62" stroke="#fff6d0" strokeOpacity=".6" strokeWidth="2.2" strokeLinecap="round" fill="none" />
          <path d="M3 66Q30 74 57 66V71Q30 79 3 71Z" fill="url(#devdarshan-brass-d)" stroke="#5c3608" strokeWidth=".6" />
        </g>
      </svg>
    </motion.button>
  )
}

/* ── Glowing ॐ / Shri Ram sun emblem ──────────────────────────────────────── */
export function Emblem({ om = 'ॐ', name = 'श्री राम' }) {
  return (
    <div className="devdarshan__emblem">
      <svg viewBox="-100 -100 200 200" aria-hidden="true">
        <motion.g animate={{ rotate: 360 }} transition={{ duration: 90, repeat: Infinity, ease: 'linear' }}>
          {Array.from({ length: 24 }).map((_, i) => (
            <path key={i} d={i % 2 ? 'M0 0L-4 -86L4 -86Z' : 'M0 0L-7 -99L7 -99Z'} fill="url(#devdarshan-ray)" transform={`rotate(${i * 15})`} />
          ))}
        </motion.g>
        <motion.circle
          r="78"
          fill="url(#devdarshan-halo)"
          animate={{ scale: [0.92, 1.1, 0.92], opacity: [0.7, 1, 0.7] }}
          transition={{ duration: 3.6, repeat: Infinity, ease: 'easeInOut' }}
        />
        <motion.g animate={{ rotate: -360 }} transition={{ duration: 140, repeat: Infinity, ease: 'linear' }}>
          {Array.from({ length: 16 }).map((_, i) => (
            <path key={i} d="M0 -58C6 -64 6 -72 0 -78C-6 -72 -6 -64 0 -58Z" fill="#ffd77a" stroke="#b5671c" strokeWidth=".8" transform={`rotate(${i * 22.5})`} />
          ))}
        </motion.g>
        <circle r="58" fill="url(#devdarshan-sun)" stroke="#c98a2b" strokeWidth="2" />
        <circle r="51" fill="none" stroke="#c97a22" strokeWidth=".8" strokeDasharray="1.5 3.5" />
        <circle r="46" fill="none" stroke="#e7a64b" strokeOpacity=".7" strokeWidth=".6" />
      </svg>
      <span className="devdarshan__om" lang="hi">{om}</span>
      <span className="devdarshan__shri" lang="hi">{name}</span>
    </div>
  )
}

/* ── Ram Mandir–inspired silhouette with lit arches and a waving flag ─────── */
export function Temple() {
  const domes = [
    [70, 22, 92],
    [112, 26, 80],
    [288, 26, 80],
    [330, 22, 92],
  ]
  const arches = [92, 116, 140, 164, 236, 260, 284, 308]
  return (
    <svg className="devdarshan__temple" viewBox="0 0 400 186" aria-hidden="true">
      {/* distant Ayodhya skyline for depth */}
      <g fill="#7a1a1c" fillOpacity=".45">
        <path d="M0 120C20 112 30 96 40 92C50 96 56 108 62 118V130H0Z" />
        <path d="M338 118C344 106 352 94 362 90C372 94 382 110 400 116V130H338Z" />
        <path d="M18 124V100l6-8 6 8v24ZM372 124V98l6-8 6 8v26Z" />
      </g>
      <g fill="#4f0b19">
        {domes.map(([x, w, top]) => (
          <g key={x}>
            <path d={`M${x - w} 112C${x - w + 2} ${top + 16} ${x - 10} ${top + 2} ${x} ${top}C${x + 10} ${top + 2} ${x + w - 2} ${top + 16} ${x + w} 112Z`} />
            <circle cx={x} cy={top - 3} r="3" />
            <path d={`M${x} ${top - 6}V${top - 14}`} stroke="#4a0816" strokeWidth="1.2" />
          </g>
        ))}
        <path d="M150 112V88C152 64 172 40 184 30H216C228 40 248 64 250 88V112Z" />
        <path d="M162 112V74C166 50 186 28 200 18C214 28 234 50 238 74V112Z" />
        <ellipse cx="200" cy="17" rx="9" ry="3.4" />
        <circle cx="200" cy="11" r="3.6" />
        <rect x="32" y="110" width="336" height="44" rx="2" />
        <rect x="18" y="152" width="364" height="8" />
        <rect x="6" y="160" width="388" height="10" />
      </g>
      <path d="M200 10V-2" stroke="#4a0816" strokeWidth="1.4" />
      <path className="devdarshan__flag" fill="#ff7a1a" d="M200 -1C208 -3 214 2 226 1L200 9Z" />
      <g stroke="#ffcf8a" strokeOpacity=".35" strokeWidth="1" fill="none">
        <path d="M200 22C192 40 184 60 180 110M200 22C208 40 216 60 220 110M200 22V110" />
        <path d="M32 120H368" />
      </g>
      {/* shikhara tiers + mandapa domes' ribbing for carved detail */}
      <g stroke="#ffcf8a" strokeOpacity=".2" strokeWidth=".8" fill="none">
        <path d="M181 46Q200 40 219 46M170 66Q200 58 230 66M162 88Q200 79 238 88M155 104Q200 96 245 104" />
        {domes.map(([x, w, top]) => <path key={x} d={`M${x - w * 0.62} 108Q${x} ${top + 14} ${x + w * 0.62} 108`} />)}
      </g>
      <circle cx="200" cy="66" r="4.2" fill="#ffcf6b" className="devdarshan__lamp devdarshan__lamp--2" />
      {arches.map((x, i) => (
        <path
          key={x}
          className={`devdarshan__lamp devdarshan__lamp--${i % 3}`}
          d={`M${x - 6} 148V132a6 6 0 0 1 12 0V148Z`}
          fill="#ffcf6b"
        />
      ))}
      <path className="devdarshan__lamp devdarshan__lamp--1" d="M190 148V128a10 10 0 0 1 20 0V148Z" fill="#ffe2a0" />
      {/* pillars + kangura cornice */}
      <g stroke="#ffcf8a" strokeOpacity=".28" strokeWidth="1.2">
        {[80, 104, 128, 152, 176, 224, 248, 272, 296, 320].map((x) => <path key={x} d={`M${x} 126V150`} />)}
      </g>
      <path d={Array.from({ length: 42 }).map((_, i) => `M${34 + i * 8} 110l4 -5 4 5`).join('')} fill="#4f0b19" />
      {/* Saryu shimmer */}
      <g className="devdarshan__river" stroke="#ffd98a" strokeLinecap="round">
        <path d="M30 177H120M160 177H230M270 177H370" strokeWidth="1.4" strokeOpacity=".5" strokeDasharray="14 8" />
        <path d="M60 183H150M190 183H300" strokeWidth="1" strokeOpacity=".35" strokeDasharray="10 10" />
      </g>
    </svg>
  )
}

/* ── Altar: niche with Kodanda (bow & arrow), circling aarti thaal, shankh, incense ── */
const ORBIT = (() => {
  const n = 24
  const xs = []
  const ys = []
  const rs = []
  for (let i = 0; i <= n; i++) {
    const t = (i / n) * Math.PI * 2 + Math.PI / 2
    xs.push(+(Math.cos(t) * 46).toFixed(2))
    ys.push(+(Math.sin(t) * 26).toFixed(2))
    rs.push(+(Math.cos(t) * -6).toFixed(2))
  }
  return { x: xs, y: ys, rotate: rs }
})()

function Thaal() {
  return (
    <g>
      <circle cx="0" cy="-22" r="46" fill="url(#devdarshan-glow)" className="devdarshan__thaal-glow" />
      <ellipse cx="0" cy="18" rx="60" ry="10" fill="#1d0207" opacity=".35" />
      <ellipse cx="0" cy="8" rx="62" ry="17" fill="url(#devdarshan-brass-d)" />
      <ellipse cx="0" cy="5" rx="62" ry="16" fill="url(#devdarshan-plate)" stroke="#8a5a14" strokeWidth="1" />
      <ellipse cx="0" cy="5" rx="52" ry="12" fill="none" stroke="#9c6a1c" strokeWidth=".9" strokeDasharray="2 3" />
      {/* kumkum & haldi katoris */}
      <ellipse cx="-30" cy="4" rx="10" ry="4.5" fill="url(#devdarshan-brass-d)" />
      <path d="M-38 3Q-30 -6 -22 3Z" fill="#c1121f" />
      <ellipse cx="30" cy="4" rx="10" ry="4.5" fill="url(#devdarshan-brass-d)" />
      <path d="M22 3Q30 -6 38 3Z" fill="#f7c600" />
      {/* flowers */}
      {[[-50, 8, '#f7b32b'], [-44, 13, '#f28c28'], [48, 9, '#f28c28'], [42, 14, '#f7b32b'], [-14, 13, '#e75480'], [14, 14, '#e75480']].map(([x, y, c], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r="4.6" fill={c} />
          <circle cx={x} cy={y} r="2" fill="#b4470e" opacity=".6" />
        </g>
      ))}
      {/* brass diya */}
      <path d="M-14 -2H14C12 6 6 9 0 9S-12 6 -14 -2Z" fill="url(#devdarshan-brass)" stroke="#6b420c" strokeWidth=".7" />
      <rect x="-3" y="-6" width="6" height="5" fill="#8a5a14" />
      <motion.path
        d="M0 -30C5 -22 7 -17 7 -13A7 7 0 0 1 -7 -13C-7 -17 -5 -22 0 -30Z"
        fill="url(#devdarshan-flame)"
        style={{ originX: 0.5, originY: 1 }}
        animate={{ scaleY: [1, 1.18, 0.92, 1.1, 1], scaleX: [1, 0.92, 1.05, 0.95, 1], rotate: [-3, 3, -2, 2, -3] }}
        transition={{ duration: 1.2, repeat: Infinity, ease: 'easeInOut' }}
      />
      <path d="M0 -20C2 -16 3 -14 3 -12A3 3 0 0 1 -3 -12C-3 -14 -2 -16 0 -20Z" fill="#fff" opacity=".85" />
    </g>
  )
}

export function Altar({ trail }) {
  const conch = (e) => {
    playConch()
    const r = e.currentTarget.getBoundingClientRect()
    fx.burst(r.left + r.width * 0.3, r.top + r.height / 2, { kind: 'petal', colors: ['#f7b32b', '#f28c28', '#fff1d6', '#e75480'], count: 30, power: 6, angle: -Math.PI / 2 - 0.6, spread: 1.4 })
  }
  const thaal = (e) => {
    const r = e.currentTarget.getBoundingClientRect()
    playBell(1320)
    fx.burst(r.left + r.width / 2, r.top + r.height * 0.3, { kind: 'petal', colors: ['#f7b32b', '#f28c28', '#e75480', '#ffd166'], count: 36, power: 7 })
  }
  const key = (fn) => (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      fn(e)
    }
  }
  return (
    <svg className="devdarshan__altar" viewBox="0 0 360 300" role="group" aria-label="An aarti thaal circling before Prabhu Shri Ram's bow, with a conch and incense">
      {/* carved niche */}
      <path d="M84 254V122C84 72 128 40 180 28C232 40 276 72 276 122V254Z" fill="url(#devdarshan-niche)" stroke="#d4a24c" strokeWidth="2.2" />
      <path d="M96 254V126C96 82 134 54 180 42C226 54 264 82 264 126V254" fill="none" stroke="#d4a24c" strokeOpacity=".55" strokeWidth="1" strokeDasharray="2 4" />
      <path d="M180 18l6 10h-12z" fill="#d4a24c" />
      <circle cx="180" cy="14" r="4" fill="#f7b32b" />
      {/* Kodanda — Shri Ram's bow & arrow — glowing inside */}
      <motion.circle cx="180" cy="122" r="62" fill="url(#devdarshan-glow)" animate={{ opacity: [0.45, 0.85, 0.45] }} transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }} />
      <g stroke="#f3c766" strokeLinecap="round" fill="none">
        <path d="M168 70C214 92 214 152 168 174" strokeWidth="5" />
        <path d="M168 70C210 92 210 152 168 174" stroke="#fff1b8" strokeWidth="1.2" />
        <path d="M168 70V174" strokeWidth="1" />
        <path d="M140 122H222" strokeWidth="2.4" />
        <path d="M216 116l10 6-10 6" strokeWidth="2.4" strokeLinejoin="round" />
        <path d="M140 122l-6 -6M140 122l-6 6M146 122l-6 -6M146 122l-6 6" strokeWidth="1.6" />
      </g>
      <text x="180" y="218" textAnchor="middle" className="devdarshan__altar-ram" lang="hi">राम</text>
      {/* orbit trail, drawn by scroll */}
      <motion.ellipse cx="180" cy="176" rx="46" ry="26" fill="none" stroke="#ffd77a" strokeOpacity=".7" strokeWidth="1.4" strokeDasharray="1 5" strokeLinecap="round" style={{ pathLength: trail }} />
      {/* chowki */}
      <path d="M54 252H306L298 264H62Z" fill="url(#devdarshan-wood)" />
      <path d="M66 264h10v20h-10zM284 264h10v20h-10z" fill="#7a4f12" />
      <path d="M62 258H298" stroke="#fff0b3" strokeOpacity=".5" strokeWidth="1" />
      {/* rangoli dots */}
      {Array.from({ length: 11 }).map((_, i) => (
        <circle key={i} cx={80 + i * 20} cy="292" r="2.2" fill={['#f7b32b', '#e75480', '#fff1d6'][i % 3]} />
      ))}
      {/* incense stand + smoke */}
      <g transform="translate(300 252)">
        <path d="M-12 0H12L8 -10H-8Z" fill="url(#devdarshan-brass)" />
        <line x1="-3" y1="-10" x2="-9" y2="-92" stroke="#5a2a14" strokeWidth="1.6" />
        <line x1="3" y1="-10" x2="7" y2="-84" stroke="#5a2a14" strokeWidth="1.6" />
        <circle cx="-9" cy="-92" r="1.6" fill="#ff7a1a" className="devdarshan__ember" />
        <circle cx="7" cy="-84" r="1.6" fill="#ff7a1a" className="devdarshan__ember devdarshan__ember--2" />
        <g fill="none" stroke="#fff3e0" strokeLinecap="round">
          <path className="devdarshan__smoke" d="M-9 -94C-16 -110 -2 -122 -10 -138C-18 -152 -4 -164 -12 -180" strokeWidth="2.2" />
          <path className="devdarshan__smoke devdarshan__smoke--2" d="M7 -86C14 -102 0 -116 8 -132C16 -148 2 -160 10 -176" strokeWidth="1.8" />
          <path className="devdarshan__smoke devdarshan__smoke--3" d="M-1 -92C-8 -106 6 -118 -2 -134C-10 -150 6 -162 -2 -178" strokeWidth="1.5" />
        </g>
      </g>
      {/* shankh on its stand — tap to blow */}
      <g className="devdarshan__tap" role="button" tabIndex={0} aria-label="Blow the shankh" onClick={conch} onKeyDown={key(conch)}>
        <rect x="6" y="196" width="96" height="62" rx="10" fill="transparent" />
        <path d="M28 252H80L74 244H34Z" fill="url(#devdarshan-brass)" />
        <motion.g animate={{ rotate: [-2, 2, -2] }} transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }} style={{ originX: 0.5, originY: 1 }}>
          {/* body: siphonal canal (left) → bulbous whorl → pointed spire (right) */}
          <path d="M10 232C22 226 34 216 48 208C62 200 80 198 92 204L104 206L118 214L104 220C102 232 92 242 72 244C50 246 30 242 10 232Z" fill="url(#devdarshan-conch)" stroke="#9f7f52" strokeWidth="1" />
          {/* knobs on the shoulder */}
          {[[54, 205], [64, 201.5], [74, 200], [84, 200.5]].map(([x, y]) => (
            <path key={x} d={`M${x - 4} ${y + 2}Q${x} ${y - 5} ${x + 4} ${y + 2}`} fill="#fffaf0" stroke="#b49468" strokeWidth=".8" />
          ))}
          {/* spiral of the spire */}
          <path d="M92 204C96 212 100 218 104 220M100 205C102 211 106 215 110 217M107 208C108 211 111 214 114 215" stroke="#a88a5e" strokeWidth="1" fill="none" />
          {/* aperture (lip) */}
          <path d="M20 234C36 228 62 226 90 230C78 240 46 242 20 234Z" fill="#f2a99a" />
          <path d="M26 234C44 231 64 230 84 232" stroke="#fff" strokeOpacity=".7" strokeWidth="1" fill="none" />
          {/* gold cap on the tip */}
          <path d="M14 229L4 228L8 236Z" fill="#d4a24c" stroke="#8a5a14" strokeWidth=".6" />
          <path d="M38 214C54 206 70 204 86 205" stroke="#fff" strokeOpacity=".85" strokeWidth="1.8" fill="none" strokeLinecap="round" />
          {[[44, 222], [60, 218], [76, 218]].map(([x, y]) => <path key={x} d={`M${x} ${y}q4 -6 0 -10`} stroke="#c9ad83" strokeWidth=".8" fill="none" />)}
        </motion.g>
      </g>
      {/* the aarti thaal, circling clockwise — tap for petals */}
      <g transform="translate(180 176)">
        <motion.g animate={ORBIT} transition={{ duration: 7, repeat: Infinity, ease: 'linear' }}>
          <g className="devdarshan__tap" role="button" tabIndex={0} aria-label="Offer aarti" onClick={thaal} onKeyDown={key(thaal)}>
            <rect x="-64" y="-40" width="128" height="64" rx="12" fill="transparent" />
            <Thaal />
          </g>
        </motion.g>
      </g>
    </svg>
  )
}

/* ── Falling petals (pure CSS, a dozen nodes) ─────────────────────────────── */
const PETALS = [
  [6, 0, 14, '#f7b32b'], [18, 4.5, 17, '#e75480'], [29, 8, 13, '#f28c28'], [41, 2, 19, '#fff1d6'],
  [52, 10, 15, '#f7b32b'], [63, 6, 18, '#e75480'], [74, 1, 14, '#f28c28'], [85, 9, 16, '#f7b32b'],
  [94, 3.5, 20, '#fff1d6'], [36, 12, 17, '#f28c28'], [70, 13.5, 15, '#e75480'],
]
export function Petals() {
  return (
    <div className="devdarshan__petals" aria-hidden="true">
      {PETALS.map(([left, delay, dur, color], i) => (
        <span key={i} className="devdarshan__petal-lane" style={{ left: `${left}%`, animationDelay: `-${delay}s`, animationDuration: `${dur}s` }}>
          <i style={{ background: color, animationDelay: `-${delay}s` }} />
        </span>
      ))}
    </div>
  )
}
