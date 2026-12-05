/* Hero illustration pieces — original inline SVG art for the Ram Mandir dawn scene.
   Every gradient / pattern id is prefixed "hero-". */
import { motion } from 'framer-motion'

/* ── geometry helpers ─────────────────────────────────────────────────────── */
const r = (n) => Math.round(n * 10) / 10
const bez = (a, b, c, d, t) => { const u = 1 - t; return u * u * u * a + 3 * u * u * t * b + 3 * u * t * t * c + t * t * t * d }
const rp = (x, y, w, h) => `M${x} ${y}h${w}v${h}h${-w}Z`
function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296) }

/* Nagara shikhara: convex curvilinear tower, with tier bands, rathas and a lighter central strip. */
function shikhara(cx, by, hw, ty, thw, tiers = 8) {
  const h = by - ty
  const P = [[cx - hw, by], [cx - hw, by - 0.5 * h], [cx - thw - 0.25 * (hw - thw), ty + 0.15 * h], [cx - thw, ty]]
  const m = ([x, y]) => [2 * cx - x, y]
  const f = (p) => `${r(p[0])} ${r(p[1])}`
  const d = `M${f(P[0])}C${f(P[1])} ${f(P[2])} ${f(P[3])}H${r(cx + thw)}C${f(m(P[2]))} ${f(m(P[1]))} ${f(m(P[0]))}Z`
  const at = (t) => [bez(P[0][0], P[1][0], P[2][0], P[3][0], t), bez(P[0][1], P[1][1], P[2][1], P[3][1], t)]
  let tierD = ''
  let tierShadow = ''
  for (let i = 1; i < tiers; i++) {
    const [x, y] = at(i / tiers)
    const sag = (cx - x) * 0.09
    tierD += `M${r(x)} ${r(y)}Q${cx} ${r(y + sag)} ${r(2 * cx - x)} ${r(y)}`
    tierShadow += `M${r(x + 1)} ${r(y + 2.2)}Q${cx} ${r(y + sag + 2.2)} ${r(2 * cx - x - 1)} ${r(y + 2.2)}`
  }
  const ratha = (k) => { let s = ''; for (let i = 0; i <= 10; i++) { const [x, y] = at(i / 10); s += (i ? 'L' : 'M') + `${r(cx - k * (cx - x))} ${r(y)}` } return s }
  const rathaD = ratha(0.64) + ratha(-0.64) + ratha(0.3) + ratha(-0.3)
  let L = ''
  let R = ''
  for (let i = 0; i <= 10; i++) {
    const [x, y] = at(i / 10)
    const w = (cx - x) * 0.17
    L += (i ? 'L' : 'M') + `${r(cx - w)} ${r(y)}`
    R = `L${r(cx + w)} ${r(y)}` + R
  }
  return { d, tierD, tierShadow, rathaD, strip: L + R + 'Z', at, cx, ty, thw }
}

/* Stepped, bell-like mandapa dome (samvarana). */
function dome(cx, by, w, h, tiers = 4) {
  const th = h / tiers
  const wi = (i) => w * (1 - 0.74 * (i / tiers))
  let d = `M${r(cx - w / 2)} ${by}`
  for (let i = 0; i < tiers; i++) {
    const x0 = cx - wi(i) / 2
    const y0 = by - i * th
    const x1 = cx - wi(i + 1) / 2
    d += `Q${r(x0 - 2)} ${r(y0 - th * 0.95)} ${r(x1)} ${r(y0 - th)}`
  }
  d += `H${r(cx + wi(tiers) / 2)}`
  for (let i = tiers - 1; i >= 0; i--) {
    const x0 = cx + wi(i) / 2
    const y0 = by - i * th
    d += `Q${r(x0 + 2)} ${r(y0 - th * 0.95)} ${r(x0)} ${r(y0)}`
  }
  d += 'Z'
  let bands = ''
  for (let i = 1; i < tiers; i++) {
    const y = by - i * th
    const hw = wi(i) / 2 + 1
    bands += `M${r(cx - hw)} ${r(y)}Q${cx} ${r(y + 4)} ${r(cx + hw)} ${r(y)}`
  }
  let ribs = ''
  for (const k of [-0.55, 0, 0.55]) ribs += `M${r(cx + (k * w) / 2)} ${by}L${r(cx + (k * wi(tiers)) / 2)} ${r(by - h)}`
  return { d, bands, ribs, top: by - h, topW: wi(tiers) }
}

const kalashD = (cx, by, s) =>
  `M${r(cx - s * 0.5)} ${by}Q${r(cx - s * 1.15)} ${r(by - s * 0.7)} ${r(cx - s * 0.42)} ${r(by - s * 1.25)}H${r(cx + s * 0.42)}Q${r(cx + s * 1.15)} ${r(by - s * 0.7)} ${r(cx + s * 0.5)} ${by}Z` +
  `M${r(cx - s * 0.62)} ${r(by - s * 1.25)}H${r(cx + s * 0.62)}L${r(cx + s * 0.3)} ${r(by - s * 1.5)}H${r(cx - s * 0.3)}Z` +
  `M${r(cx - s * 0.22)} ${r(by - s * 1.5)}L${cx} ${r(by - s * 2.4)}L${r(cx + s * 0.22)} ${r(by - s * 1.5)}Z`

function Amalaka({ cx, cy, rx, ry }) {
  let ribs = ''
  for (let k = -3; k <= 3; k++) ribs += `M${r(cx + (k * rx) / 4)} ${r(cy - ry * 0.75)}V${r(cy + ry * 0.75)}`
  return (
    <g>
      <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="url(#hero-g-dome)" />
      <path d={ribs} stroke="#9e5a4c" strokeWidth={Math.max(0.6, rx / 30)} opacity=".7" />
    </g>
  )
}

/* ── defs shared by the temple and the reflection ──────────────────────────── */
function TempleDefs() {
  return (
    <defs>
      <linearGradient id="hero-g-sh" x1="0" x2="1" y1="0" y2="0">
        <stop offset="0" stopColor="#b5655f" />
        <stop offset=".28" stopColor="#e39c82" />
        <stop offset=".5" stopColor="#f8cfad" />
        <stop offset=".72" stopColor="#e39c82" />
        <stop offset="1" stopColor="#ad5d5a" />
      </linearGradient>
      <linearGradient id="hero-g-dome" x1="0" x2="1" y1="0" y2="0">
        <stop offset="0" stopColor="#b8675e" />
        <stop offset=".45" stopColor="#f6c8a6" />
        <stop offset=".6" stopColor="#efb894" />
        <stop offset="1" stopColor="#b0605b" />
      </linearGradient>
      <linearGradient id="hero-g-wall" x1="0" x2="0" y1="0" y2="1">
        <stop offset="0" stopColor="#f3c19e" />
        <stop offset="1" stopColor="#d48a73" />
      </linearGradient>
      <linearGradient id="hero-g-plinth" x1="0" x2="0" y1="0" y2="1">
        <stop offset="0" stopColor="#e7a586" />
        <stop offset="1" stopColor="#b9705f" />
      </linearGradient>
      <linearGradient id="hero-g-arch" x1="0" x2="0" y1="0" y2="1">
        <stop offset="0" stopColor="#4a1530" />
        <stop offset=".65" stopColor="#843536" />
        <stop offset="1" stopColor="#d0703f" />
      </linearGradient>
      <radialGradient id="hero-g-sanctum" cx="50%" cy="78%" r="70%">
        <stop offset="0" stopColor="#fff2c0" />
        <stop offset=".35" stopColor="#f7b955" />
        <stop offset=".75" stopColor="#a8452f" />
        <stop offset="1" stopColor="#4d1528" />
      </radialGradient>
      <linearGradient id="hero-g-gold" x1="0" x2="0" y1="0" y2="1">
        <stop offset="0" stopColor="#fff3bf" />
        <stop offset=".5" stopColor="#efbd4c" />
        <stop offset="1" stopColor="#a8741f" />
      </linearGradient>
      <linearGradient id="hero-g-flag" x1="0" x2="1" y1="0" y2="0">
        <stop offset="0" stopColor="#ff9a2e" />
        <stop offset="1" stopColor="#f26419" />
      </linearGradient>
      <radialGradient id="hero-g-glow" cx="50%" cy="50%" r="50%">
        <stop offset="0" stopColor="#ffd77a" stopOpacity=".95" />
        <stop offset="1" stopColor="#ffb347" stopOpacity="0" />
      </radialGradient>
      <pattern id="hero-p-arch" x="173" y="448" width="34" height="70" patternUnits="userSpaceOnUse">
        <path d="M0 0H34V30C34 20 28 13 21 11C14 13 8 20 8 30V70H0Z" fill="#e8a688" />
        <path d="M10 30C10 21 15 15 21 13.5C27 15 32 21 32 30" stroke="#fde3c8" strokeWidth=".9" fill="none" />
        <path d="M2.6 31V64" stroke="#fbd6b6" strokeWidth="1.3" />
        <rect x="0" y="28" width="8" height="3" fill="#f8d0ad" />
        <rect x="0" y="64" width="8" height="6" fill="#c27b67" />
      </pattern>
      <pattern id="hero-p-arch-sm" x="216.5" y="384" width="28" height="48" patternUnits="userSpaceOnUse">
        <path d="M0 0H28V20C28 13 23 9 17.5 8C12 9 7 13 7 20V48H0Z" fill="#eaab8b" />
        <path d="M9 20C9 14 13 10.5 17.5 10C22 10.5 26 14 26 20" stroke="#fde3c8" strokeWidth=".8" fill="none" />
        <rect x="0" y="18" width="7" height="2.5" fill="#f8d0ad" />
      </pattern>
      <pattern id="hero-p-niche" x="128" y="536" width="44" height="40" patternUnits="userSpaceOnUse">
        <path d="M8 36V16Q8 6 16 6Q24 6 24 16V36Z" fill="#b86d5f" stroke="#fbd9bc" strokeWidth="1" />
        <circle cx="34" cy="20" r="5" fill="none" stroke="#fbd9bc" strokeWidth=".9" />
        <circle cx="34" cy="20" r="1.6" fill="#fbd9bc" />
      </pattern>
      <pattern id="hero-p-dentil" x="0" y="0" width="8" height="6" patternUnits="userSpaceOnUse">
        <rect width="4" height="6" fill="#a95f55" />
      </pattern>
    </defs>
  )
}

/* ── temple geometry (viewBox 0 0 1000 620, waterline y=620) ─────────────── */
const MAIN = shikhara(500, 372, 150, 100, 26, 14)
const URU = [
  shikhara(440, 372, 66, 186, 15, 8),
  shikhara(560, 372, 66, 186, 15, 8),
  shikhara(398, 372, 50, 250, 11, 6),
  shikhara(602, 372, 50, 250, 11, 6),
]
const CORNER = [shikhara(232, 372, 34, 262, 9, 6), shikhara(768, 372, 34, 262, 9, 6)]
const DOMES = [dome(340, 372, 132, 70, 4), dome(660, 372, 132, 70, 4), dome(500, 372, 196, 104, 5)]
const PORCH_DOME = dome(500, 410, 74, 34, 3)
const JHAROKHA = [290, 710]
/* bhumi-amalaka discs on the main shikhara's corner edge (left side; mirrored in render) */
const BHUMI = [0.5, 0.63, 0.76, 0.88].map((t) => { const [x, y] = MAIN.at(t); return [r(x + 5), r(y), r(11 - t * 5)] })
/* gavaksha windows up the visible part of the central strip: [y, size] */
const GAVAKSHA = [0.52, 0.66, 0.79].map((t) => [r(MAIN.at(t)[1] + 4), r(11 - t * 6)])
const STAIR_XL = (y) => 448 - ((y - 518) * 52) / 102

const STAIRS = (() => {
  let d = ''
  for (let y = 526; y < 620; y += 8) d += `M${r(STAIR_XL(y))} ${y}H${r(1000 - STAIR_XL(y))}`
  return d
})()

/* paths that "draw" themselves on entrance (also stay as warm rim-light) */
export const OUTLINES = [
  MAIN.d,
  URU[0].d, URU[1].d, URU[2].d, URU[3].d,
  DOMES[2].d, DOMES[0].d, DOMES[1].d,
  CORNER[0].d, CORNER[1].d,
  rp(200, 380, 600, 54),
  rp(160, 442, 680, 76),
  PORCH_DOME.d,
  'M446 518V416H554V518',
  'M110 518H890V528H880V584H904V600H928V620H72V600H96V584H120V528H110Z',
  'M448 518L396 620M552 518L604 620',
]

function ShikharaArt({ s, main }) {
  return (
    <g>
      <path d={s.d} fill="url(#hero-g-sh)" />
      <path d={s.strip} fill="#fbdcbd" opacity=".5" />
      <path d={s.rathaD} stroke="#9c4f4b" strokeWidth={main ? 1.3 : 0.9} fill="none" opacity=".5" />
      <path d={s.tierShadow} stroke="#9c4f4b" strokeWidth={main ? 1.6 : 1} fill="none" opacity=".45" />
      <path d={s.tierD} stroke="#fde6cc" strokeWidth={main ? 1.4 : 1} fill="none" opacity=".75" />
      <Amalaka cx={s.cx} cy={s.ty - (main ? 8 : 3)} rx={s.thw * (main ? 1.38 : 1.4)} ry={main ? 10 : 3.6} />
    </g>
  )
}

function DomeArt({ dm, cx, s = 6 }) {
  return (
    <g>
      <path d={dm.d} fill="url(#hero-g-dome)" />
      <path d={dm.ribs} stroke="#a3584f" strokeWidth=".9" opacity=".45" fill="none" />
      <path d={dm.bands} stroke="#fde3c8" strokeWidth="1.1" opacity=".8" fill="none" />
      <Amalaka cx={cx} cy={dm.top - 3} rx={dm.topW * 0.36 + 2} ry={3.2} />
      <path d={kalashD(cx, dm.top - 6, s)} fill="url(#hero-g-gold)" />
    </g>
  )
}

/* Static stone body — referenced by the reflection via <use href="#hero-temple-body"> */
function TempleBody() {
  return (
    <g id="hero-temple-body">
      {/* main shikhara + urushringa cluster */}
      <ShikharaArt s={MAIN} main />
      <rect x="489" y="74" width="22" height="6" fill="url(#hero-g-gold)" />
      <path d={kalashD(500, 74, 13)} fill="url(#hero-g-gold)" />
      {/* bhumi-amalakas: ribbed corner discs marking each storey of the shikhara */}
      {BHUMI.map(([x, y, rx], i) => (
        <g key={i}>
          <ellipse cx={x} cy={y} rx={rx} ry={rx * 0.36} fill="url(#hero-g-dome)" stroke="#fde3c8" strokeWidth=".7" />
          <ellipse cx={1000 - x} cy={y} rx={rx} ry={rx * 0.36} fill="url(#hero-g-dome)" stroke="#fde3c8" strokeWidth=".7" />
        </g>
      ))}
      {/* gavaksha (horseshoe window) column on the central strip */}
      {GAVAKSHA.map(([y, s], i) => (
        <g key={i}>
          <path d={`M${r(500 - s * 1.35)} ${r(y + s * 1.1)}V${r(y)}Q${r(500 - s * 1.35)} ${r(y - s * 1.45)} 500 ${r(y - s * 1.6)}Q${r(500 + s * 1.35)} ${r(y - s * 1.45)} ${r(500 + s * 1.35)} ${r(y)}V${r(y + s * 1.1)}Z`} fill="#f6caa8" stroke="#a9584f" strokeWidth=".8" />
          <path d={`M${r(500 - s * 0.8)} ${r(y + s * 1.1)}V${r(y + s * 0.1)}Q${r(500 - s * 0.8)} ${r(y - s * 0.8)} 500 ${r(y - s * 0.95)}Q${r(500 + s * 0.8)} ${r(y - s * 0.8)} ${r(500 + s * 0.8)} ${r(y + s * 0.1)}V${r(y + s * 1.1)}Z`} fill="#8e3f45" />
          <circle cx="500" cy={r(y - s * 1.18)} r={r(s * 0.16)} fill="#fff1d4" />
        </g>
      ))}
      {URU.map((s, i) => <ShikharaArt key={i} s={s} />)}

      {/* first floor */}
      <rect x="200" y="380" width="600" height="54" fill="url(#hero-g-wall)" />
      <rect x="216.5" y="384" width="567" height="48" fill="url(#hero-g-arch)" />
      <rect x="216.5" y="384" width="567" height="48" fill="url(#hero-p-arch-sm)" />
      <rect x="200" y="366" width="600" height="7" fill="#e7a586" />
      <rect x="204" y="372" width="592" height="9" fill="#f7cfae" />
      <rect x="208" y="381" width="584" height="3" fill="#8d4446" opacity=".55" />
      {/* jharokha balconies */}
      {JHAROKHA.map((x) => (
        <g key={x}>
          <rect x={x - 16} y="392" width="32" height="34" fill="url(#hero-g-wall)" />
          <path d={`M${x - 10} 426V406Q${x - 10} 398 ${x} 396Q${x + 10} 398 ${x + 10} 406V426Z`} fill="url(#hero-g-sanctum)" />
          <rect x={x - 20} y="388" width="40" height="5" fill="#f7cfae" />
          <rect x={x - 19} y="424" width="38" height="5" fill="#f7cfae" />
          <path d={dome(x, 388, 30, 16, 2).d} fill="url(#hero-g-dome)" />
        </g>
      ))}

      {/* ground floor */}
      <rect x="160" y="442" width="680" height="76" fill="url(#hero-g-wall)" />
      <rect x="173" y="448" width="654" height="70" fill="url(#hero-g-arch)" />
      <rect x="173" y="448" width="654" height="70" fill="url(#hero-p-arch)" />
      <rect x="162" y="442" width="676" height="5" fill="url(#hero-p-dentil)" />
      <rect x="156" y="432" width="688" height="10" fill="#f7cfae" />
      <rect x="160" y="442" width="680" height="2.5" fill="#8d4446" opacity=".5" />
      <rect x="160" y="442" width="13" height="76" fill="#f1bd9a" />
      <rect x="827" y="442" width="13" height="76" fill="#d99178" />

      {/* corner shikharas & domes on the roof */}
      {CORNER.map((s, i) => (
        <g key={i}>
          <ShikharaArt s={s} />
          <path d={kalashD(s.cx, s.ty - 6, 6)} fill="url(#hero-g-gold)" />
        </g>
      ))}
      <DomeArt dm={DOMES[0]} cx={340} />
      <DomeArt dm={DOMES[1]} cx={660} />
      <DomeArt dm={DOMES[2]} cx={500} s={8} />

      {/* entrance porch */}
      <rect x="446" y="416" width="108" height="102" fill="url(#hero-g-wall)" />
      <path d="M462 518V468C462 448 480 436 500 431C520 436 538 448 538 468V518Z" fill="url(#hero-g-sanctum)" />
      <path d="M456 518V468C456 444 478 430 500 425C522 430 544 444 544 468V518" stroke="#fde3c8" strokeWidth="1.4" fill="none" />
      <path d="M449 420V516M551 420V516" stroke="#fbd6b6" strokeWidth="2" />
      <rect x="438" y="409" width="124" height="8" fill="#f7cfae" />
      <rect x="442" y="417" width="116" height="3" fill="#8d4446" opacity=".55" />
      <path d={PORCH_DOME.d} fill="url(#hero-g-dome)" />
      <path d={PORCH_DOME.bands} stroke="#fde3c8" strokeWidth="1" opacity=".8" fill="none" />
      <path d={kalashD(500, PORCH_DOME.top - 1, 5)} fill="url(#hero-g-gold)" />

      {/* plinth (jagati) */}
      <rect x="120" y="528" width="760" height="56" fill="url(#hero-g-plinth)" />
      <rect x="128" y="536" width="744" height="40" fill="url(#hero-p-niche)" />
      <rect x="110" y="518" width="780" height="10" fill="#f8d2b0" />
      <rect x="96" y="584" width="808" height="16" fill="#c98067" />
      <rect x="96" y="584" width="808" height="2" fill="#f6c9a6" />
      <rect x="72" y="600" width="856" height="20" fill="#b06656" />
      <rect x="72" y="600" width="856" height="2" fill="#eab08f" />

      {/* central staircase */}
      <path d="M448 518H552L604 620H396Z" fill="#f2c09d" />
      <path d={STAIRS} stroke="#b56b5c" strokeWidth="1.6" />
      <path d="M440 518H448L396 620H382ZM552 518H560L618 620H604Z" fill="#c27665" />
    </g>
  )
}

/* Dhwaj — saffron flag with a sun mark, waving. (x, y) = pole top. */
function Flag({ x, y, s = 1, poleLen, delay, on }) {
  const w = 58 * s
  const h = 26 * s
  const A = `M${x} ${y}Q${r(x + w * 0.5)} ${r(y - h * 0.18)} ${r(x + w)} ${r(y + h * 0.42)}Q${r(x + w * 0.5)} ${r(y + h * 0.7)} ${x} ${r(y + h)}Z`
  const B = `M${x} ${y}Q${r(x + w * 0.5)} ${r(y + h * 0.28)} ${r(x + w * 0.95)} ${r(y + h * 0.56)}Q${r(x + w * 0.5)} ${r(y + h * 1.06)} ${x} ${r(y + h)}Z`
  return (
    <g>
      <line x1={x} y1={y - 3 * s} x2={x} y2={y + poleLen} stroke="#7a3a1e" strokeWidth={2.2 * s} strokeLinecap="round" />
      <circle cx={x} cy={y - 3 * s} r={2.4 * s} fill="#f3c95a" />
      <motion.g
        initial={{ opacity: 0, scaleX: 0 }}
        animate={on ? { opacity: 1, scaleX: 1 } : { opacity: 0, scaleX: 0 }}
        transition={{ delay, duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        style={{ originX: 0, originY: 0.5 }}
      >
        <motion.path
          fill="url(#hero-g-flag)"
          initial={{ d: A }}
          animate={{ d: [A, B, A] }}
          transition={{ duration: 1.8 + s * 0.4, repeat: Infinity, ease: 'easeInOut', delay: delay * 0.3 }}
        />
        <circle cx={r(x + w * 0.3)} cy={r(y + h * 0.48)} r={r(h * 0.17)} fill="#fff1c2" />
        <circle cx={r(x + w * 0.3)} cy={r(y + h * 0.48)} r={r(h * 0.26)} fill="none" stroke="#fff1c2" strokeWidth={0.9 * s} strokeDasharray={`${r(1.6 * s)} ${r(1.6 * s)}`} />
      </motion.g>
    </g>
  )
}

/* Lamp positions: plinth top + along the stair balustrades (lit from the centre outward). */
const LAMPS = (() => {
  const out = []
  for (const x of [130, 190, 250, 310, 370, 630, 690, 750, 810, 870]) out.push([x, 518])
  for (const y of [545, 575, 606]) { const xl = STAIR_XL(y) - 9; out.push([r(xl), y], [r(1000 - xl), y]) }
  return out.map(([x, y]) => ({ x, y, order: Math.abs(x - 500) / 60 }))
})()

function Lamps({ on, start }) {
  return (
    <g>
      {LAMPS.map((l, i) => (
        <motion.g
          key={i}
          initial={{ opacity: 0 }}
          animate={{ opacity: on ? 1 : 0 }}
          transition={{ delay: start + l.order * 0.12, duration: 0.6 }}
        >
          <circle cx={l.x} cy={l.y - 7} r="13" fill="url(#hero-g-glow)" className="hero__lamp-glow" style={{ animationDelay: `${(i * 0.37) % 1.6}s` }} />
          <path d={`M${l.x - 6} ${l.y - 1}Q${l.x} ${l.y + 6} ${l.x + 6} ${l.y - 1}Z`} fill="#a8471b" />
          <ellipse cx={l.x} cy={l.y - 5.5} rx="2" ry="4.6" fill="#ffe08a" className="hero__lamp-flame" style={{ animationDelay: `${(i * 0.29) % 1.2}s` }} />
        </motion.g>
      ))}
    </g>
  )
}

/* Three temple bells inside the porch arch; `controls` swings them. */
function Bells({ controls }) {
  const bells = [
    { x: 478, y0: 444, len: 12, s: 0.75 },
    { x: 500, y0: 434, len: 18, s: 1 },
    { x: 522, y0: 444, len: 12, s: 0.75 },
  ]
  return (
    <g>
      {bells.map((b, i) => {
        const by = b.y0 + b.len
        const w = 9 * b.s
        const h = 14 * b.s
        return (
          <motion.g key={i} custom={i} animate={controls} style={{ originX: 0.5, originY: 0 }}>
            <g className="hero__bell-idle" style={{ animationDelay: `${i * 0.4}s` }}>
              <line x1={b.x} y1={b.y0} x2={b.x} y2={by} stroke="#7a4a1a" strokeWidth="1.2" strokeDasharray="2 1.2" />
              <path d={`M${b.x - w} ${by + h}Q${b.x - w} ${by} ${b.x} ${by}Q${b.x + w} ${by} ${b.x + w} ${by + h}Q${b.x} ${by + h + 2.5} ${b.x - w} ${by + h}Z`} fill="url(#hero-g-gold)" stroke="#8a5a14" strokeWidth=".6" />
              <circle cx={b.x} cy={by + h + 2.5} r={2.2 * b.s} fill="#a8741f" />
            </g>
          </motion.g>
        )
      })}
    </g>
  )
}

/* The complete temple. Outline draws → fills fade in → flags, lamps. */
export function Temple({ on, T, bells, hinted }) {
  return (
    <>
      <TempleDefs />
      <motion.g
        initial={{ opacity: 0 }}
        animate={{ opacity: on ? 1 : 0 }}
        transition={{ delay: T.fill, duration: 1.4, ease: 'easeOut' }}
        className="hero__hit"
      >
        <TempleBody />
      </motion.g>
      <motion.g
        initial={{ opacity: 1 }}
        animate={{ opacity: on ? 0.5 : 1 }}
        transition={{ delay: T.fill + 1.2, duration: 1.2 }}
        fill="none"
        stroke="#ffe2a8"
        strokeWidth="2.4"
        strokeLinejoin="round"
        style={{ pointerEvents: 'none' }}
      >
        {OUTLINES.map((d, i) => (
          <motion.path
            key={i}
            d={d}
            initial={{ pathLength: 0, opacity: 0 }}
            animate={on ? { pathLength: 1, opacity: 1 } : { pathLength: 0, opacity: 0 }}
            transition={{ pathLength: { delay: T.draw + i * 0.07, duration: 1.5, ease: [0.65, 0, 0.35, 1] }, opacity: { delay: T.draw + i * 0.07, duration: 0.2 } }}
          />
        ))}
      </motion.g>
      <g style={{ pointerEvents: 'none' }}>
        <Flag x={500} y={6} s={1} poleLen={40} delay={T.flags} on={on} />
        <Flag x={CORNER[0].cx} y={208} s={0.55} poleLen={30} delay={T.flags + 0.25} on={on} />
        <Flag x={CORNER[1].cx} y={208} s={0.55} poleLen={30} delay={T.flags + 0.35} on={on} />
        <Flag x={340} y={258} s={0.48} poleLen={30} delay={T.flags + 0.45} on={on} />
        <Flag x={660} y={258} s={0.48} poleLen={30} delay={T.flags + 0.55} on={on} />
        <motion.g initial={{ opacity: 0 }} animate={{ opacity: on ? 1 : 0 }} transition={{ delay: T.fill + 0.4, duration: 0.8 }}>
          <Bells controls={bells} />
        </motion.g>
        {!hinted && (
          <motion.g initial={{ opacity: 0 }} animate={{ opacity: on ? 1 : 0 }} transition={{ delay: T.flags + 1.5 }}>
            <circle cx="500" cy="472" r="36" fill="none" stroke="#fff3c4" strokeWidth="2.4" className="hero__ring-hint" />
            <circle cx="500" cy="472" r="36" fill="none" stroke="#ffd36b" strokeWidth="1.6" className="hero__ring-hint" style={{ animationDelay: '1.3s' }} />
          </motion.g>
        )}
        <Lamps on={on} start={T.lamps} />
      </g>
    </>
  )
}

/* Reflection of the stone body in the Saryu. */
export function Reflection() {
  return (
    <svg className="hero__reflect-svg" viewBox="0 0 1000 620" aria-hidden="true">
      <g transform="translate(0 620) scale(1 -1)">
        <use href="#hero-temple-body" />
      </g>
    </svg>
  )
}

/* ── sun with slowly rotating rays ────────────────────────────────────────── */
const RAYS = (() => {
  let d = ''
  const n = 28
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2
    const len = i % 2 ? 72 : 98
    const sw = i % 2 ? 0.035 : 0.05
    const p = (ang, rr) => `${r(Math.cos(ang) * rr)} ${r(Math.sin(ang) * rr)}`
    d += `M${p(a - sw, 18)}L${p(a, len)}L${p(a + sw, 18)}Z`
  }
  return d
})()

export function Sun() {
  return (
    <>
      <svg className="hero__sun-halo" viewBox="-100 -100 200 200" aria-hidden="true">
        <defs>
          <radialGradient id="hero-g-halo">
            <stop offset="0" stopColor="#fff3c8" stopOpacity=".95" />
            <stop offset=".18" stopColor="#ffd98a" stopOpacity=".75" />
            <stop offset=".45" stopColor="#ffb061" stopOpacity=".28" />
            <stop offset="1" stopColor="#ff8a5c" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="hero-g-ray" cx="50%" cy="50%" r="50%">
            <stop offset=".15" stopColor="#fff0c0" stopOpacity=".55" />
            <stop offset="1" stopColor="#ffd08a" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="hero-g-pulse">
            <stop offset=".55" stopColor="#fff4cf" stopOpacity=".9" />
            <stop offset="1" stopColor="#ffd98a" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="hero-g-disc" cx="45%" cy="40%" r="60%">
            <stop offset="0" stopColor="#fffbe8" />
            <stop offset=".55" stopColor="#ffe08f" />
            <stop offset="1" stopColor="#ffaa4c" />
          </radialGradient>
        </defs>
        <circle r="100" fill="url(#hero-g-halo)" />
      </svg>
      <svg className="hero__sun-rays" viewBox="-100 -100 200 200" aria-hidden="true">
        <path d={RAYS} fill="url(#hero-g-ray)" />
      </svg>
      <svg className="hero__sun-disc" viewBox="-100 -100 200 200" aria-hidden="true">
        <circle r="34" fill="url(#hero-g-pulse)" className="hero__sun-pulse" />
        <circle r="22" fill="url(#hero-g-disc)" />
      </svg>
    </>
  )
}

/* ── distant Ayodhya skyline (trees, ghats, small temples) ────────────────── */
function canopy(x0, x1, base, seed, lo, hi) {
  const rand = rng(seed)
  let x = x0
  let y = base - lo - rand() * (hi - lo)
  let d = `M${x0} 220V${r(y)}`
  while (x < x1) {
    const w = 26 + rand() * 46
    const ny = base - lo - rand() * (hi - lo)
    d += `Q${r(x + w / 2)} ${r(Math.min(y, ny) - 10 - rand() * 16)} ${r(x + w)} ${r(ny)}`
    x += w
    y = ny
  }
  return d + `V220H${x0}Z`
}

const SKY_BACK = (() => {
  let d = canopy(0, 1640, 220, 7, 34, 70)
  for (const [cx, hw, ty] of [[180, 22, 92], [300, 15, 128], [1310, 26, 86], [1450, 16, 122]]) d += shikhara(cx, 200, hw, ty, 4).d
  for (const [cx, w, h] of [[400, 70, 40], [1180, 80, 44]]) d += dome(cx, 196, w, h, 3).d + rp(cx - w / 2 - 6, 196, w + 12, 24)
  return d
})()
const SKY_FRONT = (() => {
  let d = canopy(0, 1640, 220, 31, 10, 34)
  // ghat houses with chhatris
  for (const [x, w, h] of [[30, 90, 62], [150, 70, 48], [1380, 84, 58], [1490, 100, 70]]) {
    d += rp(x, 220 - h, w, h)
    d += dome(x + w / 2, 220 - h, w * 0.5, 18, 2).d
  }
  return d
})()

export function Skyline() {
  return (
    <svg className="hero__skyline-svg" viewBox="0 0 1600 220" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <path d={SKY_BACK} fill="#a1527a" opacity=".55" />
      <path d={SKY_FRONT} fill="#5c2552" opacity=".8" />
    </svg>
  )
}

/* ── clouds & birds ───────────────────────────────────────────────────────── */
export function Cloud({ className, style }) {
  return (
    <svg className={className} style={style} viewBox="0 0 220 70" aria-hidden="true">
      <path d="M14 60C2 60 2 44 16 43C14 30 32 24 42 33C46 16 72 10 84 26C92 8 126 6 134 28C146 18 168 22 168 38C182 32 204 40 198 54C214 56 212 62 202 62Z" fill="url(#hero-g-cloud)" />
    </svg>
  )
}

export function Birds() {
  const b = [[0, 0, 1], [26, 10, 0.8], [-22, 14, 0.85], [48, 22, 0.65], [8, 30, 0.7]]
  return (
    <svg className="hero__birds-svg" viewBox="-40 -20 110 70" aria-hidden="true">
      {b.map(([x, y, s], i) => (
        <g key={i} transform={`translate(${x} ${y}) scale(${s})`}>
          <path className="hero__bird" style={{ animationDelay: `${i * 0.13}s` }} d="M-10 0Q-5 -6 0 1Q5 -6 10 0Q5 -3 0 3Q-5 -3 -10 0Z" fill="#3a1435" />
        </g>
      ))}
    </svg>
  )
}

/* ── river details ────────────────────────────────────────────────────────── */
/* Sun-path glints: short broken dashes that widen towards the viewer, jittered so they read as water, not stairs. */
const GLINTS = (() => {
  const rand = rng(11)
  const out = []
  for (let i = 0; i < 9; i++) {
    const y = 4 + i * 11 + rand() * 4
    const spread = 10 + i * 6
    const n = i < 3 ? 1 : 2
    for (let k = 0; k < n; k++) {
      const w = 6 + rand() * (8 + i * 2.2)
      const cx = (rand() - 0.5) * spread
      out.push({ x: r(cx - w / 2), y: r(y), w: r(w), h: r(1.4 + rand() * 1.2), d: r((i * 0.23 + k * 0.7) % 2) })
    }
  }
  return out
})()

export function Glitter() {
  return (
    <svg className="hero__glitter" viewBox="-60 0 120 100" preserveAspectRatio="none" aria-hidden="true">
      {GLINTS.map((g, i) => (
        <rect key={i} className="hero__glint" style={{ animationDelay: `${g.d}s` }} x={g.x} y={g.y} width={g.w} height={g.h} rx={g.h / 2} fill="#fff0c2" />
      ))}
    </svg>
  )
}

export function FloatDiya({ className, style }) {
  return (
    <svg className={className} style={style} viewBox="0 0 40 34" aria-hidden="true">
      <circle cx="20" cy="15" r="14" fill="url(#hero-g-fglow)" />
      <path d="M4 24Q20 34 36 24Q28 21 20 22Q12 21 4 24Z" fill="#3f6b25" />
      <path d="M11 24Q20 29 29 24Q20 20 11 24Z" fill="#c0581e" />
      <ellipse className="hero__lamp-flame" cx="20" cy="17" rx="2.4" ry="5.5" fill="#ffe08a" />
    </svg>
  )
}

/* Ghat steps for the foreground corners (left; mirror with CSS for right). */
const GHAT_STEPS = [[30, 130], [54, 176], [78, 220], [102, 262], [126, 300]] // [top y, right edge x]
const ghatEdge = (y) => { let e = 130; for (const [ty, x] of GHAT_STEPS) if (y >= ty) e = x; return e }
const GHAT_COURSES = (() => {
  let d = ''
  for (let y = 54, row = 0; y < 240; y += 12, row++) {
    const e = ghatEdge(y)
    d += `M0 ${y}H${e - 2}`
    for (let x = (row % 2 ? 17 : 0) + 22; x < e - 6; x += 34) d += `M${x} ${y}v12`
  }
  return d
})()
const GHAT_RISERS = GHAT_STEPS.map(([y, x]) => rp(0, y + 1.5, x, 7)).join('')

export function Ghat({ className }) {
  return (
    <svg className={className} viewBox="0 0 300 240" aria-hidden="true">
      <path d="M0 240V30H130V54H176V78H220V102H262V126H300V240Z" fill="url(#hero-g-ghat)" />
      {/* shadowed risers under each tread, stone courses with staggered joints */}
      <path d={GHAT_RISERS} fill="#2b1026" opacity=".28" />
      <path d={GHAT_COURSES} stroke="#2b1026" strokeWidth=".9" opacity=".32" fill="none" />
      {/* carved frieze on the top platform face */}
      <rect x="0" y="33" width="128" height="15" fill="#c98476" opacity=".55" />
      {[12, 34, 56, 78, 100, 120].map((x) => (
        <g key={x}>
          <circle cx={x} cy="40.5" r="4.4" fill="none" stroke="#f3c5a8" strokeWidth=".9" opacity=".8" />
          <circle cx={x} cy="40.5" r="1.4" fill="#f3c5a8" opacity=".8" />
        </g>
      ))}
      {/* sunlit nosing on each tread */}
      <path d="M0 30H130M130 54H176M176 78H220M220 102H262M262 126H300" stroke="#f4b896" strokeWidth="2.2" opacity=".85" />
      <path d="M130 30V54M176 54V78M220 78V102M262 102V126" stroke="#e7a08a" strokeWidth="1" opacity=".5" />
      {/* brass lota + marigolds on the platform, loose petals on the steps */}
      <path d="M108 30Q100 30 101 22Q102 16 108 15H106V12H116V15H114Q120 16 121 22Q122 30 114 30Z" fill="url(#hero-g-brass)" />
      <path d="M103 21Q111 25 119 21" stroke="#fff1c2" strokeWidth=".8" fill="none" opacity=".7" />
      {[[30, 24, 6, '#f7b32b'], [62, 24, 6, '#f28c28'], [86, 25, 5, '#f7b32b'], [46, 27, 4, '#e75480'], [74, 27, 4, '#e75480']].map(([x, y, rr, c]) => (
        <g key={x}>
          <circle cx={x} cy={y} r={rr} fill={c} />
          <circle cx={x} cy={y} r={rr * 0.45} fill="#ffffff" opacity=".18" />
        </g>
      ))}
      {[[150, 51], [160, 52], [196, 75], [238, 99], [282, 123], [246, 100]].map(([x, y], i) => (
        <ellipse key={i} cx={x} cy={y} rx="3" ry="1.8" fill={i % 2 ? '#e75480' : '#f7b32b'} transform={`rotate(${i * 37} ${x} ${y})`} />
      ))}
    </svg>
  )
}

/* Gradients used by several small scene pieces (rendered once). */
export function SceneDefs() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="hero-g-cloud" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#9a4d7c" stopOpacity=".5" />
          <stop offset="1" stopColor="#ffb98f" stopOpacity=".85" />
        </linearGradient>
        <radialGradient id="hero-g-fglow">
          <stop offset="0" stopColor="#ffd77a" stopOpacity=".9" />
          <stop offset="1" stopColor="#ffb347" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="hero-g-ghat" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#b56e66" />
          <stop offset=".35" stopColor="#7a3f52" />
          <stop offset="1" stopColor="#2e1230" />
        </linearGradient>
        <linearGradient id="hero-g-brass" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#a8741f" />
          <stop offset=".45" stopColor="#ffe08f" />
          <stop offset="1" stopColor="#9a6618" />
        </linearGradient>
      </defs>
    </svg>
  )
}
