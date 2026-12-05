/* Couple section artwork: jharokha (Rajasthani arch-window) frames and the
   stylised groom / bride portraits that sit inside them. All SVG ids are
   prefixed with "couple-" so they never collide with other sections. */
import { motion, useTransform } from 'framer-motion'

/* ── geometry helpers ──────────────────────────────────────────────────────── */
const bez = (a, b, c, d, t) => {
  const u = 1 - t
  return [
    u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0],
    u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1],
  ]
}
const r1 = (n) => Math.round(n * 10) / 10

/* Multifoil (cusped) arch opening: smooth ogee sampled into lobes. */
function cuspedArch() {
  const L = [[56, 172], [56, 128], [94, 104], [150, 90]]
  const R = [[150, 90], [206, 104], [244, 128], [244, 172]]
  const pts = []
  const n = 5
  for (let i = 0; i <= n; i++) pts.push(bez(...L, i / n))
  for (let i = 1; i <= n; i++) pts.push(bez(...R, i / n))
  let d = `M56 352 V${pts[0][1]}`
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1]
    const [x, y] = pts[i]
    const r = Math.hypot(x - x0, y - y0) * 0.6
    d += ` A${r1(r)} ${r1(r)} 0 0 1 ${r1(x)} ${r1(y)}`
  }
  return d + ' V352 Z'
}
const ARCH = cuspedArch()
const OUTER = 'M24 362 V98 Q24 74 48 70 H252 Q276 74 276 98 V362 Z'

/* points along a quadratic curve — for pearl strands / bead necklaces */
const quadPts = (a, c, b, n) =>
  Array.from({ length: n }, (_, i) => {
    const t = (i + 0.5) / n
    const u = 1 - t
    return [u * u * a[0] + 2 * u * t * c[0] + t * t * b[0], u * u * a[1] + 2 * u * t * c[1] + t * t * b[1]]
  })

const HAIR = '#2a1410'

/* ── shared face ───────────────────────────────────────────────────────────── */
function Face({ skin, shade, bride }) {
  return (
    <g>
      {/* neck */}
      <path d="M106 168 L106 204 Q120 214 134 204 L134 168 Z" fill={shade} />
      <path d="M106 176 Q120 194 134 176 L134 188 Q120 200 106 188 Z" fill="#000" opacity=".08" />
      {/* ears */}
      <ellipse cx="86.5" cy="138" rx="6" ry="10" fill={shade} />
      <ellipse cx="153.5" cy="138" rx="6" ry="10" fill={shade} />
      {/* face */}
      <path d="M86 134 C86 106 100 94 120 94 C140 94 154 106 154 134 C154 160 141 180 120 183 C99 180 86 160 86 134 Z" fill={skin} />
      <path d="M86 134 C86 160 99 180 120 183 C108 176 96 160 94 134 C93 118 98 104 108 97 C94 101 86 114 86 134 Z" fill={shade} opacity=".35" />
      {/* brows */}
      <path d="M98 124 Q105 118.5 112.5 122.5" stroke={HAIR} strokeWidth={bride ? 1.8 : 2.4} fill="none" strokeLinecap="round" />
      <path d="M127.5 122.5 Q135 118.5 142 124" stroke={HAIR} strokeWidth={bride ? 1.8 : 2.4} fill="none" strokeLinecap="round" />
      {/* serene closed eyes */}
      <path d="M99 134 Q105.5 139 112 134" stroke={HAIR} strokeWidth="2" fill="none" strokeLinecap="round" />
      <path d="M128 134 Q134.5 139 141 134" stroke={HAIR} strokeWidth="2" fill="none" strokeLinecap="round" />
      {bride && (
        <g stroke={HAIR} strokeWidth="1.3" strokeLinecap="round">
          <path d="M99 134 l-3 -1.6M101 136 l-2.4 2" />
          <path d="M141 134 l3 -1.6M139 136 l2.4 2" />
        </g>
      )}
      {/* nose */}
      <path d="M120.5 137 Q117 148 118.5 152 Q121 154.5 124.5 152" stroke={shade} strokeWidth="1.7" fill="none" strokeLinecap="round" />
      {/* blush */}
      <ellipse cx="100" cy="150" rx="7.5" ry="4" fill="#ef6f6c" opacity={bride ? 0.3 : 0.16} />
      <ellipse cx="140" cy="150" rx="7.5" ry="4" fill="#ef6f6c" opacity={bride ? 0.3 : 0.16} />
      {bride ? (
        <path d="M111 161.5 Q115.5 158.5 120 160.5 Q124.5 158.5 129 161.5 Q120 169.5 111 161.5 Z" fill="#b3263a" />
      ) : (
        <>
          <path d="M107 156.5 Q113 152 120 155 Q127 152 133 156.5 Q127 158.6 120 157.6 Q113 158.6 107 156.5 Z" fill={HAIR} />
          <path d="M112.5 163 Q120 168 127.5 163" stroke="#8a3b2b" strokeWidth="2" fill="none" strokeLinecap="round" />
        </>
      )}
    </g>
  )
}

/* ── GROOM: ivory sherwani, saffron safa with kalgi, sehra strands ─────────── */
export function GroomArt() {
  const mala1 = quadPts([104, 214], [120, 292], [136, 214], 15)
  const mala2 = quadPts([100, 216], [120, 316], [140, 216], 19)
  const sehra = [80.5, 87, 153, 159.5]
  return (
    <g>
      <defs>
        <linearGradient id="couple-g-sherwani" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff6e2" />
          <stop offset="1" stopColor="#ecd5a8" />
        </linearGradient>
        <linearGradient id="couple-g-safa" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffb347" />
          <stop offset=".55" stopColor="#f28c28" />
          <stop offset="1" stopColor="#d9541e" />
        </linearGradient>
      </defs>

      {/* body */}
      <path d="M30 300 C34 252 58 226 104 212 L120 222 L136 212 C182 226 206 252 210 300 Z" fill="url(#couple-g-sherwani)" />
      <path d="M44 286 C56 252 76 232 104 218" stroke="#c99a45" strokeWidth="1.4" strokeDasharray="1 4" strokeLinecap="round" fill="none" />
      {/* placket + buttons */}
      <path d="M120 222 V300" stroke="#c99a45" strokeWidth="3" />
      {[234, 252, 270, 288].map((y) => <circle key={y} cx="120" cy={y} r="2.8" fill="#b8862e" stroke="#fff1c9" strokeWidth=".8" />)}
      {/* chest embroidery buti */}
      {[[84, 250], [92, 268], [76, 272], [150, 252]].map(([x, y], i) => (
        <g key={i} fill="#d9b25e" opacity=".8">
          {[0, 90, 180, 270].map((a) => <ellipse key={a} cx={x} cy={y - 3} rx="1.6" ry="3" transform={`rotate(${a} ${x} ${y})`} />)}
          <circle cx={x} cy={y} r="1.3" fill="#8e2236" />
        </g>
      ))}
      {/* maroon stole over shoulder */}
      <path d="M140 214 C168 220 194 244 204 300 L176 300 C170 266 158 240 134 224 Z" fill="#8e2236" />
      <path d="M140 214 C166 222 186 244 196 300" stroke="#e2b65c" strokeWidth="2.4" fill="none" />
      <path d="M140 214 C166 222 186 244 196 300" stroke="#fff1c9" strokeWidth=".8" strokeDasharray="2 3" fill="none" transform="translate(-5 2)" />

      <Face skin="#e3a77f" shade="#c98a62" />

      {/* bandhgala collar */}
      <path d="M104 198 Q120 206 136 198 L138 214 Q120 224 102 214 Z" fill="#e2b65c" stroke="#9c7330" strokeWidth=".8" />
      <path d="M106 205 Q120 213 134 205" stroke="#8e2236" strokeWidth="1.2" strokeDasharray="1.5 2.5" fill="none" />
      {/* pearl mala */}
      {mala1.map(([x, y], i) => <circle key={`a${i}`} cx={x} cy={y} r="2.3" fill="#fffaf0" stroke="#d8c7a6" strokeWidth=".5" />)}
      {mala2.map(([x, y], i) => <circle key={`b${i}`} cx={x} cy={y} r={i % 3 === 1 ? 2.8 : 2} fill={i % 3 === 1 ? '#c1121f' : '#fffaf0'} stroke="#d8c7a6" strokeWidth=".5" />)}

      {/* sideburns + tilak */}
      <path d="M87 116 Q86 130 89.5 140 L92.5 139 Q90.5 127 93.5 114 Z M153 116 Q154 130 150.5 140 L147.5 139 Q149.5 127 146.5 114 Z" fill={HAIR} />
      <path d="M120 108.5 V121" stroke="#c1121f" strokeWidth="2.6" strokeLinecap="round" />
      <circle cx="120" cy="123.5" r="1.4" fill="#f7b32b" />

      {/* safa (turban) */}
      <path d="M150 60 C164 38 182 34 192 40 C180 46 172 56 166 74 Z" fill="#d9541e" />
      <path d="M154 58 C166 44 178 42 186 43" stroke="#ffc66b" strokeWidth="1.2" fill="none" />
      <path d="M77 114 C70 80 88 50 120 46 C156 44 172 78 163 114 C151 104 136 100 120 101 C104 101 90 105 77 114 Z" fill="url(#couple-g-safa)" />
      <g stroke="#c4471a" strokeWidth="1.6" fill="none" strokeLinecap="round" opacity=".85">
        <path d="M80 98 C100 80 130 70 161 80" />
        <path d="M81 86 C99 66 128 57 156 64" />
        <path d="M86 108 C104 92 134 86 162 97" />
        <path d="M148 50 C128 60 102 82 90 108" />
      </g>
      {[[98, 70], [110, 62], [136, 60], [146, 74], [104, 88], [130, 84], [150, 92], [92, 96], [118, 74]].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="1.3" fill="#fff4d0" opacity=".85" />
      ))}
      <path d="M77 114 C90 105 104 101 120 101 C136 100 151 104 163 114" stroke="#e2b65c" strokeWidth="3.4" fill="none" />
      <path d="M78 110 C91 101 105 97 120 97 C135 97 150 101 162 110" stroke="#fff1c9" strokeWidth=".8" strokeDasharray="1.5 3" fill="none" />
      {/* kalgi brooch + plume */}
      <path d="M119 74 C116 58 122 40 134 30 C131 45 129 58 124.5 74 Z" fill="#fffaf0" stroke="#d4a24c" strokeWidth=".8" />
      <path d="M121 70 C121 56 125 44 132 35" stroke="#d4a24c" strokeWidth=".7" fill="none" />
      <circle cx="120" cy="80" r="7" fill="#e2b65c" stroke="#9c7330" strokeWidth="1" />
      <circle cx="120" cy="80" r="3" fill="#c1121f" />
      {[[114, 89], [120, 91], [126, 89]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="1.6" fill="#fffaf0" />)}

      {/* sehra strands — a hint, framing (not hiding) the face */}
      {sehra.map((x, i) => (
        <motion.g
          key={x}
          style={{ originX: 0.5, originY: 0 }}
          animate={{ rotate: [-2.5, 2.5, -2.5] }}
          transition={{ duration: 3.4 + i * 0.3, repeat: Infinity, ease: 'easeInOut', delay: i * 0.2 }}
        >
          <line x1={x} y1="108" x2={x} y2={i % 3 === 0 ? 176 : 166} stroke="#e8d7b0" strokeWidth=".6" />
          {Array.from({ length: i % 3 === 0 ? 9 : 8 }).map((_, k) => (
            <circle key={k} cx={x} cy={113 + k * 7.6} r={k % 3 === 2 ? 2.6 : 2} fill={k % 3 === 2 ? '#f7b32b' : '#fffaf0'} stroke="#d8c7a6" strokeWidth=".4" />
          ))}
        </motion.g>
      ))}
    </g>
  )
}

/* ── BRIDE: crimson lehenga + dupatta veil, maang-tikka, nath, jhumkas ─────── */
export function BrideArt() {
  const haar = quadPts([100, 210], [120, 262], [140, 210], 13)
  return (
    <g>
      <defs>
        <linearGradient id="couple-b-veil" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#d4213f" />
          <stop offset="1" stopColor="#8b0f24" />
        </linearGradient>
        <linearGradient id="couple-b-blouse" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#a3162f" />
          <stop offset="1" stopColor="#6d0f22" />
        </linearGradient>
      </defs>

      {/* veil behind head */}
      <path d="M58 300 C54 230 62 140 82 98 C96 70 108 60 120 60 C132 60 144 70 158 98 C178 140 186 230 182 300 Z" fill="url(#couple-b-veil)" />
      {/* hair */}
      <path d="M85 150 C80 108 98 90 120 90 C142 90 160 108 155 150 C153 172 149 184 147 192 L93 192 C91 184 87 172 85 150 Z" fill={HAIR} />

      {/* chest skin + blouse */}
      <path d="M100 194 L140 194 L146 214 Q120 240 94 214 Z" fill="#d69a74" />
      <path d="M30 300 C34 254 58 230 94 214 Q120 240 146 214 C182 230 206 254 210 300 Z" fill="url(#couple-b-blouse)" />
      <path d="M94 214 Q120 240 146 214" stroke="#e2b65c" strokeWidth="3" fill="none" />
      <path d="M90 220 Q120 248 150 220" stroke="#f3dc9b" strokeWidth=".9" strokeDasharray="1.5 3" fill="none" />
      {[[62, 270], [176, 268], [80, 288], [160, 290], [120, 284]].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="2.2" fill="#e2b65c" opacity=".8" />
      ))}

      <Face skin="#ecb68f" shade="#d69a74" bride />

      {/* front hair with centre parting */}
      <path d="M88 133 C88 108 102 96 120 97 C138 96 152 108 152 133 C148 116 137 106 121.2 106 L120 99.5 L118.8 106 C103 106 92 116 88 133 Z" fill={HAIR} />

      {/* necklaces */}
      <path d="M104 198 Q120 210 136 198" stroke="#e2b65c" strokeWidth="5" fill="none" strokeLinecap="round" />
      {[108, 114, 120, 126, 132].map((x, i) => (
        <g key={x}>
          <line x1={x} y1={201 + (i === 2 ? 3 : 1.5)} x2={x} y2={207 + (i === 2 ? 6 : 2)} stroke="#e2b65c" strokeWidth="1" />
          <circle cx={x} cy={209 + (i === 2 ? 6 : 2)} r={i === 2 ? 2.6 : 1.7} fill={i === 2 ? '#2e8b57' : '#fffaf0'} stroke="#c99a45" strokeWidth=".5" />
        </g>
      ))}
      {haar.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={i === 6 ? 3.4 : 1.9} fill={i === 6 ? '#c1121f' : '#e2b65c'} stroke="#9c7330" strokeWidth=".4" />)}

      {/* dupatta: hood + falls over shoulders */}
      <path d="M80 146 C74 102 96 72 120 72 C144 72 166 102 160 146 C158 120 146 96 120 94 C94 96 82 120 80 146 Z" fill="url(#couple-b-veil)" />
      <path d="M82 140 C80 182 72 226 58 300 L84 300 C92 252 96 214 99 192 C92 180 86 162 82 140 Z" fill="#b3122e" />
      <path d="M158 140 C160 182 168 226 182 300 L156 300 C148 252 144 214 141 192 C148 180 154 162 158 140 Z" fill="#a1102a" />
      <g stroke="#e2b65c" fill="none" strokeLinecap="round">
        <path d="M80 146 C82 120 94 96 120 94 C146 96 158 120 160 146" strokeWidth="3.4" />
        <path d="M82 140 C86 162 92 180 99 192 C96 214 92 252 84 300" strokeWidth="3" />
        <path d="M158 140 C154 162 148 180 141 192 C144 214 148 252 156 300" strokeWidth="3" />
      </g>
      <g stroke="#fff1c9" fill="none" strokeWidth=".9" strokeDasharray="1.5 3.2">
        <path d="M76 140 C77 112 92 86 120 84 C148 86 163 112 164 140" />
        <path d="M78 160 C76 200 70 240 62 296" />
        <path d="M162 160 C164 200 170 240 178 296" />
      </g>
      {[[96, 80], [144, 80], [70, 200], [170, 200], [66, 250], [174, 250], [108, 70], [132, 70]].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="1.8" fill="#f3dc9b" opacity=".9" />
      ))}

      {/* maang-tikka */}
      <path d="M120 94 V106" stroke="#e2b65c" strokeWidth="1.3" />
      <circle cx="120" cy="109" r="3.8" fill="#e2b65c" stroke="#9c7330" strokeWidth=".7" />
      <circle cx="120" cy="109" r="1.6" fill="#c1121f" />
      <circle cx="120" cy="115" r="1.4" fill="#fffaf0" />
      {/* bindi */}
      <circle cx="120" cy="122" r="1.9" fill="#c1121f" />

      {/* jhumkas (sway) */}
      {[86.5, 153.5].map((x, i) => (
        <motion.g
          key={x}
          style={{ originX: 0.5, originY: 0 }}
          animate={{ rotate: [-6, 6, -6] }}
          transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut', delay: i * 0.4 }}
        >
          <circle cx={x} cy="147" r="2.6" fill="#e2b65c" />
          <path d={`M${x - 6} 159 Q${x} 147 ${x + 6} 159 Z`} fill="#e2b65c" stroke="#9c7330" strokeWidth=".6" />
          {[-4, 0, 4].map((d) => <circle key={d} cx={x + d} cy="161.5" r="1.3" fill="#fffaf0" />)}
        </motion.g>
      ))}

      {/* nath (nose ring) with chain to the ear */}
      <circle cx="127.5" cy="157.5" r="6.6" stroke="#e2b65c" strokeWidth="1.5" fill="none" />
      {[0.5, 0.9, 1.3].map((a, i) => (
        <circle key={i} cx={127.5 + Math.cos(a) * 6.6} cy={157.5 + Math.sin(a) * 6.6} r="1.1" fill="#fffaf0" />
      ))}
      <circle cx="123.4" cy="162.6" r="1.6" fill="#c1121f" />
      <path d="M134 156 C144 150 150 142 153 134" stroke="#e2b65c" strokeWidth=".9" fill="none" />
      <circle cx="144" cy="149" r="1.2" fill="#fffaf0" />
    </g>
  )
}

/* ── marigold latkan strand hanging inside the arch ─────────────────────────── */
function Marigolds({ x, y, n, delay, alt }) {
  return (
    <motion.g
      style={{ originX: 0.5, originY: 0 }}
      animate={{ rotate: [-3, 3, -3] }}
      transition={{ duration: 4.2 + delay, repeat: Infinity, ease: 'easeInOut', delay }}
    >
      <line x1={x} y1={y - 6} x2={x} y2={y + n * 9} stroke="#7a4a12" strokeWidth=".8" />
      {Array.from({ length: n }).map((_, k) => {
        const cy = y + k * 9
        const c = (k + (alt ? 1 : 0)) % 3 === 1 ? '#f28c28' : '#f7b32b'
        return (
          <g key={k}>
            <circle cx={x} cy={cy} r="4.4" fill={c} />
            <circle cx={x} cy={cy} r="4.4" fill="none" stroke="#c45a12" strokeWidth=".7" strokeDasharray="1.4 1.2" />
            <circle cx={x - 1} cy={cy - 1.2} r="1.6" fill="#ffe08a" opacity=".8" />
          </g>
        )
      })}
      <path d={`M${x - 2.6} ${y + n * 9 - 2} q2.6 10 5.2 0`} fill="#4f7a28" />
      <path d={`M${x} ${y + n * 9 + 1} v9`} stroke="#c1121f" strokeWidth="1.6" strokeLinecap="round" />
      <circle cx={x} cy={y + n * 9 + 11} r="1.8" fill="#d4a24c" />
    </motion.g>
  )
}

/* ── JHAROKHA frame ────────────────────────────────────────────────────────── */
export function Jharokha({ who, inView, parallax }) {
  const id = `couple-${who}`
  const groom = who === 'groom'
  const portraitY = useTransform(parallax, [0, 1], [14, -14])
  const bgY = useTransform(parallax, [0, 1], [-10, 10])
  return (
    <svg className="couple__jharokha" viewBox="0 0 300 420" role="img" aria-label={groom ? 'Illustrated portrait of the groom in a jharokha window' : 'Illustrated portrait of the bride in a jharokha window'}>
      <defs>
        <clipPath id={`${id}-clip`}><path d={ARCH} /></clipPath>
        <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
          {groom ? (
            <>
              <stop offset="0" stopColor="#fff3d1" />
              <stop offset=".55" stopColor="#ffc970" />
              <stop offset="1" stopColor="#f28c28" />
            </>
          ) : (
            <>
              <stop offset="0" stopColor="#fff0ec" />
              <stop offset=".55" stopColor="#f9c3c6" />
              <stop offset="1" stopColor="#e7768f" />
            </>
          )}
        </linearGradient>
        <radialGradient id={`${id}-halo`} cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#fffbea" stopOpacity="1" />
          <stop offset=".6" stopColor="#fffbea" stopOpacity=".45" />
          <stop offset="1" stopColor="#fffbea" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${id}-stone`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f6e2b6" />
          <stop offset=".5" stopColor="#e0b56c" />
          <stop offset="1" stopColor="#b9853f" />
        </linearGradient>
        <linearGradient id={`${id}-slab`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8e2236" />
          <stop offset="1" stopColor="#3f0712" />
        </linearGradient>
        <linearGradient id={`${id}-curtain`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#5a0b1b" />
          <stop offset=".25" stopColor="#8e2236" />
          <stop offset=".5" stopColor="#5a0b1b" />
          <stop offset=".75" stopColor="#8e2236" />
          <stop offset="1" stopColor="#5a0b1b" />
        </linearGradient>
        <pattern id={`${id}-jali`} width="14" height="14" patternUnits="userSpaceOnUse">
          <path d="M7 0 L14 7 L7 14 L0 7 Z" fill="none" stroke="#fff" strokeWidth=".7" opacity=".35" />
        </pattern>
      </defs>

      {/* ── window interior ── */}
      <g clipPath={`url(#${id}-clip)`}>
        <rect x="40" y="80" width="220" height="280" fill={`url(#${id}-sky)`} />
        <motion.g style={{ y: bgY }}>
          <rect x="40" y="60" width="220" height="320" fill={`url(#${id}-jali)`} />
        </motion.g>
        {/* slow sun-ray halo behind the head */}
        <motion.g
          style={{ originX: 0.5, originY: 0.5 }}
          animate={{ rotate: 360 }}
          transition={{ duration: 70, repeat: Infinity, ease: 'linear' }}
        >
          {Array.from({ length: 18 }).map((_, i) => (
            <path key={i} d="M150 196 L146 90 L154 90 Z" fill="#fff" opacity=".22" transform={`rotate(${i * 20} 150 196)`} />
          ))}
        </motion.g>
        <circle cx="150" cy="196" r="86" fill={`url(#${id}-halo)`} />
        <motion.g style={{ y: portraitY }}>
          <motion.g
            animate={{ y: [0, -3, 0], scale: [1, 1.012, 1] }}
            transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut' }}
            style={{ originX: 0.5, originY: 1 }}
          >
            <g transform="translate(42 86) scale(0.9)">{groom ? <GroomArt /> : <BrideArt />}</g>
          </motion.g>
        </motion.g>
        {/* curtains part when the frame scrolls into view */}
        <motion.g
          style={{ originX: 0, originY: 0.5 }}
          initial={{ scaleX: 1 }}
          animate={{ scaleX: inView ? 0.13 : 1 }}
          transition={{ duration: 1.6, ease: [0.65, 0, 0.35, 1], delay: 0.45 }}
        >
          <rect x="56" y="80" width="95" height="280" fill={`url(#${id}-curtain)`} />
          <rect x="145" y="80" width="6" height="280" fill="#d4a24c" />
        </motion.g>
        <motion.g
          style={{ originX: 1, originY: 0.5 }}
          initial={{ scaleX: 1 }}
          animate={{ scaleX: inView ? 0.13 : 1 }}
          transition={{ duration: 1.6, ease: [0.65, 0, 0.35, 1], delay: 0.45 }}
        >
          <rect x="149" y="80" width="95" height="280" fill={`url(#${id}-curtain)`} />
          <rect x="149" y="80" width="6" height="280" fill="#d4a24c" />
        </motion.g>
        {/* marigold latkans hanging from the side cusps */}
        <Marigolds x={72} y={150} n={9} delay={0} />
        <Marigolds x={84} y={128} n={5} delay={0.5} alt />
        <Marigolds x={228} y={150} n={9} delay={0.3} alt />
        <Marigolds x={216} y={128} n={5} delay={0.8} />
      </g>

      {/* ── stone frame ── */}
      <path d={OUTER + ' ' + ARCH} fill={`url(#${id}-stone)`} fillRule="evenodd" />
      <path d={ARCH} fill="none" stroke="#8a4b22" strokeWidth="2.4" strokeLinejoin="round" />
      <path d="M44 352 V168 C44 118 86 90 150 78 C214 90 256 118 256 168 V352" fill="none" stroke="#9c6a2e" strokeWidth="1.3" />
      <path d="M36 352 V164 C36 110 84 82 150 72" fill="none" stroke="#fff1c9" strokeWidth=".8" opacity=".7" />
      {/* spandrel rosettes */}
      {[[46, 100], [254, 100]].map(([x, y]) => (
        <g key={x}>
          <circle cx={x} cy={y} r="10" fill="#8e2236" stroke="#d4a24c" strokeWidth="1.2" />
          {Array.from({ length: 8 }).map((_, i) => (
            <ellipse key={i} cx={x} cy={y - 5} rx="1.8" ry="4" fill="#f3dc9b" transform={`rotate(${i * 45} ${x} ${y})`} />
          ))}
          <circle cx={x} cy={y} r="2" fill="#c1121f" />
        </g>
      ))}
      {/* pillars */}
      {[30, 256].map((x) => (
        <g key={x}>
          <rect x={x} y="180" width="14" height="162" rx="2" fill="#f3dcae" stroke="#9c6a2e" strokeWidth="1" />
          <path d={`M${x + 4.5} 186 V336 M${x + 9.5} 186 V336`} stroke="#c99a52" strokeWidth=".9" />
          <path d={`M${x - 3} 180 h20 l-3 -8 h-14 z`} fill="#8e2236" stroke="#d4a24c" strokeWidth=".8" />
          <path d={`M${x - 3} 342 h20 l-2 8 h-16 z`} fill="#8e2236" stroke="#d4a24c" strokeWidth=".8" />
        </g>
      ))}

      {/* ── top: parapet, chajja, chhatri dome ── */}
      <path d="M100 46 C100 20 126 10 150 8 C174 10 200 20 200 46 Z" fill={`url(#${id}-stone)`} stroke="#9c6a2e" strokeWidth="1.2" />
      <path d="M112 46 C114 28 130 18 150 16 M188 46 C186 28 170 18 150 16" stroke="#fff1c9" strokeWidth=".8" fill="none" opacity=".8" />
      <path d="M150 0 V9" stroke="#d4a24c" strokeWidth="2" />
      <circle cx="150" cy="4" r="3" fill="#d4a24c" />
      {[34, 266].map((x) => (
        <g key={x}>
          <path d={`M${x - 12} 50 C${x - 12} 36 ${x - 6} 28 ${x} 26 C${x + 6} 28 ${x + 12} 36 ${x + 12} 50 Z`} fill={`url(#${id}-stone)`} stroke="#9c6a2e" strokeWidth="1" />
          <path d={`M${x} 18 V27`} stroke="#d4a24c" strokeWidth="1.6" />
          <circle cx={x} cy="18" r="2" fill="#d4a24c" />
        </g>
      ))}
      <rect x="22" y="44" width="256" height="10" fill={`url(#${id}-slab)`} />
      {Array.from({ length: 16 }).map((_, i) => (
        <path key={i} d={`M${30 + i * 15.4} 54 v-6 a3 3 0 0 1 6 0 v6 z`} fill="#f3dc9b" opacity=".55" />
      ))}
      <path d="M4 72 H296 L282 54 H18 Z" fill={`url(#${id}-slab)`} />
      <path d="M4 72 H296" stroke="#d4a24c" strokeWidth="2" />
      <path d="M18 54 H282" stroke="#d4a24c" strokeWidth="1" />
      {[48, 96, 204, 252].map((x) => (
        <path key={x} d={`M${x - 6} 72 h12 c0 8 -4 12 -10 14 c2 -4 2 -8 -2 -8z`} fill="#b9853f" />
      ))}

      {/* ── balcony ── */}
      <rect x="12" y="350" width="276" height="11" fill={`url(#${id}-slab)`} />
      <path d="M12 350 H288" stroke="#d4a24c" strokeWidth="1.5" />
      <rect x="22" y="361" width="256" height="30" fill={`url(#${id}-stone)`} />
      {Array.from({ length: 12 }).map((_, i) => {
        const x = 28 + i * 21
        return <path key={i} d={`M${x} 388 V372 a7.5 7.5 0 0 1 15 0 V388 Z`} fill="#5a0b1b" opacity=".78" />
      })}
      {Array.from({ length: 12 }).map((_, i) => (
        <circle key={i} cx={35.5 + i * 21} cy="377" r="2.4" fill="none" stroke="#f3dc9b" strokeWidth=".8" />
      ))}
      <rect x="16" y="390" width="268" height="8" fill={`url(#${id}-slab)`} />
      <path d="M16 390 H284" stroke="#d4a24c" strokeWidth="1" />
      <path d="M124 398 Q150 424 176 398 Z" fill="#b9853f" />
      <path d="M40 398 Q52 414 64 398 Z M236 398 Q248 414 260 398 Z" fill="#b9853f" />
      <circle cx="150" cy="414" r="3" fill="#d4a24c" />
    </svg>
  )
}
