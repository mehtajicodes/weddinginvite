/* Mehendi section artwork — all original inline SVG.
   HennaHand: palm outline whose henna pattern draws itself from a scroll MotionValue (0→1).
   Jhoola: floral swing with two parakeets. Tassel / Booti: small decorative pieces. */
import { motion, useTransform } from 'framer-motion'

const r1 = (n) => Math.round(n * 10) / 10
const polar = (cx, cy, r, deg) => {
  const a = ((deg - 90) * Math.PI) / 180
  return [r1(cx + r * Math.cos(a)), r1(cy + r * Math.sin(a))]
}
const pt = (p) => `${p[0]} ${p[1]}`

/* ── Hand geometry (viewBox 0 0 300 500) ─────────────────────────────────── */
const HAND =
  'M114 500C110 440 100 392 88 362C70 344 52 318 42 290C34 268 32 250 42 240' +
  'A16 16 0 0 1 68 248C76 266 86 284 100 296C94 268 88 236 86 206' +
  'L77 92A19 19 0 0 1 115 88L122 198Q124 206 127 198' +
  'L128 60A20 20 0 0 1 168 60L167 196Q169 204 172 197' +
  'L176 84A18 18 0 0 1 212 86L208 210Q211 218 214 212' +
  'L226 146A15 15 0 0 1 255 150L244 258' +
  'C240 300 238 340 222 372C206 400 194 430 192 500Z'

/* finger axes: tip centre → base centre, width */
const FINGERS = [
  { tip: [52, 252], base: [86, 318], w: 28, k: 'thumb' },
  { tip: [96, 89], base: [104, 200], w: 37, k: 'index' },
  { tip: [148, 60], base: [147, 198], w: 40, k: 'middle' },
  { tip: [194, 85], base: [190, 206], w: 36, k: 'ring' },
  { tip: [240, 149], base: [229, 242], w: 29, k: 'pinky' },
]

const C = [165, 318] // palm mandala centre

function mandalaPaths() {
  const [cx, cy] = C
  const petals = []
  const veins = []
  for (let k = 0; k < 8; k++) {
    const a = k * 45
    const b1 = polar(cx, cy, 12, a - 20), b2 = polar(cx, cy, 12, a + 20)
    const c1 = polar(cx, cy, 25, a - 24), c2 = polar(cx, cy, 25, a + 24)
    const tip = polar(cx, cy, 29, a)
    petals.push(`M${pt(b1)}Q${pt(c1)} ${pt(tip)}Q${pt(c2)} ${pt(b2)}`)
    veins.push(`M${pt(polar(cx, cy, 14, a))}L${pt(polar(cx, cy, 23, a))}`)
  }
  const lobes = (rIn, rCtrl, n, off = 0) => {
    let d = ''
    for (let k = 0; k < n; k++) {
      const a = (k * 360) / n + off
      const s = polar(cx, cy, rIn, a - 180 / n), e = polar(cx, cy, rIn, a + 180 / n)
      d += `${k ? 'L' : 'M'}${pt(s)}Q${pt(polar(cx, cy, rCtrl, a))} ${pt(e)}`
    }
    return d + 'Z'
  }
  const spikes = []
  for (let k = 0; k < 12; k++) {
    const a = k * 30 + 15
    const l = polar(cx, cy, 46, a - 5), r = polar(cx, cy, 46, a + 5), t = polar(cx, cy, 56, a)
    spikes.push(`M${pt(l)}Q${pt(polar(cx, cy, 52, a - 4))} ${pt(t)}Q${pt(polar(cx, cy, 52, a + 4))} ${pt(r)}`)
  }
  const dots = Array.from({ length: 24 }, (_, k) => polar(cx, cy, 49.5, k * 15))
  const lotus = []
  const lotusIn = []
  for (let a = 112.5; a <= 247.5; a += 22.5) {
    const l = polar(cx, cy, 57, a - 10), r = polar(cx, cy, 57, a + 10), t = polar(cx, cy, 76, a)
    lotus.push(`M${pt(l)}C${pt(polar(cx, cy, 68, a - 13))} ${pt(polar(cx, cy, 72, a - 4))} ${pt(t)}C${pt(polar(cx, cy, 72, a + 4))} ${pt(polar(cx, cy, 68, a + 13))} ${pt(r)}`)
    lotusIn.push(`M${pt(polar(cx, cy, 60, a))}L${pt(polar(cx, cy, 70, a))}`)
  }
  const skirt = (() => {
    const s0 = polar(cx, cy, 57, 101), e0 = polar(cx, cy, 57, 259)
    return `M${pt(s0)}A57 57 0 0 1 ${pt(e0)}`
  })()
  return { petals, veins, outer: lobes(31, 50, 12), inner: lobes(31, 42, 12), spikes, dots, lotus, lotusIn, skirt }
}
const M = mandalaPaths()

const leaf = (x, y, deg, s = 9) =>
  `M${x} ${y}` +
  (() => {
    const t = polar(x, y, s, deg), c1 = polar(x, y, s * 0.62, deg - 32), c2 = polar(x, y, s * 0.62, deg + 32)
    return `Q${pt(c1)} ${pt(t)}Q${pt(c2)} ${x} ${y}M${x} ${y}L${pt(polar(x, y, s * 0.7, deg))}`
  })()

const PAISLEY = 'M-2 -22C8 -18 16 -6 14 6C12 18 0 24 -8 18C-16 12 -14 -2 -8 -8C-4 -12 -4 -18 -2 -22Z'
const PAISLEY_IN = 'M0 -12C6 -8 9 0 7 6C5 12 -2 13 -5 9C-8 5 -6 -1 -3 -4C-1 -6 -1 -9 0 -12Z'
const R_GLYPH = 'M-3 5V-5H1A2.6 2.6 0 0 1 1 0.2H-3M0.6 0.2L3.8 5'

/* finger decoration in finger-local coords: origin at tip centre, +y toward base */
function fingerParts(f) {
  const dx = f.base[0] - f.tip[0], dy = f.base[1] - f.tip[1]
  const L = Math.hypot(dx, dy)
  const deg = r1((Math.atan2(-dx, dy) * 180) / Math.PI)
  const h = f.w / 2 + 2
  const cap = `M${-h} 6A${h} ${h} 0 0 1 ${h} 6L${h} 12Q0 21 ${-h} 12Z`
  const capLine = `M${-h} 18Q0 29 ${h} 18`
  const capDrops = [-h * 0.55, 0, h * 0.55].map((x) => [r1(x), x === 0 ? 30 : 26])
  const y1 = r1(L * 0.46), y2 = r1(L * 0.46 + 10)
  const band = `M${-h} ${y1}Q0 ${y1 + 5} ${h} ${y1}M${-h} ${y2}Q0 ${y2 + 5} ${h} ${y2}`
  let zig = `M${-h} ${y1 + 2}`
  const n = 6
  for (let i = 1; i <= n; i++) zig += `L${r1(-h + (2 * h * i) / n)} ${i % 2 ? y2 + 2 : y1 + 3}`
  const fy = r1(L * 0.74)
  let flower = ''
  for (let k = 0; k < 5; k++) {
    const a = k * 72
    const t = polar(0, fy, 7, a), c1 = polar(0, fy, 5, a - 40), c2 = polar(0, fy, 5, a + 40)
    flower += `M0 ${fy}Q${pt(c1)} ${pt(t)}Q${pt(c2)} 0 ${fy}`
  }
  const midDots = [r1(L * 0.6), r1(L * 0.88)]
  // diagonal cross-hatch (jaal) between cap line and the band
  let hatch = ''
  const top = 34, bot = y1 - 4
  if (bot - top > 8) {
    for (let x = -h - (bot - top); x < h; x += 6) {
      hatch += `M${r1(x)} ${bot}L${r1(x + (bot - top))} ${top}`
      hatch += `M${r1(x)} ${top}L${r1(x + (bot - top))} ${bot}`
    }
    hatch += `M${-h} ${top}H${h}M${-h} ${bot}H${h}`
  }
  const yb = r1(L * 0.9)
  const baseBand = `M${-h} ${yb}Q0 ${yb + 6} ${h} ${yb}`
  let baseLoops = `M${-h} ${yb + 1}`
  for (let i = 0; i < 4; i++) {
    const x0 = -h + (2 * h * i) / 4, x1 = -h + (2 * h * (i + 1)) / 4
    baseLoops += `Q${r1((x0 + x1) / 2)} ${yb - 9} ${r1(x1)} ${yb + (i === 1 || i === 2 ? 3 : 1)}`
  }
  return { deg, cap, capLine, capDrops, band, zig, flower, fy, midDots, y1, hatch, baseBand, baseLoops, h, top, bot }
}
const FP = FINGERS.map((f) => ({ ...f, ...fingerParts(f) }))

const VINES = [
  'M165 262C160 244 150 228 147 207',
  'M214 300C232 286 226 262 238 248',
  'M113 334C100 344 92 330 98 312',
  'M165 374C152 384 178 394 160 404',
]
const VINE_LEAVES = [
  leaf(158, 240, -40), leaf(152, 226, 40, 8),
  leaf(226, 282, 60), leaf(232, 262, -20, 8),
  leaf(100, 336, 210, 8),
]
const VINE_DOTS = [[163, 252], [155, 234], [149, 218], [221, 292], [229, 272], [106, 340], [95, 322], [170, 384], [158, 395]]
const EDGE_VINES = [
  'M100 346C104 362 110 378 120 394',
  'M234 318C232 344 226 366 214 390',
]
const EDGE_LEAVES = [
  leaf(103, 356, 250, 8), leaf(110, 374, 110, 8), leaf(116, 388, 250, 7),
  leaf(232, 336, 100, 8), leaf(227, 358, 260, 8), leaf(220, 378, 100, 7),
]
const CURLS = [
  'M142 258c-6-2-8 4-4 6s6-2 2-4',
  'M190 262c6-2 8 4 4 6s-6-2-2-4',
  'M136 382c-5 3-2 8 2 6s1-6-3-4',
  'M196 382c5 3 2 8-2 6s-1-6 3-4',
]
const ARCH = 'M90 224Q165 196 242 240'
const ARCH2 = 'M92 232Q165 206 240 248'
const ARCH_DOTS = Array.from({ length: 9 }, (_, i) => {
  const t = (i + 0.5) / 9
  const x = (1 - t) * (1 - t) * 91 + 2 * (1 - t) * t * 165 + t * t * 241
  const y = (1 - t) * (1 - t) * 228 + 2 * (1 - t) * t * 201 + t * t * 244
  return [r1(x), r1(y)]
})
let ARCH_LOOPS = ''
for (let i = 0; i < 12; i++) {
  const q = (t) => [(1 - t) * (1 - t) * 92 + 2 * (1 - t) * t * 165 + t * t * 240, (1 - t) * (1 - t) * 232 + 2 * (1 - t) * t * 206 + t * t * 248]
  const a = q(i / 12), b = q((i + 1) / 12)
  ARCH_LOOPS += `M${r1(a[0])} ${r1(a[1])}Q${r1((a[0] + b[0]) / 2)} ${r1((a[1] + b[1]) / 2 + 11)} ${r1(b[0])} ${r1(b[1])}`
}
let WRIST_SCALLOP = 'M98 410'
for (let i = 0; i < 9; i++) {
  const x0 = 98 + i * 12
  WRIST_SCALLOP += `Q${x0 + 6} ${399 + (i % 2)} ${x0 + 12} 410`
}
let LATTICE = ''
for (const row of [0, 1]) {
  let d = `M96 ${420 + row * 10}`
  for (let i = 1; i <= 12; i++) d += `L${96 + i * 9.5} ${i % 2 ? 425 + row * 10 : 420 + row * 10}`
  LATTICE += d
}
const BANGLES = [
  { y: 452, c: '#e75480', w: 6 },
  { y: 460, c: '#d4a24c', w: 3 },
  { y: 467, c: '#4f7a28', w: 6 },
  { y: 475, c: '#e75480', w: 6 },
  { y: 483, c: '#d4a24c', w: 3 },
]

/* small henna path that draws with a MotionValue */
const D = ({ d, p, w = 1.1, ...rest }) => <motion.path d={d} strokeWidth={w} style={{ pathLength: p }} {...rest} />

export function HennaHand({ progress, found, onFind }) {
  const pMandala = useTransform(progress, [0, 0.32], [0, 1])
  const pRing = useTransform(progress, [0.12, 0.5], [0, 1])
  const pVine = useTransform(progress, [0.28, 0.62], [0, 1])
  const pFinger = useTransform(progress, [0.42, 0.84], [0, 1])
  const pWrist = useTransform(progress, [0.58, 0.95], [0, 1])
  const dotOp = useTransform(progress, [0.45, 0.9], [0, 1])
  const capOp = useTransform(progress, [0.7, 1], [0, 0.94])
  const ink = useTransform(progress, [0.7, 1], ['#3d5a1b', '#7a2c12'])
  const gemOp = useTransform(progress, [0.85, 1], [0, 1])

  return (
    <svg className="mehendi__hand" viewBox="0 0 300 500" role="group" aria-label="A hand with an intricate mehendi design that draws itself as you scroll">
      <defs>
        <linearGradient id="mehendi-skin" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fbe3cb" />
          <stop offset=".55" stopColor="#f4cfab" />
          <stop offset="1" stopColor="#eab98f" />
        </linearGradient>
        <radialGradient id="mehendi-palm" cx="55%" cy="62%" r="45%">
          <stop offset="0" stopColor="#fff1e2" stopOpacity=".85" />
          <stop offset="1" stopColor="#fff1e2" stopOpacity="0" />
        </radialGradient>
        <clipPath id="mehendi-hand-clip"><path d={HAND} /></clipPath>
        <linearGradient id="mehendi-fade" x1="0" y1="0" x2="0" y2="1">
          <stop offset=".86" stopColor="#fff" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <mask id="mehendi-hand-mask"><rect width="300" height="500" fill="url(#mehendi-fade)" /></mask>
      </defs>

      <g mask="url(#mehendi-hand-mask)">
        <path d={HAND} fill="url(#mehendi-skin)" />
        <path d={HAND} fill="url(#mehendi-palm)" />
        {/* palm creases */}
        <g fill="none" stroke="#c58d66" strokeOpacity=".28" strokeWidth="1" strokeLinecap="round">
          <path d="M240 262C214 252 176 262 130 248" />
          <path d="M101 298C140 292 186 304 222 324" />
          <path d="M100 300C112 340 130 372 152 398" />
        </g>

        <motion.g clipPath="url(#mehendi-hand-clip)" fill="none" strokeLinecap="round" strokeLinejoin="round" style={{ stroke: ink }}>
          {/* palm mandala */}
          <D d={`M${C[0] - 6} ${C[1]}a6 6 0 1 0 12 0a6 6 0 1 0 -12 0`} p={pMandala} w={1.4} />
          <D d={`M${C[0] - 12} ${C[1]}a12 12 0 1 0 24 0a12 12 0 1 0 -24 0`} p={pMandala} />
          {M.petals.map((d, i) => <D key={`p${i}`} d={d} p={pMandala} w={1.3} />)}
          {M.veins.map((d, i) => <D key={`v${i}`} d={d} p={pMandala} w={0.8} />)}
          <D d={`M${C[0] - 31} ${C[1]}a31 31 0 1 0 62 0a31 31 0 1 0 -62 0`} p={pRing} w={0.9} />
          <D d={M.inner} p={pRing} w={0.8} />
          <D d={M.outer} p={pRing} w={1.4} />
          {M.spikes.map((d, i) => <D key={`s${i}`} d={d} p={pRing} w={1} />)}
          <D d={M.skirt} p={pRing} w={1} />
          {M.lotus.map((d, i) => <D key={`lo${i}`} d={d} p={pRing} w={1.2} />)}
          {M.lotusIn.map((d, i) => <D key={`li${i}`} d={d} p={pRing} w={0.7} />)}
          <motion.g style={{ opacity: dotOp, fill: ink }} stroke="none">
            {M.dots.map(([x, y], i) => <circle key={i} cx={x} cy={y} r="1.5" />)}
            {ARCH_DOTS.map(([x, y], i) => <circle key={`a${i}`} cx={x} cy={y} r="1.8" />)}
            {VINE_DOTS.map(([x, y], i) => <circle key={`d${i}`} cx={x} cy={y} r="1.4" />)}
          </motion.g>

          {/* finger-base arch, vines, leaves */}
          <D d={ARCH} p={pVine} w={1.3} />
          <D d={ARCH2} p={pVine} w={0.8} />
          <D d={ARCH_LOOPS} p={pVine} w={0.8} />
          {VINES.map((d, i) => <D key={`vn${i}`} d={d} p={pVine} w={1.2} />)}
          {EDGE_VINES.map((d, i) => <D key={`ev${i}`} d={d} p={pWrist} w={1.1} />)}
          {EDGE_LEAVES.map((d, i) => <D key={`el${i}`} d={d} p={pWrist} w={0.9} />)}
          {CURLS.map((d, i) => <D key={`cu${i}`} d={d} p={pRing} w={0.9} />)}
          {VINE_LEAVES.map((d, i) => <D key={`lf${i}`} d={d} p={pVine} w={1} />)}

          {/* paisleys — the left one hides the "R" */}
          <g transform="translate(117 254) rotate(-28) scale(1.2)">
            <D d={PAISLEY} p={pVine} w={1.1} />
            <D d="M0 -12C6 -8 10 0 9 6C8 13 1 16 -5 12C-10 8 -9 0 -5 -4C-2 -7 -1 -9 0 -12Z" p={pVine} w={0.7} />
            <D d="M-1 -17c2 1 2 3 0 4M5 -12c2 1 2 3 0 4" p={pVine} w={0.7} />
            {[[-14, -8], [-17, 6], [-10, 21], [4, 23], [16, 12], [17, -4]].map(([x, y], i) => (
              <motion.circle key={i} cx={x} cy={y} r="1.1" style={{ opacity: dotOp, fill: ink }} stroke="none" />
            ))}
          </g>
          <g transform="translate(220 266) rotate(24) scale(-1.05 1.05)">
            <D d={PAISLEY} p={pVine} w={1.1} />
            <D d={PAISLEY_IN} p={pVine} w={0.8} />
            <motion.circle cx="1" cy="4" r="1.8" style={{ opacity: dotOp, fill: ink }} stroke="none" />
          </g>

          {/* fingers */}
          {FP.map((f) => (
            <g key={f.k} transform={`translate(${f.tip[0]} ${f.tip[1]}) rotate(${f.deg})`}>
              <motion.path d={f.cap} style={{ opacity: capOp, fill: ink }} stroke="none" />
              <D d={f.capLine} p={pFinger} w={1.2} />
              <D d={f.band} p={pFinger} w={1} />
              <D d={f.zig} p={pFinger} w={0.8} />
              {f.hatch && <D d={f.hatch} p={pFinger} w={0.5} />}
              <D d={f.baseBand} p={pFinger} w={1} />
              <D d={f.baseLoops} p={pFinger} w={0.8} />
              {f.k !== 'thumb' && <D d={f.flower} p={pFinger} w={0.9} />}
              <motion.g style={{ opacity: dotOp, fill: ink }} stroke="none">
                {f.capDrops.map(([x, y], i) => <circle key={i} cx={x} cy={y} r="1.3" />)}
                {f.midDots.map((y, i) => <circle key={`m${i}`} cx="0" cy={y} r="1.2" />)}
              </motion.g>
            </g>
          ))}

          {/* wrist */}
          <D d="M94 414Q152 424 214 414" p={pWrist} w={1.4} />
          <D d={WRIST_SCALLOP} p={pWrist} w={1} />
          <D d={LATTICE} p={pWrist} w={0.8} />
          <D d="M96 442Q152 450 212 442" p={pWrist} w={1.2} />
        </motion.g>

        {/* rani-pink gems */}
        <motion.g style={{ opacity: gemOp }} fill="#e75480">
          <circle cx={C[0]} cy={C[1]} r="2.6" />
          {FP.filter((f) => f.k !== 'thumb').map((f) => (
            <circle key={f.k} cx="0" cy={f.fy} r="1.6" transform={`translate(${f.tip[0]} ${f.tip[1]}) rotate(${f.deg})`} />
          ))}
        </motion.g>

        {/* bangles */}
        {BANGLES.map((b, i) => (
          <path key={i} d={`M100 ${b.y}A53 9 0 0 0 206 ${b.y}`} fill="none" stroke={b.c} strokeWidth={b.w} strokeLinecap="round" />
        ))}
        <g className="mehendi__glints" fill="#fff">
          <circle cx="128" cy="460" r="1.4" />
          <circle cx="176" cy="476" r="1.2" />
          <circle cx="150" cy="490" r="1.3" />
        </g>
      </g>
      <path d={HAND} fill="none" stroke="#b9805a" strokeOpacity=".55" strokeWidth="1.2" mask="url(#mehendi-hand-mask)" />

      {/* hidden R + tap target */}
      <g transform="translate(117 254) rotate(-28)">
        <g transform="translate(1 6) scale(1.05)">
          <motion.path
            d={R_GLYPH}
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={`mehendi__r${found ? ' is-found' : ''}`}
            style={{ pathLength: pVine, stroke: found ? '#e75480' : ink }}
            strokeWidth={found ? 2 : 0.95}
          />
        </g>
        {found && (
          <g className="mehendi__r-spark" transform="translate(1 6)">
            <motion.circle r="14" fill="none" stroke="#e75480" strokeWidth="1.2" initial={{ scale: 0.3, opacity: 1 }} animate={{ scale: 2.2, opacity: 0 }} transition={{ duration: 1.1, repeat: 2 }} />
            {[0, 72, 144, 216, 288].map((a) => {
              const [x, y] = polar(0, 0, 19, a)
              return (
                <motion.path key={a} d="M0 -4L1 -1L4 0L1 1L0 4L-1 1L-4 0L-1 -1Z" fill="#f7b32b" transform={`translate(${x} ${y})`}
                  initial={{ scale: 0, opacity: 0 }} animate={{ scale: [0, 1.4, 1], opacity: [0, 1, 0.9] }} transition={{ duration: 0.7, delay: a / 720 }} />
              )
            })}
          </g>
        )}
        <circle r="22" cx="1" cy="6" fill="transparent" className="mehendi__r-hit" onClick={onFind} role="button" tabIndex={0} aria-label="The hidden letter R"
          onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && onFind(e)} />
      </g>
    </svg>
  )
}

/* ── Parakeet (facing right, feet at 0,0) ─────────────────────────────── */
function ParrotTail({ flip = false, x, y }) {
  return (
    <g transform={`translate(${x} ${y})${flip ? ' scale(-1 1)' : ''}`}>
      <path d="M-6 -8C-12 6 -16 22 -18 40L-13 41C-10 24 -6 10 -1 -3Z" fill="#2f6b1c" />
      <path d="M-3 -6C-6 6 -8 18 -8 32L-4 32C-3 20 -1 8 1 -4Z" fill="#e75480" opacity=".9" />
    </g>
  )
}

function Parrot({ flip = false, x, y, cls }) {
  return (
    <g transform={`translate(${x} ${y})${flip ? ' scale(-1 1)' : ''}`}>
      <g className={cls}>
        <path d="M-8 -4C-12 -18 -6 -34 6 -36C16 -36 18 -24 14 -12C10 -2 0 2 -8 -4Z" fill="url(#mehendi-bird)" />
        <path d="M-6 -8C-6 -20 2 -28 10 -26C6 -18 2 -10 -6 -8Z" fill="#2f6b1c" opacity=".8" />
        <path d="M-4 -14C0 -18 4 -20 8 -19" stroke="#8fd060" strokeWidth=".8" fill="none" opacity=".7" />
        <g className="mehendi__head">
          <circle cx="8" cy="-38" r="9" fill="#5fb33a" />
          <path d="M0 -33Q8 -27 16 -33" stroke="#e75480" strokeWidth="1.8" fill="none" strokeLinecap="round" />
          <path d="M15 -42C22 -43 25 -37 20 -32C19 -35 17 -36 15 -36Z" fill="#d93a4a" />
          <circle cx="10.5" cy="-40.5" r="1.7" fill="#1e1410" />
          <circle cx="11" cy="-41" r=".55" fill="#fff" />
        </g>
        <path d="M-2 0l-1 3M3 0l1 3" stroke="#a86a3a" strokeWidth="1.2" strokeLinecap="round" />
      </g>
    </g>
  )
}

/* flower bead for jhoola ropes */
const Bloom = ({ x, y, c, r = 4.4 }) => (
  <g transform={`translate(${x} ${y})`}>
    {[0, 72, 144, 216, 288].map((a) => (
      <ellipse key={a} cx="0" cy={-r * 0.62} rx={r * 0.42} ry={r * 0.62} fill={c} transform={`rotate(${a})`} />
    ))}
    <circle r={r * 0.34} fill="#f7b32b" />
  </g>
)

export function JhoolaSwing() {
  const ropeBeads = []
  for (let i = 0; i < 9; i++) {
    const y = 18 + i * 24
    const c = ['#e75480', '#fff8ec', '#f28c28'][i % 3]
    ropeBeads.push({ y, c })
  }
  return (
    <svg viewBox="0 0 240 300" className="mehendi__swing-svg" aria-hidden="true">
      <defs>
        <linearGradient id="mehendi-bird" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#7cc84a" />
          <stop offset="1" stopColor="#3f8a22" />
        </linearGradient>
        <linearGradient id="mehendi-seat" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#c07a3a" />
          <stop offset="1" stopColor="#7a4420" />
        </linearGradient>
      </defs>
      {[60, 180].map((x) => (
        <g key={x}>
          <path d={`M${x} 0V250`} stroke="#4f7a28" strokeWidth="2.4" />
          <path d={`M${x} 0V250`} stroke="#8fbf5a" strokeWidth="1" strokeDasharray="3 5" />
          {ropeBeads.map((b, i) => (
            <g key={i}>
              <path d={`M${x} ${b.y + 10}q${i % 2 ? 8 : -8} -2 ${i % 2 ? 11 : -11} 4q${i % 2 ? -6 : 6} 2 ${i % 2 ? -11 : 11} -4`} fill="#4f7a28" />
              <Bloom x={x} y={b.y} c={b.c} r={b.c === '#fff8ec' ? 4 : 4.6} />
            </g>
          ))}
        </g>
      ))}
      <ParrotTail x={98} y={242} />
      <ParrotTail x={142} y={242} flip />
      {/* seat */}
      <rect x="40" y="248" width="160" height="15" rx="6" fill="url(#mehendi-seat)" />
      <rect x="44" y="241" width="152" height="10" rx="5" fill="#e75480" />
      <path d="M48 246H192" stroke="#ffd1e0" strokeWidth="1" strokeDasharray="1 4" strokeLinecap="round" />
      <path d="M40 263h160" stroke="#d4a24c" strokeWidth="1.5" />
      {[56, 84, 112, 140, 168, 184].map((x, i) => (
        <g key={x} className="mehendi__seat-tassel" style={{ animationDelay: `${i * -0.3}s` }}>
          <path d={`M${x} 263v12`} stroke="#d4a24c" strokeWidth="1" />
          <circle cx={x} cy="276" r="2.6" fill={i % 2 ? '#4f7a28' : '#e75480'} />
          <path d={`M${x - 2.5} 278l-1 10M${x} 278v11M${x + 2.5} 278l1 10`} stroke={i % 2 ? '#4f7a28' : '#e75480'} strokeWidth="1.2" strokeLinecap="round" />
        </g>
      ))}
      <Parrot x={98} y={242} cls="mehendi__bird mehendi__bird--a" />
      <Parrot x={142} y={242} flip cls="mehendi__bird mehendi__bird--b" />
      <path className="mehendi__heart" d="M120 206c-3-4-9-3-9 2 0 4 6 7 9 10 3-3 9-6 9-10 0-5-6-6-9-2z" fill="#e75480" />
    </svg>
  )
}

/* static floral branch the swing hangs from */
export function JhoolaBranch() {
  const flowers = [[24, 20, '#e75480'], [62, 12, '#fff8ec'], [100, 18, '#e75480'], [140, 10, '#f28c28'], [178, 16, '#e75480'], [216, 22, '#fff8ec']]
  const leaves = [[38, 14, -30], [52, 24, 200], [82, 12, 20], [118, 20, 190], [158, 10, -10], [196, 22, 200], [230, 16, 30]]
  return (
    <svg viewBox="0 0 240 40" className="mehendi__branch" aria-hidden="true">
      <path d="M2 24C40 6 80 26 120 14S200 8 238 26" stroke="#5b3a1e" strokeWidth="4" fill="none" strokeLinecap="round" />
      {leaves.map(([x, y, a], i) => (
        <path key={i} d="M0 0Q6 -8 0 -16Q-6 -8 0 0" fill={i % 2 ? '#4f7a28' : '#6b9a3a'} transform={`translate(${x} ${y}) rotate(${a})`} />
      ))}
      {flowers.map(([x, y, c], i) => <Bloom key={i} x={x} y={y} c={c} r={6.5} />)}
    </svg>
  )
}

/* hanging latkan tassel */
export function Tassel({ len = 70, color = '#e75480' }) {
  const beads = Math.max(2, Math.floor((len - 34) / 12))
  return (
    <svg viewBox={`0 0 24 ${len + 28}`} width="24" height={len + 28} aria-hidden="true">
      <path d={`M12 0V${len}`} stroke="#d4a24c" strokeWidth="1.2" />
      {Array.from({ length: beads }, (_, i) => (
        <circle key={i} cx="12" cy={10 + i * 12} r={i % 2 ? 2.6 : 3.4} fill={i % 2 ? '#d4a24c' : i % 4 === 0 ? '#e75480' : '#4f7a28'} />
      ))}
      <path d={`M7 ${len - 2}Q12 ${len - 10} 17 ${len - 2}L16 ${len + 3}H8Z`} fill="#d4a24c" />
      <path d={`M8 ${len + 3}l-3 22M10 ${len + 3}l-1 24M12 ${len + 3}v25M14 ${len + 3}l1 24M16 ${len + 3}l3 22`} stroke={color} strokeWidth="1.6" strokeLinecap="round" />
      <path d={`M8 ${len + 7}H16`} stroke="#fff8ec" strokeWidth="1" opacity=".7" />
    </svg>
  )
}

/* floating background motif */
export function Booti({ kind = 'paisley', color = '#4f7a28', size = 48 }) {
  if (kind === 'flower') {
    return (
      <svg viewBox="-24 -24 48 48" width={size} height={size} aria-hidden="true" fill="none" stroke={color} strokeWidth="1.4">
        {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
          <path key={a} d="M0 -5Q6 -13 0 -21Q-6 -13 0 -5" transform={`rotate(${a})`} />
        ))}
        <circle r="4" fill={color} stroke="none" />
      </svg>
    )
  }
  if (kind === 'leaf') {
    return (
      <svg viewBox="-24 -24 48 48" width={size} height={size} aria-hidden="true" fill="none" stroke={color} strokeWidth="1.4" strokeLinecap="round">
        <path d="M-16 18C-14 -6 2 -18 18 -18C16 4 2 18 -16 18Z" />
        <path d="M-16 18L12 -12M-6 8l-2 -9M2 0l-2 -9M-6 8l9 1M2 0l9 1" />
      </svg>
    )
  }
  return (
    <svg viewBox="-24 -26 48 52" width={size} height={size} aria-hidden="true" fill="none" stroke={color} strokeWidth="1.4">
      <path d={PAISLEY} />
      <path d={PAISLEY_IN} />
      <circle cx="1" cy="4" r="2" fill={color} stroke="none" />
    </svg>
  )
}

/* henna cone that keeps drawing a swirl (decorative, desktop heading side) */
export function HennaCone() {
  const swirl = 'M96 134C84 150 62 146 64 128C66 112 90 114 88 132C86 152 56 164 44 150C34 138 46 120 58 128C70 136 56 162 34 176C18 186 8 204 20 212'
  return (
    <svg viewBox="0 0 200 220" className="mehendi__cone-svg" aria-hidden="true">
      <defs>
        <linearGradient id="mehendi-cone" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#8fb35a" />
          <stop offset=".5" stopColor="#4f7a28" />
          <stop offset="1" stopColor="#2f5016" />
        </linearGradient>
      </defs>
      <motion.path d={swirl} fill="none" stroke="#7a2c12" strokeWidth="2.2" strokeLinecap="round"
        initial={{ pathLength: 0 }} animate={{ pathLength: [0, 1, 1, 0] }}
        transition={{ duration: 7, times: [0, 0.55, 0.85, 1], repeat: Infinity, ease: 'easeInOut' }} />
      {[[70, 112], [40, 166], [52, 196], [28, 140]].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="2.2" fill="#e75480" className="mehendi__cone-dot" style={{ animationDelay: `${i * 0.6}s` }} />
      ))}
      <g className="mehendi__cone-body">
        <path d="M96 130L130 34Q160 30 186 60Z" fill="url(#mehendi-cone)" />
        <path d="M104 108L136 40" stroke="#fff" strokeOpacity=".45" strokeWidth="3" strokeLinecap="round" />
        <path d="M122 58Q150 50 176 70L170 80Q148 64 118 70Z" fill="#e75480" />
        <path d="M130 34Q160 30 186 60Q178 40 166 30Q150 20 130 34Z" fill="#f3e3c3" />
        <path d="M160 26Q172 12 184 18Q176 24 172 34Z" fill="#f3e3c3" stroke="#d4a24c" strokeWidth="1" />
        <path d="M96 130L100 120" stroke="#5a2a12" strokeWidth="3" strokeLinecap="round" />
      </g>
    </svg>
  )
}
