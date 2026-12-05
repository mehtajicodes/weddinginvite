/* Ring Ceremony — SVG art pieces. All ids prefixed "ring-". */
import { motion } from 'framer-motion'

/* geometry of the interlocked pair (stage viewBox 0 0 400 380) */
export const G = { cy: 150, r: 58, ax: 166, bx: 234, band: 13 }

const arc = (cx, cy, r, a0, a1) => {
  const p = (a) => [cx + r * Math.cos((a * Math.PI) / 180), cy + r * Math.sin((a * Math.PI) / 180)]
  const [x0, y0] = p(a0)
  const [x1, y1] = p(a1)
  return `M${x0.toFixed(2)} ${y0.toFixed(2)} A${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${x1.toFixed(2)} ${y1.toFixed(2)}`
}

export function RingDefs() {
  return (
    <defs>
      <linearGradient id="ring-goldA" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#7a5316" />
        <stop offset=".2" stopColor="#f7e2a1" />
        <stop offset=".42" stopColor="#c9952f" />
        <stop offset=".6" stopColor="#fff4cf" />
        <stop offset=".8" stopColor="#b58429" />
        <stop offset="1" stopColor="#6e4b12" />
      </linearGradient>
      <linearGradient id="ring-goldB" x1="1" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#8b5a3c" />
        <stop offset=".22" stopColor="#fbe3cf" />
        <stop offset=".45" stopColor="#d29c74" />
        <stop offset=".62" stopColor="#fff3e8" />
        <stop offset=".82" stopColor="#b87d58" />
        <stop offset="1" stopColor="#6f4430" />
      </linearGradient>
      <linearGradient id="ring-prong" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#9c7330" />
        <stop offset=".5" stopColor="#fff1c2" />
        <stop offset="1" stopColor="#9c7330" />
      </linearGradient>
      <radialGradient id="ring-glow" cx="50%" cy="50%" r="50%">
        <stop offset="0" stopColor="#fffaf0" stopOpacity=".95" />
        <stop offset=".45" stopColor="#fde6d6" stopOpacity=".55" />
        <stop offset="1" stopColor="#f4c2c2" stopOpacity="0" />
      </radialGradient>
      <linearGradient id="ring-beam" x1="0" y1="1" x2="0" y2="0">
        <stop offset="0" stopColor="#fff6dc" stopOpacity=".85" />
        <stop offset="1" stopColor="#fff6dc" stopOpacity="0" />
      </linearGradient>
      <linearGradient id="ring-velvet" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#a3345a" />
        <stop offset=".5" stopColor="#7a1f40" />
        <stop offset="1" stopColor="#4a0c23" />
      </linearGradient>
      <linearGradient id="ring-lid" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#b8426a" />
        <stop offset="1" stopColor="#6d1634" />
      </linearGradient>
      <linearGradient id="ring-satin" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#fffaf4" />
        <stop offset=".5" stopColor="#f6dccf" />
        <stop offset="1" stopColor="#fff3ea" />
      </linearGradient>
      <linearGradient id="ring-cushion" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#c45a7e" />
        <stop offset="1" stopColor="#82264a" />
      </linearGradient>
      <linearGradient id="ring-shine" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#fff" stopOpacity="0" />
        <stop offset=".5" stopColor="#fff" stopOpacity=".95" />
        <stop offset="1" stopColor="#fff" stopOpacity="0" />
      </linearGradient>
      <clipPath id="ring-clipA">
        <rect x="184" y="180" width="34" height="38" />
      </clipPath>
    </defs>
  )
}

/* One metallic band. */
export function Band({ cx, grad }) {
  const { cy, r, band } = G
  return (
    <g>
      <circle cx={cx} cy={cy} r={r} fill="none" stroke="rgba(110,50,30,.28)" strokeWidth={band + 2.5} />
      <circle cx={cx} cy={cy} r={r} fill="none" stroke={`url(#${grad})`} strokeWidth={band} />
      <circle cx={cx} cy={cy} r={r - band / 2 + 0.6} fill="none" stroke="rgba(90,50,10,.45)" strokeWidth="1" />
      <circle cx={cx} cy={cy} r={r + band / 2 - 0.6} fill="none" stroke="rgba(255,250,232,.55)" strokeWidth=".8" />
      <circle cx={cx} cy={cy} r={r - 1.5} fill="none" stroke="rgba(255,255,255,.35)" strokeWidth="1.2" strokeDasharray="2 9" />
      <path d={arc(cx, cy, r + 2, 200, 250)} stroke="#fff" strokeOpacity=".85" strokeWidth="2.4" strokeLinecap="round" fill="none" />
      <path d={arc(cx, cy, r - 2.5, 20, 48)} stroke="#fff" strokeOpacity=".5" strokeWidth="1.6" strokeLinecap="round" fill="none" />
    </g>
  )
}

/* Faceted solitaire sitting on top of ring B. */
export function Diamond({ cx = G.bx }) {
  const top = G.cy - G.r - 4 // band top ≈ 88
  const gy = top - 18 // girdle
  const ty = gy - 10 // table
  const P = [cx, top + 2]
  const L = [cx - 16, gy]
  const R = [cx + 16, gy]
  const M = [cx, gy]
  const T1 = [cx - 9, ty]
  const T2 = [cx + 9, ty]
  const pts = (...a) => a.map((p) => p.join(',')).join(' ')
  return (
    <g>
      {/* prongs / setting */}
      <path d={`M${cx - 13} ${top + 6} L${cx - 14} ${gy - 1} M${cx + 13} ${top + 6} L${cx + 14} ${gy - 1}`} stroke="url(#ring-prong)" strokeWidth="3" strokeLinecap="round" />
      <path d={`M${cx - 10} ${top + 7} Q${cx} ${top - 2} ${cx + 10} ${top + 7}`} stroke="#b88a35" strokeWidth="3" fill="none" />
      {/* pavilion */}
      <polygon points={pts(L, M, P)} fill="#cfe9fb" />
      <polygon points={pts(M, R, P)} fill="#8fb9d9" />
      <polygon points={pts([cx - 8, gy], M, P)} fill="#e9f6ff" opacity=".85" />
      {/* crown */}
      <polygon points={pts(T1, T2, M)} fill="#ffffff" />
      <polygon points={pts(T1, L, M)} fill="#dff1ff" />
      <polygon points={pts(T2, R, M)} fill="#a9cbe6" />
      <polygon points={pts(T1, T2, [cx + 4, ty + 3], [cx - 4, ty + 3])} fill="#f6fbff" />
      <path d={`M${L.join(' ')} L${T1.join(' ')} L${T2.join(' ')} L${R.join(' ')} L${P.join(' ')} Z M${L.join(' ')} H${R[0]}`} fill="none" stroke="#fff" strokeOpacity=".9" strokeWidth=".7" strokeLinejoin="round" />
      <path d={`M${cx - 8} ${gy} L${P.join(' ')} L${cx + 8} ${gy}`} fill="none" stroke="#fff" strokeOpacity=".55" strokeWidth=".6" />
    </g>
  )
}

export const sparklePath = 'M0 -10C1 -2.5 2.5 -1 10 0C2.5 1 1 2.5 0 10C-1 2.5 -2.5 1 -10 0C-2.5 -1 -1 -2.5 0 -10Z'

export function Sparkle({ x, y, s = 1, className = '', fill = '#fff' }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path className={className} d={sparklePath} fill={fill} />
    </g>
  )
}

/* Velvet ring box. `open` animates lid: closed face folds to the hinge, satin interior unfolds up. */
export function VelvetBox({ open, mono }) {
  const t = { duration: 0.45, ease: [0.22, 1, 0.36, 1] }
  return (
    <g>
      <ellipse cx="200" cy="356" rx="96" ry="10" fill="rgba(110,30,50,.22)" />
      {/* lid interior (satin) — behind the body */}
      <motion.g initial={false} animate={{ scaleY: open ? 1 : 0, opacity: open ? 1 : 0 }} style={{ originY: 1 }} transition={{ ...t, delay: open ? 0.38 : 0 }}>
        <path d="M128 292 L136 214 Q200 204 264 214 L272 292Z" fill="url(#ring-lid)" />
        <path d="M136 288 L142 222 Q200 213 258 222 L264 288Z" fill="url(#ring-satin)" />
        <path d="M150 232 Q200 224 250 232" stroke="#d4a24c" strokeWidth="1" fill="none" opacity=".7" />
        <text x="200" y="262" textAnchor="middle" className="ring__box-mono">{mono}</text>
      </motion.g>
      {/* body */}
      <path d="M126 296 h148 v46 a10 10 0 0 1 -10 10 h-128 a10 10 0 0 1 -10 -10z" fill="url(#ring-velvet)" />
      <path d="M126 306 h148" stroke="#e7c77a" strokeWidth="1.6" />
      <path d="M132 346 h136" stroke="#e7c77a" strokeWidth=".8" opacity=".6" />
      {/* cushion */}
      <path d="M132 292 h136 v12 h-136z" fill="url(#ring-cushion)" />
      <path d="M140 298 h120" stroke="#5c0f2c" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M140 296.6 h120" stroke="#f3a8c0" strokeWidth=".7" opacity=".6" />
      {/* clasp */}
      <rect x="192" y="303" width="16" height="9" rx="2" fill="url(#ring-prong)" />
      {/* lid (closed) */}
      <motion.g initial={false} animate={{ scaleY: open ? 0 : 1 }} style={{ originY: 1 }} transition={{ ...t, delay: open ? 0 : 0.3 }}>
        <path d="M122 296 v-20 a12 12 0 0 1 12 -12 h132 a12 12 0 0 1 12 12 v20z" fill="url(#ring-lid)" />
        <path d="M128 272 Q200 262 272 272" stroke="#fff" strokeOpacity=".25" strokeWidth="2" fill="none" />
        <path d="M122 293 h156" stroke="#e7c77a" strokeWidth="1.6" />
      </motion.g>
    </g>
  )
}

export function Heart({ className = '', style }) {
  return (
    <svg className={className} style={style} viewBox="0 0 24 22" aria-hidden="true">
      <path d="M12 21C5 15.4 1 11.7 1 7.2 1 3.8 3.6 1.2 6.8 1.2c2.1 0 4 1.1 5.2 2.9 1.2-1.8 3.1-2.9 5.2-2.9 3.2 0 5.8 2.6 5.8 6 0 4.5-4 8.2-11 13.8z" fill="currentColor" />
      <path d="M5 5.5c1-1.4 2.6-1.9 4-1.3" stroke="#fff" strokeOpacity=".7" strokeWidth="1.3" strokeLinecap="round" fill="none" />
    </svg>
  )
}

export function StarIcon({ className = '', style }) {
  return (
    <svg className={className} style={style} viewBox="-11 -11 22 22" aria-hidden="true">
      <path d={sparklePath} fill="currentColor" />
    </svg>
  )
}
