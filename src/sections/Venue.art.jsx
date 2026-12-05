/* Venue — original sunset illustration of Ayodhya's ghats on the Saryu.
   One SVG (viewBox 1600x900, sliced to cover) built from parallax layers. All ids are prefixed "venue-". */
import { motion } from 'framer-motion'

const WATER = 600 // y of the far bank / waterline

/* ── Small building blocks ─────────────────────────────────────────────────── */

/* Nagara-style shikhara (temple spire) silhouette, base centre (x, y), width w, height h */
function shikhara(x, y, w, h) {
  const hw = w / 2
  return `M${x - hw} ${y}
    C${x - hw} ${y - h * 0.35} ${x - hw * 0.72} ${y - h * 0.72} ${x - hw * 0.22} ${y - h * 0.93}
    L${x - hw * 0.12} ${y - h * 0.96} L${x - hw * 0.12} ${y - h} L${x + hw * 0.12} ${y - h} L${x + hw * 0.12} ${y - h * 0.96}
    L${x + hw * 0.22} ${y - h * 0.93}
    C${x + hw * 0.72} ${y - h * 0.72} ${x + hw} ${y - h * 0.35} ${x + hw} ${y} Z`
}
/* small dome (gumbad) on a drum */
function dome(x, y, w, h) {
  const hw = w / 2
  return `M${x - hw} ${y} C${x - hw} ${y - h * 0.8} ${x - hw * 0.3} ${y - h} ${x} ${y - h} C${x + hw * 0.3} ${y - h} ${x + hw} ${y - h * 0.8} ${x + hw} ${y} Z`
}

/* Chhatri — an open domed pavilion standing on the ghat steps. */
function Chhatri({ x, y, s = 1, lit = false }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x="-30" y="-6" width="60" height="6" fill="#3a0c20" />
      <rect x="-26" y="-50" width="5" height="44" fill="#4a1328" />
      <rect x="21" y="-50" width="5" height="44" fill="#4a1328" />
      <rect x="-2.5" y="-50" width="5" height="44" fill="#4a1328" opacity=".9" />
      {lit && <rect x="-21" y="-46" width="42" height="40" fill="url(#venue-arch)" opacity=".75" />}
      <path d="M-34 -50h68l-6 -8h-56z" fill="#3a0c20" />
      <path d="M-34 -50h68" stroke="#f3a55a" strokeWidth="1.4" opacity=".8" />
      <path d={dome(0, -58, 52, 30)} fill="#3f0e24" />
      <path d="M-14 -82c6-4 22-4 28 2" stroke="#f7b35a" strokeWidth="1.6" fill="none" opacity=".7" />
      <path d="M0 -88v-10" stroke="#3f0e24" strokeWidth="3" />
      <circle cx="0" cy="-100" r="3.4" fill="#e9a043" />
    </g>
  )
}

/* A boat with a standing boatman, oar and small canopy. */
function Boat({ x, y, s = 1, flip = false, dur = 7, drift = 40, delay = 0 }) {
  return (
    <motion.g
      initial={{ x: 0 }}
      animate={{ x: [0, drift, 0] }}
      transition={{ duration: dur * 3, repeat: Infinity, ease: 'easeInOut', delay }}
    >
      <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
        <g className="venue__bob" style={{ animationDuration: `${dur / 2}s`, animationDelay: `${-delay}s` }}>
          {/* reflection */}
          <ellipse cx="0" cy="10" rx="88" ry="7" fill="#120515" opacity=".35" />
          {/* canopy */}
          <path d="M-46 -6v-30M-6 -6v-30" stroke="#2a0816" strokeWidth="2.4" />
          <path d="M-54 -36c14-12 46-12 56 0z" fill="#2a0816" />
          <path d="M-54 -36c14-12 46-12 56 0" stroke="#f08a3a" strokeWidth="1.2" fill="none" opacity=".7" />
          {/* hull */}
          <path d="M-92 -12c18 16 46 20 92 20s72-6 96-26c-6 10-10 16-14 18-26 14-56 16-84 16-36 0-70-6-90-28z" fill="#1e0612" />
          <path d="M-90 -10c30 10 70 13 100 13s56-4 82-18" stroke="#f3a55a" strokeWidth="1.3" fill="none" opacity=".8" />
          {/* boatman */}
          <g transform="translate(58 -4)">
            <circle cx="0" cy="-48" r="6" fill="#1e0612" />
            <path d="M-6 -40h12l3 26h-18z" fill="#1e0612" />
            <path d="M-4 -14l-2 14M4 -14l2 14" stroke="#1e0612" strokeWidth="3.2" />
            <g className="venue__oar">
              <path d="M2 -34l30 64" stroke="#1e0612" strokeWidth="2.4" strokeLinecap="round" />
              <path d="M28 22l8 16 5-3-6-15z" fill="#1e0612" />
            </g>
          </g>
        </g>
      </g>
    </motion.g>
  )
}

/* A floating deep-daan diya on a leaf bowl, with a glow. */
export function FloatDiya({ x, y, s = 1, dur = 4, delay = 0 }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <g className="venue__bob" style={{ animationDuration: `${dur}s`, animationDelay: `${-delay}s` }}>
        <circle cx="0" cy="-10" r="34" fill="url(#venue-lampglow)" className="venue__glow" style={{ animationDelay: `${-delay * 0.7}s` }} />
        <ellipse cx="0" cy="8" rx="22" ry="4" fill="url(#venue-lampglow)" opacity=".7" />
        <path d="M-17 -2c4 8 30 8 34 0l-4 6c-8 5-18 5-26 0z" fill="#3f5a1c" />
        <path d="M-12 -3c2 5 22 5 24 0z" fill="#b8542a" />
        <path className="venue__flame" d="M0 -22c4 5 5 9 5 12a5 5 0 0 1-10 0c0-3 1-7 5-12z" fill="url(#venue-flame)" />
      </g>
    </g>
  )
}

/* Reusable defs (gradients) — rendered once inside the scene SVG. */
function Defs() {
  return (
    <defs>
      <linearGradient id="venue-sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#1c0a30" />
        <stop offset=".28" stopColor="#3d1240" />
        <stop offset=".46" stopColor="#7c1e3e" />
        <stop offset=".58" stopColor="#c2453a" />
        <stop offset=".64" stopColor="#ee8a3c" />
        <stop offset=".68" stopColor="#ffc56a" />
        <stop offset="1" stopColor="#ffc56a" />
      </linearGradient>
      <radialGradient id="venue-sun" cx="50%" cy="45%" r="55%">
        <stop offset="0" stopColor="#fffbe6" />
        <stop offset=".55" stopColor="#ffe08a" />
        <stop offset="1" stopColor="#f7a23b" />
      </radialGradient>
      <radialGradient id="venue-sunglow" cx="50%" cy="50%" r="50%">
        <stop offset="0" stopColor="#ffd88a" stopOpacity=".85" />
        <stop offset=".35" stopColor="#ffb25a" stopOpacity=".38" />
        <stop offset="1" stopColor="#ff8a3a" stopOpacity="0" />
      </radialGradient>
      <linearGradient id="venue-water" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#f0a04c" />
        <stop offset=".12" stopColor="#d06a3e" />
        <stop offset=".38" stopColor="#8a2a3c" />
        <stop offset=".7" stopColor="#4a1236" />
        <stop offset="1" stopColor="#22092a" />
      </linearGradient>
      <linearGradient id="venue-far" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#8e3148" />
        <stop offset="1" stopColor="#a9473f" />
      </linearGradient>
      <linearGradient id="venue-mid" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#5a1830" />
        <stop offset="1" stopColor="#3a0c22" />
      </linearGradient>
      <linearGradient id="venue-arch" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#ffcf7a" stopOpacity=".9" />
        <stop offset="1" stopColor="#f28c28" stopOpacity=".2" />
      </linearGradient>
      <radialGradient id="venue-lampglow" cx="50%" cy="50%" r="50%">
        <stop offset="0" stopColor="#ffe29a" stopOpacity=".95" />
        <stop offset=".4" stopColor="#ffb347" stopOpacity=".35" />
        <stop offset="1" stopColor="#ff9a3c" stopOpacity="0" />
      </radialGradient>
      <linearGradient id="venue-flame" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#fff6c4" />
        <stop offset=".55" stopColor="#ffb703" />
        <stop offset="1" stopColor="#e85d04" />
      </linearGradient>
      <linearGradient id="venue-fade" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#fbefd9" stopOpacity="0" />
        <stop offset="1" stopColor="#fbefd9" stopOpacity="1" />
      </linearGradient>
      <linearGradient id="venue-refl" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#3a0c22" stopOpacity=".55" />
        <stop offset="1" stopColor="#3a0c22" stopOpacity="0" />
      </linearGradient>
    </defs>
  )
}

/* ── Layers ────────────────────────────────────────────────────────────────── */

function Birds() {
  const flock = [
    [0, 0, 1], [34, -14, 0.8], [62, 6, 0.9], [-30, 12, 0.7], [90, -22, 0.65],
  ]
  return (
    <g className="venue__flock">
      {flock.map(([x, y, s], i) => (
        <g key={i} transform={`translate(${x} ${y}) scale(${s})`}>
          <path
            className="venue__wing"
            style={{ animationDelay: `${-i * 0.17}s` }}
            d="M-14 0q7-9 14 0q7-9 14 0"
            stroke="#2a0a22"
            strokeWidth="2.6"
            fill="none"
            strokeLinecap="round"
          />
        </g>
      ))}
    </g>
  )
}

/* Distant skyline — the great temple backlit by the sun, havelis & trees. */
function FarSkyline() {
  const W = WATER - 40
  return (
    <g>
      {/* hazy far trees/havelis band */}
      <path
        d={`M0 ${W} V${W - 40} q30-26 60-6 q20-30 56-4 h30 v-26 h46 v26 q26-34 60-6 q18-22 44 0 h24 v-38 h40 v38
        q30-30 64-4 L520 ${W - 30} V${W} Z`}
        fill="url(#venue-far)"
        opacity=".75"
      />
      <path
        d={`M1080 ${W} V${W - 34} q26-30 58-6 h30 v-30 h50 v30 q30-36 64-4 q24-20 50 0 h30 v-44 h44 v44 q22-28 52-6 q30-30 60-2 L1600 ${W - 40} V${W} Z`}
        fill="url(#venue-far)"
        opacity=".75"
      />
      {/* the great temple — layered shikharas rising behind the sun line */}
      <g fill="url(#venue-far)">
        <rect x="600" y={W - 70} width="400" height="70" />
        <path d={shikhara(800, W - 64, 120, 196)} />
        <path d={shikhara(718, W - 64, 74, 120)} />
        <path d={shikhara(882, W - 64, 74, 120)} />
        <path d={shikhara(650, W - 64, 50, 78)} />
        <path d={shikhara(950, W - 64, 50, 78)} />
        <path d={dome(760, W - 64, 40, 34)} />
        <path d={dome(840, W - 64, 40, 34)} />
        <rect x="586" y={W - 74} width="428" height="10" />
      </g>
      {/* rim light & arches */}
      {/* amalaka bands on the spires */}
      <g stroke="#ffc98a" strokeWidth="1.4" opacity=".4" fill="none">
        {[0.25, 0.45, 0.62, 0.76].map((t, i) => {
          const y = W - 64 - 196 * t
          const hw = 60 * (1 - t * t * 0.78)
          return <path key={i} d={`M${800 - hw} ${y}q${hw} -8 ${hw * 2} 0`} />
        })}
        {[0.3, 0.55].map((t, i) => {
          const y = W - 64 - 120 * t
          const hw = 37 * (1 - t * t * 0.7)
          return (
            <g key={i}>
              <path d={`M${718 - hw} ${y}q${hw} -5 ${hw * 2} 0`} />
              <path d={`M${882 - hw} ${y}q${hw} -5 ${hw * 2} 0`} />
            </g>
          )
        })}
      </g>
      {Array.from({ length: 9 }).map((_, i) => (
        <path key={i} d={`M${622 + i * 44} ${W - 4}v-26a10 10 0 0 1 20 0v26z`} fill="#ffb862" opacity=".38" />
      ))}
      {/* flag on the main spire */}
      <path d={`M800 ${W - 260}v-34`} stroke="#6e2142" strokeWidth="2.4" />
      <path className="venue__flag" d={`M801 ${W - 294}l30 8-30 9z`} fill="#f28c28" />
    </g>
  )
}

/* The ghats — stepped stone stairs across the far bank, chhatris & aarti lamps. */
function Ghats() {
  const steps = [0, 1, 2, 3, 4]
  return (
    <g>
      {/* bank wall / buildings directly on the ghat */}
      <path
        d={`M0 ${WATER - 54} V${WATER - 104} h70 v-24 h18 v24 h90 v-46 l30-18 30 18 v46 h60 V${WATER - 54} Z`}
        fill="#4a1430"
      />
      <path
        d={`M1600 ${WATER - 54} V${WATER - 110} h-80 v-30 h-20 v30 h-80 v-40 l-28-16-28 16 v40 h-56 V${WATER - 54} Z`}
        fill="#4a1430"
      />
      {[[24, -96], [120, -92], [1490, -102], [1400, -92]].map(([x, dy], i) => (
        <rect key={i} x={x} y={WATER + dy} width="14" height="20" rx="7" fill="#ffc46e" opacity=".55" className="venue__twinkle" style={{ animationDelay: `${-i * 0.9}s` }} />
      ))}
      {/* stepped stairs */}
      {steps.map((i) => {
        const y = WATER - 54 + i * 11
        return (
          <g key={i}>
            <rect x="0" y={y} width="1600" height="11" fill={i % 2 ? '#4d1530' : '#5d1b34'} />
            <rect x="0" y={y} width="1600" height="1.6" fill="#f3a55a" opacity={0.55 - i * 0.08} />
          </g>
        )
      })}
      {/* stair landings that step down into the river */}
      <path d={`M380 ${WATER} l40-26h160l40 26z`} fill="#5a1932" />
      <path d={`M1020 ${WATER} l40-26h160l40 26z`} fill="#5a1932" />
      <path d={`M420 ${WATER - 26}h160M1060 ${WATER - 26}h160`} stroke="#f7b35a" strokeWidth="1.6" opacity=".6" />
      {/* chhatris */}
      <Chhatri x={232} y={WATER - 54} s={1.15} lit />
      <Chhatri x={500} y={WATER - 26} s={0.9} />
      <Chhatri x={612} y={WATER - 54} s={0.7} lit />
      <Chhatri x={988} y={WATER - 54} s={0.7} lit />
      <Chhatri x={1100} y={WATER - 26} s={0.9} />
      <Chhatri x={1368} y={WATER - 54} s={1.15} lit />
      {/* aarti lamps along the edge — three groups twinkle out of phase (3 animations, not 34) */}
      {[0, 1, 2].map((k) => (
        <g key={k} fill="#ffd27a" className="venue__twinkle" style={{ animationDelay: `${-k}s` }}>
          {Array.from({ length: 34 }).map((_, i) => (i % 3 === k ? (
            <circle key={i} cx={20 + i * 47 + (i % 3) * 5} cy={WATER - 3} r={i % 4 === 0 ? 2.8 : 2} />
          ) : null))}
        </g>
      ))}
    </g>
  )
}

/* Water: base gradient, sun-path shimmer, scrolling waves. */
function Water() {
  const wave = (y, amp = 5, len = 80) => {
    let d = `M-160 ${y}`
    for (let x = -160; x < 1800; x += len) d += ` q${len / 4} ${-amp} ${len / 2} 0 t${len / 2} 0`
    return d
  }
  return (
    <g>
      <rect x="0" y={WATER} width="1600" height={900 - WATER} fill="url(#venue-water)" />
      <rect x="0" y={WATER} width="1600" height="60" fill="url(#venue-refl)" />
      {/* reflection of the temple */}
      <path d={`M700 ${WATER} h200 l-30 90 h-140z`} fill="#3a0c22" opacity=".18" />
      {/* sun-path shimmer */}
      <g className="venue__sunpath">
        {Array.from({ length: 13 }).map((_, i) => {
          const w = (130 - i * 8) * (i % 2 ? 0.7 : 1)
          return (
            <rect
              key={i}
              x={800 - w / 2 + ((i * 37) % 31) - 15}
              y={WATER + 8 + i * 17}
              width={w}
              height={2.2}
              rx="1.1"
              fill="#ffe3a0"
              opacity={0.9 - i * 0.05}
              className="venue__shimmer"
              style={{ animationDelay: `${-i * 0.31}s` }}
            />
          )
        })}
      </g>
      {/* waves */}
      {[
        [WATER + 30, 3, 60, '#ffd79a', 0.35, 9],
        [WATER + 70, 4, 80, '#ffc27a', 0.26, 12],
        [WATER + 128, 5, 100, '#f7a96a', 0.2, 15],
        [WATER + 200, 6, 120, '#e98d72', 0.16, 19],
      ].map(([y, a, l, c, o, dur], i) => (
        <path
          key={i}
          d={wave(y, a, l)}
          stroke={c}
          strokeWidth={1.6 + i * 0.3}
          fill="none"
          opacity={o}
          className="venue__wave"
          style={{ '--venue-len': `${l}px`, animationDuration: `${dur}s`, animationDirection: i % 2 ? 'reverse' : 'normal' }}
        />
      ))}
    </g>
  )
}

const LAMPS = [
  [600, 690, 0.8, 4.2], [684, 742, 1, 3.6], [760, 666, 0.62, 4.8], [858, 712, 0.86, 3.9],
  [944, 776, 1.08, 4.4], [1010, 686, 0.66, 3.4], [560, 806, 1.15, 4.6], [730, 830, 1.25, 3.8],
  [890, 850, 1.3, 4.1], [1060, 836, 1.1, 3.7], [420, 720, 0.9, 4], [1180, 730, 0.9, 4.3],
  [300, 800, 1.1, 3.9], [1320, 790, 1.1, 4.5],
]

/* Full scene. `layers` = framer motion values for parallax y. `userLamps` = lamps floated by taps. */
export function GhatScene({ layers, userLamps, svgRef, onTap }) {
  return (
    <svg
      ref={svgRef}
      className="venue__svg"
      viewBox="0 0 1600 900"
      preserveAspectRatio="xMidYMax slice"
      onClick={onTap}
      aria-hidden="true"
    >
      <Defs />
      <rect width="1600" height="900" fill="url(#venue-sky)" />
      {/* faint stars high up */}
      <g fill="#fff4d8">
        {[[640, 60], [930, 90], [1080, 40], [520, 130], [1220, 150], [380, 70], [760, 160], [1000, 210], [300, 200], [1400, 90], [200, 110]].map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r={i % 3 ? 1.3 : 2} className="venue__star" style={{ animationDelay: `${-i * 0.7}s` }} />
        ))}
      </g>

      {/* sun */}
      <motion.g style={{ y: layers.sun }}>
        <circle cx="800" cy="440" r="320" fill="url(#venue-sunglow)" />
        <circle cx="800" cy="440" r="96" fill="url(#venue-sun)" />
      </motion.g>

      {/* clouds */}
      <g className="venue__clouds" opacity=".75">
        <path d="M380 300c40-14 120-18 220-6-60 10-150 14-220 6z" fill="#e7735a" />
        <path d="M980 250c60-18 180-20 280-4-80 12-200 14-280 4z" fill="#d85a5a" />
        <path d="M620 370c30-8 100-10 170-2-50 8-120 8-170 2z" fill="#ffad6a" opacity=".7" />
        <path d="M1050 340c30-8 110-10 190-2-60 8-130 8-190 2z" fill="#f79a5e" opacity=".7" />
      </g>

      {/* birds */}
      <motion.g style={{ y: layers.birds }}>
        <g transform="translate(0 250)"><Birds /></g>
        <g transform="translate(0 330) scale(.7)" className="venue__flock-2"><Birds /></g>
      </motion.g>

      {/* far skyline */}
      <motion.g style={{ y: layers.far }}><FarSkyline /></motion.g>

      {/* ghats */}
      <motion.g style={{ y: layers.ghats }}>
        <Ghats />
        <Water />
      </motion.g>

      {/* boats & lamps on the water */}
      <motion.g style={{ y: layers.front }}>
        <Boat x={1000} y={652} s={0.55} flip dur={6} drift={-30} delay={1.2} />
        <Boat x={640} y={760} s={0.9} dur={7} drift={46} />
        {LAMPS.map(([x, y, s, d], i) => <FloatDiya key={i} x={x} y={y} s={s} dur={d} delay={i * 0.6} />)}
        {userLamps.map((l) => (
          <motion.g
            key={l.id}
            initial={{ opacity: 0, scale: 0.3, x: 0, y: -10 }}
            animate={{ opacity: [0, 1, 1, 0], scale: 1, x: l.dx, y: 6 }}
            transition={{ duration: 9, ease: 'easeOut', times: [0, 0.08, 0.8, 1] }}
          >
            <FloatDiya x={l.x} y={l.y} s={l.s} dur={3.6} />
          </motion.g>
        ))}
      </motion.g>

      {/* darkening dusk as you scroll on */}
      <motion.rect width="1600" height="900" fill="#1c0a30" style={{ opacity: layers.dusk }} pointerEvents="none" />
    </svg>
  )
}

/* ── Travel icons ──────────────────────────────────────────────────────────── */
export function PlaneIcon() {
  return (
    <svg viewBox="0 0 64 64" className="venue__ticon" aria-hidden="true">
      <motion.path
        d="M6 48c10-2 18-8 24-16"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeDasharray="3 4"
        strokeLinecap="round"
        initial={{ pathLength: 0 }}
        whileInView={{ pathLength: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 1.2, delay: 0.3 }}
        opacity=".6"
      />
      <g className="venue__plane">
        <path
          d="M52 12c2-2 5-1 4 2l-8 9 4 18-3 3-8-14-8 8 1 6-2 2-4-7-7-4 2-2 6 1 8-8-14-8 3-3 18 4z"
          fill="currentColor"
        />
      </g>
    </svg>
  )
}
export function TrainIcon() {
  return (
    <svg viewBox="0 0 64 64" className="venue__ticon" aria-hidden="true">
      <g className="venue__steam">
        <circle cx="20" cy="10" r="3" fill="currentColor" opacity=".35" />
        <circle cx="14" cy="6" r="2.2" fill="currentColor" opacity=".25" />
      </g>
      <g className="venue__train">
        <rect x="14" y="14" width="36" height="34" rx="8" fill="none" stroke="currentColor" strokeWidth="2.4" />
        <rect x="19" y="20" width="26" height="12" rx="2.5" fill="currentColor" opacity=".25" stroke="currentColor" strokeWidth="1.8" />
        <path d="M32 20v12" stroke="currentColor" strokeWidth="1.8" />
        <circle cx="22" cy="40" r="2.6" fill="currentColor" />
        <circle cx="42" cy="40" r="2.6" fill="currentColor" />
        <path d="M22 48l-6 8M42 48l6 8" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
      </g>
      <path d="M8 58h48" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <path d="M10 61h44" stroke="currentColor" strokeWidth="1.4" strokeDasharray="3 5" className="venue__sleepers" />
    </svg>
  )
}
export function CarIcon() {
  return (
    <svg viewBox="0 0 64 64" className="venue__ticon" aria-hidden="true">
      <g className="venue__car">
        <path d="M8 40v-7l6-2 6-10c1-2 3-3 5-3h14c2 0 4 1 5 3l6 10 6 2v7z" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinejoin="round" />
        <path d="M23 22h7v9h-11zM34 22h6l5 9h-11z" fill="currentColor" opacity=".3" />
        <g className="venue__wheel" style={{ transformOrigin: '20px 42px' }}>
          <circle cx="20" cy="42" r="6" fill="var(--venue-card,#fff8ec)" stroke="currentColor" strokeWidth="2.4" />
          <path d="M20 37v10M15 42h10" stroke="currentColor" strokeWidth="1.4" />
        </g>
        <g className="venue__wheel" style={{ transformOrigin: '44px 42px' }}>
          <circle cx="44" cy="42" r="6" fill="var(--venue-card,#fff8ec)" stroke="currentColor" strokeWidth="2.4" />
          <path d="M44 37v10M39 42h10" stroke="currentColor" strokeWidth="1.4" />
        </g>
      </g>
      <path d="M4 52h56" stroke="currentColor" strokeWidth="1.6" strokeDasharray="6 6" className="venue__road" />
    </svg>
  )
}
