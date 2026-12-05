/* Closing — night skyline of the Ram Mandir & Saryu ghats (original inline SVG).
   viewBox 0 -150 1600 530: temple + town above the ghat steps, river below.
   All gradient ids are prefixed "closing-". */

export const SKY = { top: -150, h: 530, G: 226 } // G = ground line (temple plinth base)
const { G } = SKY
const STEP = 18
export const WATER = G + STEP * 3 // 280: where the river starts
export const STEP_LOW = G + STEP * 2 // top of the lowest step — the diyas sit here

/* Nagara shikhara silhouette, base centre (x, y) */
const sh = (x, y, w, h) => {
  const hw = w / 2
  return `M${x - hw} ${y}C${x - hw} ${y - h * 0.38} ${x - hw * 0.7} ${y - h * 0.74} ${x - hw * 0.2} ${y - h * 0.94}L${x} ${y - h}L${x + hw * 0.2} ${y - h * 0.94}C${x + hw * 0.7} ${y - h * 0.74} ${x + hw} ${y - h * 0.38} ${x + hw} ${y}Z`
}
const dome = (x, y, w, h) =>
  `M${x - w / 2} ${y}C${x - w / 2} ${y - h * 0.8} ${x - w * 0.15} ${y - h} ${x} ${y - h}C${x + w * 0.15} ${y - h} ${x + w / 2} ${y - h * 0.8} ${x + w / 2} ${y}Z`

/* horizontal amalaka bands that follow a spire's curve */
function Bands({ x, y, w, h, at }) {
  return at.map((t, i) => {
    const yy = y - h * t
    const hw = (w / 2) * (1 - t * t * 0.82)
    return <path key={i} d={`M${x - hw} ${yy}q${hw} ${-h * 0.035} ${hw * 2} 0`} />
  })
}

/* kalash finial on a spire top */
const Kalash = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-5 0h10l-2 -6h-6z" />
    <circle cx="0" cy="-10" r="5" />
    <path d="M0 -15v-9" strokeWidth="2" />
    <circle cx="0" cy="-25" r="1.8" />
  </g>
)

/* open domed pavilion with a lamp-lit interior */
function Chhatri({ x, y, s = 1 }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-25 -6V-44q0-12 25-14q25 2 25 14V-6z" fill="url(#closing-lit)" opacity=".42" className="closing__win" />
      <circle cx="0" cy="-22" r="3" fill="#fff1c2" opacity=".85" />
      <g fill="url(#closing-sil)">
        <rect x="-36" y="-6" width="72" height="6" />
        <rect x="-32" y="-60" width="7" height="56" />
        <rect x="25" y="-60" width="7" height="56" />
        <path d="M-40 -60h80l-6 -9h-68z" />
        <path d={dome(0, -69, 60, 38)} />
      </g>
      <path d="M-40 -60h80" stroke="#f7b32b" strokeOpacity=".45" strokeWidth="1.2" />
      <path d="M-18 -96c8-5 28-5 36 2" stroke="#f7b32b" strokeOpacity=".3" strokeWidth="1.2" fill="none" />
      <path d="M0 -107v-12" stroke="#1d0d33" strokeWidth="3" />
      <circle cx="0" cy="-121" r="3" fill="#f7b32b" opacity=".7" />
    </g>
  )
}

/* slender palm */
function Palm({ x, y, s = 1, flip = false }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`} fill="none" stroke="#120822" strokeLinecap="round">
      <path d="M0 0c4-40 2-80 16-128" strokeWidth="8" />
      <g strokeWidth="5" transform="translate(16 -128)">
        <path d="M0 0c-20-12-46-10-64 6" />
        <path d="M0 0c-14-22-36-30-58-24" />
        <path d="M0 0c4-22 18-36 40-38" />
        <path d="M0 0c20-10 44-4 60 14" />
        <path d="M0 0c16 4 30 20 34 40" />
        <path d="M0 0c-12 6-24 22-26 40" />
      </g>
    </g>
  )
}

/* low haveli rooftops with a few lit windows */
function Town({ flip = false }) {
  const t = flip ? 'translate(1600 0) scale(-1 1)' : undefined
  const y = G
  return (
    <g transform={t}>
      <path
        fill="url(#closing-far)"
        d={`M0 ${y} V${y - 86} h54 v-26 h34 v26 h46 v-44 l26-18 26 18 v44 h40 v-30 q24-26 48 0 v30 h56 v-52 h30 v52 h40 V${y} Z`}
      />
      {[[18, -70], [64, -98], [110, -70], [176, -100], [262, -70], [330, -96], [354, -70]].map(([wx, wy], i) => (
        <rect key={i} x={wx} y={y + wy} width="9" height="14" rx="4.5" fill="#ffc46e" opacity=".55" className="closing__win" style={{ animationDelay: `${-i * 0.8}s` }} />
      ))}
    </g>
  )
}

export function Skyline() {
  const base = G - 70 // spire base (top of the mandapa cornice)
  const spires = [
    [800, 156, 232, [0.22, 0.4, 0.56, 0.7, 0.82]],
    [694, 96, 150, [0.3, 0.52, 0.7]],
    [906, 96, 150, [0.3, 0.52, 0.7]],
    [612, 62, 96, [0.36, 0.62]],
    [988, 62, 96, [0.36, 0.62]],
  ]
  return (
    <svg className="closing__skyline" viewBox={`0 ${SKY.top} 1600 ${SKY.h}`} preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <defs>
        <linearGradient id="closing-sil" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#241040" />
          <stop offset="1" stopColor="#0d061b" />
        </linearGradient>
        <linearGradient id="closing-far" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2f1449" />
          <stop offset="1" stopColor="#1a0b2e" />
        </linearGradient>
        <radialGradient id="closing-halo" cx="50%" cy="60%" r="50%">
          <stop offset="0" stopColor="#f7a23b" stopOpacity=".55" />
          <stop offset=".5" stopColor="#e75480" stopOpacity=".14" />
          <stop offset="1" stopColor="#f7b32b" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="closing-lit" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffd27a" />
          <stop offset="1" stopColor="#f28c28" stopOpacity=".55" />
        </linearGradient>
        <radialGradient id="closing-door" cx="50%" cy="70%" r="60%">
          <stop offset="0" stopColor="#fff1c2" />
          <stop offset=".45" stopColor="#ffc15a" />
          <stop offset="1" stopColor="#e0701e" />
        </radialGradient>
        <linearGradient id="closing-water" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#24103f" />
          <stop offset="1" stopColor="#0a0514" />
        </linearGradient>
        <radialGradient id="closing-wglow" cx="50%" cy="0%" r="70%">
          <stop offset="0" stopColor="#f7a23b" stopOpacity=".42" />
          <stop offset="1" stopColor="#f7a23b" stopOpacity="0" />
        </radialGradient>
      </defs>

      <ellipse cx="800" cy="120" rx="600" ry="280" fill="url(#closing-halo)" />

      <Town />
      <Town flip />

      <Palm x={448} y={G} s={1.05} />
      <Palm x={1152} y={G} s={0.95} flip />
      <Palm x={150} y={G} s={0.8} flip />
      <Palm x={1470} y={G} s={0.8} />

      <Chhatri x={318} y={G} s={1.05} />
      <Chhatri x={1282} y={G} s={1.05} />

      {/* ── the temple ── */}
      <g fill="url(#closing-sil)" stroke="#f7b32b" strokeOpacity=".28" strokeWidth="1.4">
        {spires.map(([x, w, h], i) => <path key={i} d={sh(x, base, w, h)} />)}
        <path d={dome(746, base, 48, 44)} />
        <path d={dome(854, base, 48, 44)} />
        <rect x="548" y={G - 70} width="504" height="12" />
        <rect x="566" y={G - 58} width="468" height="58" />
      </g>
      {/* spire carving: ribs + amalaka bands */}
      <g fill="none" stroke="#f7b32b" strokeOpacity=".24" strokeWidth="1.1">
        <path d={`M800 ${base}V${base - 232 * 0.92}`} />
        <path d={`M770 ${base}C768 ${base - 90} 778 ${base - 160} 792 ${base - 212}`} />
        <path d={`M830 ${base}C832 ${base - 90} 822 ${base - 160} 808 ${base - 212}`} />
        {spires.map(([x, w, h, at], i) => <Bands key={i} x={x} y={base} w={w} h={h} at={at} />)}
      </g>
      {/* finials */}
      <g fill="#c98f3c" stroke="#c98f3c" opacity=".85">
        {spires.slice(1).map(([x, , h], i) => <Kalash key={i} x={x} y={base - h} s={0.7} />)}
      </g>
      {/* small lit niches on the main spire */}
      <g fill="url(#closing-lit)" opacity=".6">
        <path d={`M792 ${base - 40}v-18a8 8 0 0 1 16 0v18z`} className="closing__win" />
        <path d={`M794 ${base - 112}v-12a6 6 0 0 1 12 0v12z`} className="closing__win" style={{ animationDelay: '-1.4s' }} />
      </g>
      {/* arcade arches + glowing sanctum door */}
      {Array.from({ length: 9 }).map((_, i) => {
        if (i === 4) return null
        const x = 590 + i * 50
        return <path key={i} d={`M${x} ${G - 4}v-26a10 10 0 0 1 20 0v26z`} fill="#f7b32b" opacity=".48" className="closing__win" style={{ animationDelay: `${-i * 0.6}s` }} />
      })}
      <ellipse cx="800" cy={G - 22} rx="54" ry="34" fill="url(#closing-halo)" />
      <path d={`M784 ${G - 2}v-34a16 16 0 0 1 32 0v34z`} fill="url(#closing-door)" />
      {/* roofline lamps */}
      {[0, 1, 2].map((k) => (
        <g key={k} fill="#ffd27a" className="closing__twinkle" style={{ animationDelay: `${-k * 1.1}s` }}>
          {Array.from({ length: 9 }).map((_, i) => (
            <circle key={i} cx={556 + (i * 3 + k) * 18.5} cy={G - 72} r="2.2" />
          ))}
        </g>
      ))}
      {/* kalash + flag on the main spire */}
      <g fill="#d9a24a" stroke="#d9a24a"><Kalash x={800} y={base - 232} s={1.1} /></g>
      <path d={`M800 ${base - 258}v-34`} stroke="#3a1d55" strokeWidth="3" />
      <path className="closing__flag" d={`M801 ${base - 292}c12 2 22 8 34 9-10 4-22 6-34 12z`} fill="#f28c28" />

      {/* ── ghat steps ── */}
      {[0, 1, 2].map((i) => (
        <g key={i}>
          <rect x="0" y={G + i * STEP} width="1600" height={STEP} fill={['#1d0f33', '#170b2b', '#120822'][i]} />
          <path d={`M0 ${G + i * STEP}h1600`} stroke="#f7b32b" strokeOpacity={0.36 - i * 0.07} strokeWidth="1.4" />
        </g>
      ))}
      {/* stone posts along the ghat */}
      <g fill="#241240">
        {[120, 240, 520, 1080, 1360, 1480].map((x) => <rect key={x} x={x - 5} y={G - 16} width="10" height="16" rx="2" />)}
      </g>

      {/* ── the Saryu ── */}
      <rect x="0" y={WATER} width="1600" height={SKY.top + SKY.h - WATER} fill="url(#closing-water)" />
      <rect x="0" y={WATER} width="1600" height="90" fill="url(#closing-wglow)" />
      <g transform={`translate(0 ${WATER * 2}) scale(1 -1)`} fill="#f7b32b" opacity=".045">
        <path d={sh(800, WATER, 156, 110)} />
        <path d={sh(694, WATER, 96, 72)} />
        <path d={sh(906, WATER, 96, 72)} />
      </g>
      <g stroke="#ffd27a" strokeLinecap="round" fill="none">
        {[[640, 18, 120], [860, 30, 90], [720, 52, 70], [520, 40, 60], [1020, 46, 80], [300, 24, 50], [1240, 22, 60]].map(([x, dy, w], i) => (
          <path key={i} d={`M${x} ${WATER + dy}h${w}`} strokeWidth="1.6" opacity=".35" className="closing__ripple" style={{ animationDelay: `${-i * 0.7}s` }} />
        ))}
      </g>
      <path d={`M0 ${WATER}h1600`} stroke="#f7b32b" strokeOpacity=".2" strokeWidth="1" />
    </svg>
  )
}
