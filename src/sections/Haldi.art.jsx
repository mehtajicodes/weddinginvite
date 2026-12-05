/* Haldi — inline SVG artwork. All ids prefixed "haldi-". */
import { motion } from 'framer-motion'

export function HaldiDefs() {
  return (
    <svg className="haldi__defs" width="0" height="0" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="haldi-brass" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#7a4a0a" />
          <stop offset=".2" stopColor="#c98f25" />
          <stop offset=".42" stopColor="#ffe9a0" />
          <stop offset=".6" stopColor="#e0a93a" />
          <stop offset="1" stopColor="#6b3f06" />
        </linearGradient>
        <linearGradient id="haldi-brass-d" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#8a5a14" />
          <stop offset=".5" stopColor="#f3cf72" />
          <stop offset="1" stopColor="#8a5a14" />
        </linearGradient>
        <radialGradient id="haldi-paste" cx="45%" cy="40%" r="65%">
          <stop offset="0" stopColor="#ffe45c" />
          <stop offset=".6" stopColor="#ffc400" />
          <stop offset="1" stopColor="#e89a00" />
        </radialGradient>
        <radialGradient id="haldi-blob" cx="40%" cy="35%" r="70%">
          <stop offset="0" stopColor="#ffe14d" />
          <stop offset=".65" stopColor="#ffbf00" />
          <stop offset="1" stopColor="#f29d00" />
        </radialGradient>
        <linearGradient id="haldi-leaf" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#7cc544" />
          <stop offset=".5" stopColor="#3f9a2a" />
          <stop offset="1" stopColor="#2a6e1c" />
        </linearGradient>
        <linearGradient id="haldi-mango" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#6fb83a" />
          <stop offset="1" stopColor="#2f7a1f" />
        </linearGradient>
        <linearGradient id="haldi-wood" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#8a4f1f" />
          <stop offset=".45" stopColor="#d18b45" />
          <stop offset="1" stopColor="#7a431a" />
        </linearGradient>
        <clipPath id="haldi-leafclip">
          <path d="M8 214C60 160 250 136 352 168C300 236 100 262 8 214Z" />
        </clipPath>
      </defs>
    </svg>
  )
}

/* ── Marigold (genda phool): layered ruffled rings ────────────────────────── */
const PAL = {
  orange: ['#d9480f', '#e8590c', '#f76707', '#fd7e14', '#ff922b'],
  yellow: ['#e67700', '#f08c00', '#f59f00', '#fab005', '#fcc419'],
}
const RINGS = [
  [46, 18, 10, 7.5],
  [37, 16, 9, 7],
  [28, 13, 8, 6.4],
  [19, 10, 7, 5.6],
  [10, 7, 5, 4.4],
]
function Bloom({ tone }) {
  const pal = PAL[tone] || PAL.orange
  return (
    <>
      {RINGS.map(([r, n, ry, rx], k) => (
        <g key={k}>
          {Array.from({ length: n }).map((_, i) => (
            <ellipse
              key={i}
              cx="0"
              cy={-(r - ry * 0.8)}
              rx={rx}
              ry={ry}
              transform={`rotate(${(360 / n) * i + k * 9})`}
              fill={pal[k]}
              stroke="#a3360a"
              strokeOpacity=".28"
              strokeWidth=".7"
            />
          ))}
        </g>
      ))}
      <circle r="5" fill="#b8460b" />
      <circle r="2.2" fill="#ffd43b" opacity=".7" />
    </>
  )
}
export function Marigold({ size = 80, tone = 'orange', className = '', style }) {
  return (
    <svg className={`haldi__marigold ${className}`} width={size} height={size} viewBox="-50 -50 100 100" style={style} aria-hidden="true">
      <Bloom tone={tone} />
    </svg>
  )
}
/* Same flower, for use inside another <svg>: centred on x,y. */
export function MarigoldG({ x, y, size = 40, tone = 'orange', spin = true }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${size / 100})`}>
      <g className={spin ? 'haldi__spin-slow' : undefined}><Bloom tone={tone} /></g>
    </g>
  )
}

/* ── Mango leaf ── */
const Leaf = ({ x, y, rot, s = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <path d="M0 0C7 7 9 26 0 44C-9 26 -7 7 0 0Z" fill="url(#haldi-mango)" stroke="#245e17" strokeWidth=".6" />
    <path d="M0 2V40" stroke="#bfe39a" strokeWidth=".9" />
  </g>
)
const Bud = ({ x, y, r = 7, c = '#f76707' }) => (
  <g>
    <circle cx={x} cy={y} r={r} fill={c} />
    <circle cx={x - r * 0.3} cy={y - r * 0.3} r={r * 0.45} fill="#ffc078" opacity=".8" />
    <circle cx={x} cy={y} r={r} fill="none" stroke="#a3360a" strokeOpacity=".3" strokeDasharray="2 2" />
  </g>
)

/* Hanging string of mango leaves + marigold balls (a ladi), sways from the top. */
export function MangoLadi({ className = '', style }) {
  return (
    <svg className={`haldi__ladi ${className}`} viewBox="0 0 44 280" style={style} aria-hidden="true">
      <line x1="22" y1="0" x2="22" y2="250" stroke="#2f7a1f" strokeWidth="1.4" />
      {[30, 100, 170].map((y) => (
        <g key={y}>
          <Leaf x={22} y={y} rot={38} />
          <Leaf x={22} y={y} rot={-38} />
        </g>
      ))}
      {[18, 70, 88, 140, 158, 212, 228].map((y, i) => <Bud key={y} x={22} y={y} r={i % 3 === 0 ? 7.5 : 6.4} c={i % 2 ? '#fab005' : '#f76707'} />)}
      <path d="M16 244h12l-2 6h-8z" fill="#c1121f" />
      {[17, 20, 23, 26].map((x) => <line key={x} x1={x + 0.5} y1="250" x2={x + 0.5} y2="272" stroke="#c1121f" strokeWidth="1.4" />)}
    </svg>
  )
}

/* ── Haldi splash blobs ──────────────────────────────────────────────────── */
const BLOBS = [
  {
    d: 'M52 14C60 14 61 26 68 26C76 26 80 14 88 18C95 22 88 34 84 40C80 46 96 48 94 58C92 68 80 62 76 70C72 78 84 88 76 92C68 96 62 84 54 84C46 84 44 96 36 94C28 92 34 80 28 74C22 68 8 74 6 64C4 54 18 54 18 46C18 38 6 32 12 24C18 16 30 26 36 24C42 22 44 14 52 14Z',
    drops: [[94, 7, 3.6], [6, 90, 4.2], [97, 82, 2.4], [16, 7, 2.2]],
  },
  {
    d: 'M50 10C66 8 74 22 84 30C94 38 92 54 86 64C80 74 82 88 72 90C64 92 62 80 54 82C46 84 42 96 32 92C22 88 28 76 20 70C10 62 6 48 12 36C18 24 34 12 50 10Z',
    drops: [[96, 20, 4], [4, 22, 3], [62, 98, 2.6], [94, 92, 2]],
  },
  {
    d: 'M46 16C54 6 70 12 72 24C74 34 88 30 92 42C96 54 84 58 86 68C88 80 74 86 64 82C56 78 52 92 40 88C28 84 34 72 24 70C12 68 8 54 16 46C24 38 12 28 20 20C28 12 40 24 46 16Z',
    drops: [[8, 8, 3], [96, 26, 2.6], [90, 96, 3.6], [4, 84, 2]],
  },
]
export function BlobShape({ v = 0 }) {
  const b = BLOBS[v % BLOBS.length]
  return (
    <>
      <path d={b.d} fill="url(#haldi-blob)" />
      {b.drops.map(([x, y, r]) => <circle key={`${x}-${y}`} cx={x} cy={y} r={r} fill="#ffc400" />)}
      <ellipse cx="40" cy="38" rx="11" ry="6" fill="#fff8c4" opacity=".55" transform="rotate(-30 40 38)" />
    </>
  )
}

/* ── Hand-print ── */
export function HandPrint({ className = '', style, color = '#e89a00' }) {
  return (
    <svg className={`haldi__hand ${className}`} viewBox="0 0 100 120" style={style} aria-hidden="true" fill={color}>
      <path d="M24 56C20 80 32 110 56 112C80 114 92 94 88 70C87 62 85 56 80 52Z" />
      <rect x="6" y="50" width="17" height="42" rx="8.5" transform="rotate(-38 14 71)" />
      <rect x="24" y="12" width="15" height="50" rx="7.5" transform="rotate(-6 31 37)" />
      <rect x="41" y="3" width="16" height="56" rx="8" />
      <rect x="58" y="9" width="15" height="50" rx="7.5" transform="rotate(5 65 34)" />
      <rect x="74" y="28" width="13" height="38" rx="6.5" transform="rotate(14 80 47)" />
      <g fill="#fff6c8" opacity=".35">
        <circle cx="50" cy="86" r="5" />
        <circle cx="64" cy="74" r="3" />
        <circle cx="38" cy="72" r="2.4" />
        <circle cx="49" cy="18" r="2.2" />
      </g>
    </svg>
  )
}

/* ── Brass urli of haldi paste on a banana leaf, with a stirring wooden spoon ── */
const SPIRAL = (() => {
  const pts = []
  for (let i = 0; i <= 90; i++) {
    const t = (i / 90) * Math.PI * 7
    const r = 4 + (t / (Math.PI * 7)) * 92
    pts.push(`${(Math.cos(t) * r).toFixed(1)} ${(Math.sin(t) * r).toFixed(1)}`)
  }
  return 'M' + pts.join('L')
})()

const VEINS = Array.from({ length: 22 }).map((_, i) => {
  const x = 22 + i * 15.5
  const y = 213 - (x - 10) * 0.133
  return `M${x} ${y}L${x + 22} ${y - 70}M${x} ${y}L${x + 18} ${y + 60}`
}).join('')

export function Urli() {
  return (
    <svg className="haldi__urli" viewBox="0 28 360 252" role="img" aria-label="A brass urli of fresh haldi paste on a banana leaf">
      {/* banana leaf */}
      <g className="haldi__banana">
        <path d="M8 214C60 160 250 136 352 168C300 236 100 262 8 214Z" fill="url(#haldi-leaf)" />
        <g clipPath="url(#haldi-leafclip)">
          <path d={VEINS} stroke="#a6dc72" strokeOpacity=".45" strokeWidth="1" />
          <path d="M120 150l40 110M232 140l30 110" stroke="#ffde59" strokeOpacity=".5" strokeWidth="2.4" />
        </g>
        <path d="M10 213C120 190 240 170 350 168" stroke="#c9ec9a" strokeWidth="2.6" fill="none" strokeLinecap="round" />
        <path d="M8 214C60 160 250 136 352 168" stroke="#245e17" strokeWidth="1.2" fill="none" />
      </g>
      {/* scattered petals on the leaf */}
      {[[40, 206, '#f76707'], [70, 222, '#fab005'], [292, 196, '#fd7e14'], [318, 182, '#fab005'], [262, 222, '#f76707']].map(([x, y, c], i) => (
        <ellipse key={i} cx={x} cy={y} rx="5" ry="3" fill={c} transform={`rotate(${i * 40} ${x} ${y})`} />
      ))}
      {/* urli */}
      <ellipse cx="180" cy="222" rx="112" ry="13" fill="#2a4a10" opacity=".35" />
      <path d="M58 148C62 196 116 224 180 224C244 224 298 196 302 148Z" fill="url(#haldi-brass)" stroke="#6b3f06" strokeWidth="1" />
      <path d="M74 174C110 198 250 198 286 174" stroke="#7a4a0a" strokeWidth="1.2" fill="none" />
      <path d="M84 186C116 206 244 206 276 186" stroke="#7a4a0a" strokeWidth=".8" fill="none" strokeDasharray="2 4" />
      {[110, 145, 180, 215, 250].map((x) => (
        <path key={x} d={`M${x} ${188 + Math.abs(180 - x) * -0.06}l5 -7 5 7 -5 7z`} fill="#fff0b3" opacity=".7" />
      ))}
      <path d="M92 160C96 190 120 208 150 214" stroke="#fff6d0" strokeOpacity=".55" strokeWidth="3" fill="none" strokeLinecap="round" />
      <ellipse cx="180" cy="148" rx="124" ry="27" fill="url(#haldi-brass-d)" stroke="#6b3f06" strokeWidth="1" />
      <ellipse cx="180" cy="150" rx="112" ry="21" fill="url(#haldi-paste)" />
      {/* swirl in the paste, slowly turning (perspective-squashed) */}
      <g transform="translate(180 150) scale(1 .19)">
        <g className="haldi__swirl">
          <path d={SPIRAL} fill="none" stroke="#fff3a0" strokeOpacity=".75" strokeWidth="2" vectorEffect="non-scaling-stroke" />
        </g>
      </g>
      {/* petals floating on the paste */}
      {[[128, 146, '#f76707'], [146, 158, '#fab005'], [236, 144, '#e8590c'], [250, 156, '#f76707'], [206, 160, '#fd7e14']].map(([x, y, c], i) => (
        <ellipse key={i} cx={x} cy={y} rx="5.5" ry="2.6" fill={c} className="haldi__float" style={{ animationDelay: `${-i * 0.7}s` }} />
      ))}
      {/* wooden spoon — stirring */}
      <g className="haldi__spoon">
        <path d="M206 150L318 46" stroke="url(#haldi-wood)" strokeWidth="9" strokeLinecap="round" />
        <path d="M214 140L314 48" stroke="#f0b979" strokeOpacity=".6" strokeWidth="1.4" strokeLinecap="round" />
        <circle cx="318" cy="46" r="4" fill="#6b3a14" />
        <ellipse cx="200" cy="154" rx="18" ry="8" fill="#b06a2c" transform="rotate(-24 200 154)" />
        <path d="M184 156C192 152 206 150 218 152C212 160 196 164 184 156Z" fill="#ffc400" />
      </g>
      {/* marigold heads around the bowl */}
      <MarigoldG x={50} y={208} size={46} tone="orange" />
      <MarigoldG x={310} y={186} size={42} tone="yellow" />
      <MarigoldG x={334} y={210} size={30} tone="orange" />
      <Leaf x={80} y={214} rot={70} s={0.8} />
      <Leaf x={290} y={210} rot={-80} s={0.8} />
    </svg>
  )
}

/* ── Bouncy title letters ───────────────────────────────────────────────── */
export function Bouncy({ text }) {
  return (
    <span className="haldi__bouncy">
      <span className="sr-only">{text}</span>
      {[...text].map((ch, i) => (
        <motion.span
          key={i}
          aria-hidden="true"
          className={`haldi__letter haldi__letter--${i % 2}`}
          initial={{ y: -80, opacity: 0, rotate: -24, scale: 0.6 }}
          whileInView={{ y: 0, opacity: 1, rotate: 0, scale: 1 }}
          whileHover={{ y: -10, rotate: i % 2 ? 8 : -8 }}
          whileTap={{ scale: 1.25 }}
          viewport={{ once: true, amount: 0.6 }}
          transition={{ type: 'spring', stiffness: 420, damping: 9, delay: 0.3 + i * 0.09 }}
        >
          <span className="haldi__wob" style={{ animationDelay: `${i * 0.22}s` }}>{ch}</span>
        </motion.span>
      ))}
    </span>
  )
}
