/* Original line-art for the Invitation section: Shri Ganesh, kalash, drawn corners, the "weds" seal.
   All gradient ids are prefixed with "invitation-". */
import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'

/* stroke-drawing variant: custom = order index */
export const draw = {
  hidden: { pathLength: 0, opacity: 0 },
  show: (i = 0) => ({
    pathLength: 1,
    opacity: 1,
    transition: {
      pathLength: { duration: 1.5, ease: [0.45, 0, 0.25, 1], delay: 0.15 + i * 0.11 },
      opacity: { duration: 0.15, delay: 0.15 + i * 0.11 },
    },
  }),
}
const fadeLate = (delay) => ({
  hidden: { opacity: 0, scale: 0.6 },
  show: { opacity: 1, scale: 1, transition: { duration: 0.8, delay, ease: [0.22, 1, 0.36, 1] } },
})

/* [path, draw order] — the order roughly follows how one would sketch the murti:
   crown → head → ears → face → trunk → body → hands → legs → lotus.  viewBox 0 0 240 274 */
const GANESH = [
  // mukut (crown)
  ['M108 40 Q112 24 120 13 Q128 24 132 40', 0],
  ['M94 77 L99 44 Q120 34 141 44 L146 77', 0],
  ['M98 57 Q120 49 142 57', 1],
  ['M90 77 Q120 67 150 77', 1],
  ['M90 83 Q120 73 150 83', 2],
  ['M99 50 Q88 45 90 35 M141 50 Q152 45 150 35', 2],
  ['M120 57 L125 64 L120 71 L115 64Z', 3],
  ['M104 44 Q106 38 112 38 M136 44 Q134 38 128 38', 3],
  // forehead / temples
  ['M92 84 C88 94 90 105 98 115', 3],
  ['M148 84 C152 94 150 105 142 115', 3],
  // ears
  ['M92 89 C74 72 46 74 42 98 C39 118 50 136 66 142 C76 146 86 138 94 126', 4],
  ['M148 89 C166 72 194 74 198 98 C201 118 190 136 174 142 C164 146 154 138 146 126', 4],
  ['M86 97 C72 89 58 95 57 109 C56 122 68 130 84 126', 5],
  ['M154 97 C168 89 182 95 183 109 C184 122 172 130 156 126', 5],
  // brows, eyes, tilak, cheeks
  ['M99 92 Q106 87 113 91', 6],
  ['M141 92 Q134 87 127 91', 6],
  ['M100 100 Q106 94 113 100 Q106 103 100 100Z', 6],
  ['M140 100 Q134 94 127 100 Q134 103 140 100Z', 6],
  ['M116 82 Q120 92 124 82', 6],
  ['M98 115 C100 121 104 125 109 127', 6],
  ['M142 115 C140 121 136 125 131 127', 6],
  // trunk (outer + inner edge, curling to his left)
  ['M110 106 C108 132 110 156 120 170 C130 182 150 182 154 170 C157 161 150 154 143 159', 7],
  ['M130 106 C129 126 129 144 134 154 C138 162 145 163 147 160', 7],
  ['M111.5 122 Q120 126 129.5 122', 8],
  ['M111 134 Q120 138 129.5 134', 8],
  ['M113 146 Q121 150 131 145', 8],
  ['M117 158 Q126 161 135 155', 9],
  // tusks — one whole, one broken (Ekadanta)
  ['M108 120 C100 128 97 138 100 146 C104 140 106 132 110 128', 8],
  ['M132 120 C138 124 140 130 138 134 L134 130', 8],
  // arms (shoulders emerge from under the ears) + armlets
  ['M62 142 C48 156 44 176 48 194 C50 202 54 208 58 212', 8],
  ['M178 142 C192 156 196 176 192 194 C190 202 186 208 182 212', 8],
  ['M46 168 Q60 176 76 170 M194 168 Q180 176 164 170', 10],
  // the round belly + navel + dhoti waistband
  ['M84 146 C72 176 84 210 120 212 C156 210 168 176 156 146', 9],
  ['M116 197 Q120 201 124 197', 10],
  ['M88 208 Q120 228 152 208', 10],
  // varada hand (palm out, blessing) and the hand holding a modak
  ['M56 208 C49 216 51 228 60 234 C68 229 71 218 65 209', 10],
  ['M57 222 C58 226 60 229 62 230 M61 220 L62 229', 11],
  ['M158 211 C164 219 180 219 188 210', 10],
  ['M171 186 C178 192 182 200 180 207 Q171 212 162 207 C160 200 164 192 171 186Z', 11],
  ['M171 188 C168 195 167 201 167 208 M171 188 L171 210 M171 188 C174 195 175 201 175 208', 12],
  // crossed legs + foot
  ['M58 228 C78 218 104 222 120 230 C136 222 162 218 182 228', 11],
  ['M54 232 C58 246 86 250 120 248 C154 250 182 246 186 232', 11],
  ['M100 236 C108 230 120 232 126 238 C118 242 106 242 100 236Z', 12],
  // lotus seat
  ['M120 250 C111 256 110 264 120 270 C130 264 129 256 120 250Z', 12],
  ['M70 248 C66 258 80 268 106 270 C98 262 88 254 70 248Z M170 248 C174 258 160 268 134 270 C142 262 152 254 170 248Z', 13],
  ['M58 272 H182', 13],
]

export function Ganesha({ active, pulse }) {
  return (
    <motion.svg
      viewBox="0 0 240 276"
      className="invitation__ganesha-svg"
      initial="hidden"
      animate={active ? 'show' : 'hidden'}
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id="invitation-gold" gradientUnits="userSpaceOnUse" x1="40" y1="0" x2="200" y2="276">
          <stop offset="0" stopColor="#b88a3a" />
          <stop offset=".35" stopColor="#e2b85c" />
          <stop offset=".6" stopColor="#c08a2a" />
          <stop offset="1" stopColor="#8a5f22" />
        </linearGradient>
        <radialGradient id="invitation-halo" cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#ffe7a3" stopOpacity=".95" />
          <stop offset=".55" stopColor="#f7c86a" stopOpacity=".35" />
          <stop offset="1" stopColor="#f7c86a" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* halo: glow + rays + dashed ring */}
      <motion.g variants={fadeLate(1.8)}>
        <motion.circle
          cx="120" cy="104" r="100" fill="url(#invitation-halo)"
          style={{ originX: '120px', originY: '104px' }}
          animate={active ? { scale: [1, 1.06, 1], opacity: [0.7, 1, 0.7] } : undefined}
          transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut', delay: 2.6 }}
        />
        <g className="invitation__rays" stroke="#d4a24c" strokeWidth="1" strokeLinecap="round" opacity=".5">
          {Array.from({ length: 36 }).map((_, i) => (
            <line key={i} x1="120" y1={104 - 90} x2="120" y2={104 - (i % 2 ? 95 : 100)} transform={`rotate(${i * 10} 120 104)`} />
          ))}
        </g>
        <circle className="invitation__ring" cx="120" cy="104" r="84" fill="none" stroke="#d4a24c" strokeWidth=".8" strokeDasharray="1 5" strokeLinecap="round" />
      </motion.g>
      {pulse > 0 && (
        <motion.circle
          key={pulse}
          cx="120" cy="110" r="60" fill="none" stroke="#f7b32b" strokeWidth="2"
          style={{ originX: '120px', originY: '110px' }}
          initial={{ scale: 0.6, opacity: 0.9 }}
          animate={{ scale: 1.9, opacity: 0 }}
          transition={{ duration: 1.1, ease: 'easeOut' }}
        />
      )}

      {/* soft colour washes under the line-art, bloom in once it is drawn */}
      <motion.g variants={fadeLate(2.6)}>
        <path d="M171 186 C178 192 182 200 180 207 Q171 212 162 207 C160 200 164 192 171 186Z" fill="#f7d58a" opacity=".7" />
        <path d="M120 250 C111 256 110 264 120 270 C130 264 129 256 120 250Z" fill="#e75480" opacity=".25" />
        <path d="M70 248 C66 258 80 268 106 270 C98 262 88 254 70 248Z M170 248 C174 258 160 268 134 270 C142 262 152 254 170 248Z" fill="#e75480" opacity=".12" />
        <path d="M88 208 Q120 228 152 208 L150 214 Q120 232 90 214Z" fill="#f28c28" opacity=".22" />
      </motion.g>

      {/* the line-art itself */}
      <g fill="none" stroke="url(#invitation-gold)" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        {GANESH.map(([d, i], k) => (
          <motion.path key={k} d={d} variants={draw} custom={i} />
        ))}
      </g>

      {/* jewel-tone accents */}
      <motion.g variants={fadeLate(2.6)}>
        <path d="M120 57 L125 64 L120 71 L115 64Z" fill="#c1121f" opacity=".9" />
        <circle cx="120" cy="88.5" r="2.4" fill="#c1121f" />
        <circle cx="107" cy="99" r="1.8" fill="#5a2a12" />
        <circle cx="133" cy="99" r="1.8" fill="#5a2a12" />
        <circle cx="120" cy="10" r="3.2" fill="#e9c46a" />
        <circle cx="60.5" cy="219" r="1.7" fill="#c1121f" />
        {[98, 106, 114, 122, 130, 138, 146].map((x, i) => (
          <circle key={x} cx={x} cy={75 + Math.abs(i - 3) * 0.9} r="1.25" fill="#fff1c4" stroke="#b88a3a" strokeWidth=".5" />
        ))}
        {[[66, 104], [174, 104], [60, 118], [180, 118], [56, 172], [184, 172]].map(([x, y]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r="1.6" fill="#d4a24c" />
        ))}
      </motion.g>
    </motion.svg>
  )
}

/* Mangal kalash with mango leaves + coconut. idx keeps gradient ids unique. */
export function Kalash({ idx = 0, className = '' }) {
  const g = `invitation-kalash-${idx}`
  const leaves = [-62, -32, -4, 24, 52]
  return (
    <svg viewBox="0 0 80 130" className={`invitation__kalash ${className}`} aria-hidden="true">
      <defs>
        <linearGradient id={g} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#9c4a14" />
          <stop offset=".45" stopColor="#e9a23b" />
          <stop offset=".6" stopColor="#f6cf73" />
          <stop offset="1" stopColor="#8a3b10" />
        </linearGradient>
      </defs>
      <g className="invitation__leaves">
        {leaves.map((a, i) => (
          <path
            key={a}
            d="M40 46 C30 38 16 34 3 37 C14 44 28 47 40 46Z"
            transform={`rotate(${a + 90} 40 46) scale(1 1)`}
            fill={i % 2 ? '#4f7a28' : '#3d6420'}
          />
        ))}
      </g>
      <ellipse cx="40" cy="30" rx="12" ry="15" fill="#8a5a2b" />
      <path d="M33 22 Q40 16 47 22 M31 30 Q40 24 49 30 M33 38 Q40 33 47 38" stroke="#5e3a17" strokeWidth="1" fill="none" />
      <path d="M40 15 L37 7 M40 15 L43 7 M40 15 V5" stroke="#6b4420" strokeWidth="1.2" strokeLinecap="round" />
      <rect x="19" y="43" width="42" height="6" rx="3" fill="#d4a24c" />
      <path d="M27 49 H53 L50 57 H30Z" fill={`url(#${g})`} />
      <path d="M30 57 C8 65 6 102 22 114 H58 C74 102 72 65 50 57Z" fill={`url(#${g})`} />
      <path d="M13 82 Q40 91 67 82" stroke="#8b0000" strokeWidth="3" fill="none" />
      <path d="M13 82 Q40 91 67 82" stroke="#f7b32b" strokeWidth="1" strokeDasharray="1.5 3" fill="none" />
      {[24, 32, 40, 48, 56].map((x, i) => (
        <circle key={x} cx={x} cy={i === 2 ? 100 : 98} r="1.8" fill="#8b0000" />
      ))}
      <path d="M40 64 l3 5 -3 5 -3 -5z" fill="#c1121f" />
      <path d="M24 114 H56 L61 123 H19Z" fill="#9c7330" />
    </svg>
  )
}

/* Corner flourish that draws itself in. */
export function CardCorner({ className = '' }) {
  return (
    <motion.svg
      viewBox="0 0 100 100"
      className={`invitation__corner ${className}`}
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount: 0.6 }}
      aria-hidden="true"
    >
      <motion.path variants={draw} custom={0} d="M4 96V30C4 15 15 4 30 4h66" strokeWidth="1.5" />
      <motion.path variants={draw} custom={1} d="M11 96V36c0-13 12-25 25-25h60" strokeWidth=".8" />
      <motion.path variants={draw} custom={2} d="M20 20c12 0 19 7 19 19-12 0-19-7-19-19z" strokeWidth="1" />
      <motion.path variants={draw} custom={3} d="M52 11c7 4 7 11 0 15-7-4-7-11 0-15zM11 52c4 7 11 7 15 0-4-7-11-7-15 0z" strokeWidth=".9" />
      <motion.path variants={draw} custom={4} d="M64 18c6 0 10 3 12 7M18 64c0 6 3 10 7 12" strokeWidth=".8" />
      <motion.circle variants={fadeLate(1.2)} cx="30" cy="30" r="3" fill="currentColor" stroke="none" />
      <motion.circle variants={fadeLate(1.4)} cx="80" cy="11" r="1.6" fill="currentColor" stroke="none" />
      <motion.circle variants={fadeLate(1.4)} cx="11" cy="80" r="1.6" fill="currentColor" stroke="none" />
    </motion.svg>
  )
}

/* Round seal with a script ampersand — sits between the two names. */
export function WedsSeal() {
  return (
    <svg viewBox="0 0 120 120" className="invitation__seal-svg" aria-hidden="true">
      <circle cx="60" cy="60" r="56" fill="none" stroke="#d4a24c" strokeWidth="1" />
      <g className="invitation__seal-spin">
        <circle cx="60" cy="60" r="50" fill="none" stroke="#d4a24c" strokeWidth="1.4" strokeDasharray="2 6" strokeLinecap="round" />
        {Array.from({ length: 8 }).map((_, i) => (
          <path key={i} d="M60 4 c3 4 3 7 0 10 c-3 -3 -3 -6 0 -10z" fill="#d4a24c" transform={`rotate(${i * 45} 60 60)`} />
        ))}
      </g>
      <circle cx="60" cy="60" r="40" fill="#6d0f22" />
      <circle cx="60" cy="60" r="36" fill="none" stroke="#f3dc9b" strokeWidth=".7" />
    </svg>
  )
}

/* Marigold toran sized to its box: the viewBox width follows the real width so the flowers never squash. */
const TORAN_H = 64
export function InvitationToran() {
  const ref = useRef(null)
  const [w, setW] = useState(300)
  useEffect(() => {
    const el = ref.current
    if (!el || typeof ResizeObserver === 'undefined') return undefined
    const ro = new ResizeObserver(([e]) => {
      const px = e.contentRect.width
      if (!px) return
      const hpx = Math.min(60, Math.max(52, px * 0.12)) // rendered height in px
      setW(Math.round((px * TORAN_H) / hpx))
    })
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const n = Math.max(4, Math.round(w / 44))
  const step = (w - 16) / n
  const hooks = Array.from({ length: n + 1 }, (_, i) => 8 + i * step)
  const rope = hooks.slice(1).reduce((d, x, i) => `${d} Q${hooks[i] + step / 2} 17 ${x} 5`, `M${hooks[0]} 5`)
  return (
    <div ref={ref} className="invitation__toran-box">
      <svg viewBox={`0 0 ${w} ${TORAN_H}`} className="invitation__toran-svg" aria-hidden="true">
        {/* mango leaves at the bottom of each swag */}
        {hooks.slice(1).map((x, i) => {
          const cx = x - step / 2
          return (
            <g key={`lv${i}`} className="invitation__toran-leaf" style={{ animationDelay: `${-i * 0.5}s` }}>
              <path d={`M${cx} 11 c-6 6 -7 14 -2 20 c4 -5 5 -13 2 -20z`} fill="#3d6420" />
              <path d={`M${cx} 11 c6 6 7 14 2 20 c-4 -5 -5 -13 -2 -20z`} fill="#5d8a2c" />
            </g>
          )
        })}
        <path d={rope} fill="none" stroke="#3d6420" strokeWidth="3.2" strokeLinecap="round" />
        <path d={rope} fill="none" stroke="#f7b32b" strokeWidth="1.1" strokeDasharray="2.5 3.5" strokeLinecap="round" />
        {/* marigold strands */}
        {hooks.map((x, i) => {
          const k = i % 2 ? 3 : 4
          return (
            <g key={`st${i}`} className="invitation__toran-strand" style={{ animationDelay: `${-i * 0.37}s` }}>
              <line x1={x} y1="5" x2={x} y2={9 + k * 10} stroke="#3d6420" strokeWidth="1" />
              {Array.from({ length: k }).map((_, j) => (
                <circle
                  key={j}
                  cx={x} cy={12 + j * 10} r={j === k - 1 ? 5.4 : 4.6}
                  fill={(i + j) % 2 ? '#f28c28' : '#f7b32b'}
                  stroke={(i + j) % 2 ? '#c2551b' : '#d98b0a'} strokeWidth="1.2" strokeDasharray="1.2 1.4"
                />
              ))}
              <path d={`M${x - 3} ${12 + k * 10} l3 7 l3 -7z`} fill="#c1121f" />
            </g>
          )
        })}
      </svg>
    </div>
  )
}
