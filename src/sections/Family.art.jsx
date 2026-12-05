/* The intertwined family tree for the Family section. Two trunks (one per family) twist together,
   their crowns meet to form a heart. Growth is scroll-linked. All ids are prefixed with "family-". */
import { useRef } from 'react'
import { motion, useScroll, useSpring, useTransform } from 'framer-motion'
import { WEDDING } from '../data/wedding.js'

const mirror = (d) => d.replace(/(-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?)/g, (_, x, y) => `${400 - Number(x)} ${y}`)

/* left-side geometry (groom); the bride side is its mirror image */
/* trunk split at its right-most bulge so the two trunks can weave (over at one crossing, under at the next) */
const TRUNK_A = 'M178 292 C178 262 222 252 220 222'
const TRUNK_B = 'M220 222 C218 196 182 190 182 160'
const LOBE = 'M182 160 C168 132 146 98 170 74 C186 60 200 68 200 84'
const BRANCHES = [
  'M182 162 C160 148 132 142 96 148',
  'M178 150 C160 124 134 108 102 100',
]
const TWIGS = [
  'M140 116 C132 100 128 86 132 66',
  'M128 145 C116 134 104 128 86 127',
  'M122 106 C110 96 100 84 94 68',
  'M160 94 C150 84 146 70 150 56',
]
const ROOTS = 'M178 290 C170 298 156 300 140 302 M180 292 C176 300 170 304 160 308'

/* leaves: [x, y, angle, scale] */
const LEAVES = [
  [150, 147, 200, 1], [130, 145, 165, 1.1], [112, 147, 200, 1], [98, 149, 172, 1.2],
  [110, 131, 215, 1], [92, 127, 185, 1.1],
  [162, 128, 230, 1], [142, 115, 210, 1.1], [122, 106, 220, 1], [104, 101, 188, 1.2],
  [135, 98, 255, 1], [131, 82, 275, 1], [133, 68, 300, 1.1],
  [104, 88, 240, 1], [96, 72, 255, 1.1],
  [154, 108, 245, 1], [152, 84, 280, 1], [151, 60, 285, 1],
  [168, 75, 320, 1], [186, 66, 340, 1],
]
const FLOWERS = [[96, 148], [102, 100], [132, 64], [86, 127], [94, 66], [150, 54]]
const both = (list) => [...list.map((l) => [...l, 'l']), ...list.map(([x, y, a, s]) => [400 - x, y, a == null ? a : 180 - a, s, 'r'])]

const LEAF_D = 'M0 0 C4 -5.5 11 -6.5 17 0 C11 6.5 4 5.5 0 0Z'
const LEAF_COLORS = ['#4f7a28', '#6a9a34', '#3d6420', '#d4a24c']

function Grow({ p, at, len = 0.14, children, x, y }) {
  const s = useTransform(p, [at, at + len], [0, 1])
  return (
    <g transform={`translate(${x} ${y})`}>
      <motion.g style={{ scale: s, opacity: s }}>{children}</motion.g>
    </g>
  )
}

function Stroke({ p, from, to, d, ...rest }) {
  const len = useTransform(p, [from, to], [0, 1])
  const op = useTransform(p, [from, from + 0.02], [0, 1])
  return <motion.path d={d} style={{ pathLength: len, opacity: op }} {...rest} />
}

/* a trunk segment: bark stroke plus a thin highlight so it reads as rounded wood */
function Bark({ p, from, to, d, side }) {
  return (
    <>
      <Stroke p={p} from={from} to={to} d={d} stroke={`url(#family-bark-${side})`} strokeWidth="9" fill="none" strokeLinecap="round" />
      <Stroke p={p} from={from} to={to} d={d} stroke={side === 'l' ? '#c98a5a' : '#d0707a'} strokeOpacity=".45" strokeWidth="2" fill="none" strokeLinecap="round" transform="translate(-1.6 0)" />
    </>
  )
}

function HangingDiya({ x, y, p, at, delay }) {
  return (
    <Grow p={p} at={at} x={x} y={y}>
      <g transform="scale(1.3)">
      <g className="family__hang" style={{ animationDelay: `${delay}s` }}>
        <line x1="0" y1="0" x2="0" y2="30" stroke="#9c7330" strokeWidth=".8" />
        <circle cx="0" cy="22" r="10" fill="url(#family-flameglow)" className="family__glow" />
        <path d="M0 15 C3 19 4 21 4 23 A4 4 0 0 1 -4 23 C-4 21 -3 19 0 15Z" fill="url(#family-flame)" className="family__flame" />
        <path d="M-9 28 H9 C8 34 4 37 0 37 C-4 37 -8 34 -9 28Z" fill="#c2551b" />
        <path d="M-9 28 H9" stroke="#f7b32b" strokeWidth="1.2" />
      </g>
      </g>
    </Grow>
  )
}

export function FamilyTree({ onHeart }) {
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 92%', 'center 66%'] })
  const p = useSpring(scrollYProgress, { stiffness: 60, damping: 20, restDelta: 0.001 })
  const heart = useTransform(p, [0.78, 0.95], [0, 1])
  const groomName = WEDDING.families.groom.surname.split(' ')[0]
  const brideName = WEDDING.families.bride.surname.split(' ')[0]

  return (
    <svg ref={ref} viewBox="20 40 360 276" className="family__tree" role="group" aria-label={`Family tree: the ${groomName} and ${brideName} families joined by a heart`}>
      <defs>
        <linearGradient id="family-bark-l" gradientUnits="userSpaceOnUse" x1="170" y1="300" x2="200" y2="70">
          <stop offset="0" stopColor="#5a2a12" />
          <stop offset="1" stopColor="#8e4a26" />
        </linearGradient>
        <linearGradient id="family-bark-r" gradientUnits="userSpaceOnUse" x1="230" y1="300" x2="200" y2="70">
          <stop offset="0" stopColor="#6d0f22" />
          <stop offset="1" stopColor="#a0452e" />
        </linearGradient>
        <radialGradient id="family-heart" cx="40%" cy="35%" r="70%">
          <stop offset="0" stopColor="#ff7a9c" />
          <stop offset=".6" stopColor="#c1121f" />
          <stop offset="1" stopColor="#6d0f22" />
        </radialGradient>
        <radialGradient id="family-aura" cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#ffe7a3" stopOpacity=".9" />
          <stop offset="1" stopColor="#ffe7a3" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="family-flameglow" cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#ffd36b" stopOpacity=".85" />
          <stop offset="1" stopColor="#ffd36b" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="family-flame" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff6c4" />
          <stop offset=".55" stopColor="#ffb703" />
          <stop offset="1" stopColor="#e85d04" />
        </linearGradient>
      </defs>

      {/* ground */}
      <Stroke p={p} from={0} to={0.15} d="M40 300 Q200 284 360 300" stroke="#d4a24c" strokeWidth="1.2" fill="none" strokeLinecap="round" />
      <Stroke p={p} from={0.02} to={0.15} d="M90 308 Q200 296 310 308" stroke="#d4a24c" strokeWidth=".7" fill="none" strokeDasharray="2 4" strokeLinecap="round" />

      {/* glow behind the heart */}
      <motion.circle cx="200" cy="126" r="70" fill="url(#family-aura)" style={{ opacity: heart }} />

      {/* LEFT (groom) canopy */}
      <g className="family__canopy family__canopy--l">
        <g fill="none" stroke="url(#family-bark-l)" strokeLinecap="round">
          <Stroke p={p} from={0.05} to={0.3} d={ROOTS} strokeWidth="2.2" />
          <Stroke p={p} from={0.25} to={0.55} d={LOBE} strokeWidth="5" />
          {BRANCHES.map((d) => <Stroke key={d} p={p} from={0.28} to={0.55} d={d} strokeWidth="3.6" />)}
          {TWIGS.map((d) => <Stroke key={d} p={p} from={0.42} to={0.66} d={d} strokeWidth="1.8" />)}
        </g>
      </g>
      {/* RIGHT (bride) canopy */}
      <g className="family__canopy family__canopy--r">
        <g fill="none" stroke="url(#family-bark-r)" strokeLinecap="round">
          <Stroke p={p} from={0.05} to={0.3} d={mirror(ROOTS)} strokeWidth="2.2" />
          <Stroke p={p} from={0.25} to={0.55} d={mirror(LOBE)} strokeWidth="5" />
          {BRANCHES.map((d) => <Stroke key={d} p={p} from={0.28} to={0.55} d={mirror(d)} strokeWidth="3.6" />)}
          {TWIGS.map((d) => <Stroke key={d} p={p} from={0.42} to={0.66} d={mirror(d)} strokeWidth="1.8" />)}
        </g>
      </g>

      {/* the two trunks — woven: bride's over the groom's at the top crossing, groom's over at the bottom */}
      <Bark p={p} from={0} to={0.15} d={mirror(TRUNK_A)} side="r" />
      <Bark p={p} from={0} to={0.15} d={TRUNK_A} side="l" />
      <Bark p={p} from={0.15} to={0.3} d={TRUNK_B} side="l" />
      <Bark p={p} from={0.15} to={0.3} d={mirror(TRUNK_B)} side="r" />
      {/* sacred thread (kalava) tying the trunks */}
      <Grow p={p} at={0.3} x={200} y={258}>
        <path d="M-12 -4 Q0 4 12 -4 M-12 2 Q0 10 12 2" stroke="#c1121f" strokeWidth="2" fill="none" strokeLinecap="round" />
        <path d="M-12 -1 Q0 7 12 -1" stroke="#f7b32b" strokeWidth="1" fill="none" strokeDasharray="2 2" />
      </Grow>

      {/* leaves + flowers */}
      {both(LEAVES).map(([x, y, a, s, side], i) => (
        <Grow key={`lf${i}`} p={p} at={0.45 + ((i % 20) / 20) * 0.32} len={0.1} x={x} y={y}>
          <g className={`family__leaf family__leaf--${side}`} style={{ animationDelay: `${(i % 7) * -0.6}s` }}>
            <path d={LEAF_D} transform={`rotate(${a}) scale(${s})`} fill={LEAF_COLORS[i % 4 === 3 && i % 3 === 0 ? 3 : i % 3]} />
          </g>
        </Grow>
      ))}
      {both(FLOWERS).map(([x, y], i) => (
        <Grow key={`fl${i}`} p={p} at={0.66 + (i % 6) * 0.035} len={0.1} x={x} y={y}>
          <g className="family__flower">
            {Array.from({ length: 8 }).map((_, k) => (
              <ellipse key={k} cx="0" cy="-4.2" rx="2.6" ry="4.2" fill={i % 2 ? '#f28c28' : '#f7b32b'} transform={`rotate(${k * 45})`} />
            ))}
            <circle r="2.6" fill={i % 2 ? '#c1121f' : '#e85d04'} />
          </g>
        </Grow>
      ))}

      {/* hanging diyas */}
      <HangingDiya p={p} at={0.8} x={116} y={146} delay={0} />
      <HangingDiya p={p} at={0.84} x={284} y={146} delay={-1.3} />

      {/* the heart where the two families meet */}
      <motion.g style={{ scale: heart, opacity: heart }}>
        <g
          className="family__heart"
          onClick={onHeart}
          role="button"
          tabIndex={0}
          aria-label="Shower blessings"
          onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && onHeart?.(e)}
        >
          <circle cx="200" cy="128" r="26" fill="transparent" />
          <path
            d="M200 146 C186 136 176 128 176 117 C176 109 182 104 189 104 C194 104 198 107 200 111 C202 107 206 104 211 104 C218 104 224 109 224 117 C224 128 214 136 200 146Z"
            fill="url(#family-heart)" stroke="#f3dc9b" strokeWidth="1.4"
          />
          <path d="M186 112 C188 109 191 108 194 109" stroke="#fff" strokeOpacity=".7" strokeWidth="1.6" fill="none" strokeLinecap="round" />
        </g>
      </motion.g>

      {/* family names at the roots */}
      <Grow p={p} at={0.12} x={104} y={290}>
        <text className="family__root-name" textAnchor="middle">{groomName}</text>
      </Grow>
      <Grow p={p} at={0.12} x={296} y={290}>
        <text className="family__root-name" textAnchor="middle">{brideName}</text>
      </Grow>
    </svg>
  )
}
