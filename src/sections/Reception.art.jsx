/* Reception — inline SVG art: crystal chandelier, velvet curtain, clinking glasses, ballroom silhouette. */
import { motion } from 'framer-motion'

/* ── Crystal chandelier ────────────────────────────────────────────────────── */
const drop = (x, y, s = 1) => `M${x} ${y}l${2.6 * s} ${5 * s}-${2.6 * s} ${7 * s}-${2.6 * s}-${7 * s}z`
const ARMS = [-1, -0.62, -0.22, 0.22, 0.62, 1]
const GLINTS = [[150, 118], [92, 150], [208, 150], [128, 176], [172, 176], [60, 124], [240, 124], [150, 206]]

export function Chandelier({ id, live = true }) {
  // tier 1 (wide) and tier 2 (narrow) strands of crystals
  const strands = []
  for (let i = 0; i <= 14; i++) {
    const t = i / 14
    const x = 50 + 200 * t
    const sag = 128 + Math.sin(t * Math.PI) * 22
    strands.push({ x, y: sag, n: 2 + (i % 3 === 0 ? 2 : i % 2), tier: 1 })
  }
  for (let i = 0; i <= 8; i++) {
    const t = i / 8
    strands.push({ x: 96 + 108 * t, y: 160 + Math.sin(t * Math.PI) * 18, n: 3 + (i % 2), tier: 2 })
  }
  return (
    <svg className="reception__chand-svg" viewBox="0 0 300 250" aria-hidden="true">
      <defs>
        <linearGradient id={`${id}-g`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#8a6420" />
          <stop offset="40%" stopColor="#f3dc9b" />
          <stop offset="60%" stopColor="#d4af37" />
          <stop offset="100%" stopColor="#7a561a" />
        </linearGradient>
        <linearGradient id={`${id}-crys`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ffffff" stopOpacity=".95" />
          <stop offset="50%" stopColor="#cfe0ff" stopOpacity=".7" />
          <stop offset="100%" stopColor="#f3dc9b" stopOpacity=".85" />
        </linearGradient>
        <radialGradient id={`${id}-glow`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ffe6a8" stopOpacity=".55" />
          <stop offset="100%" stopColor="#ffe6a8" stopOpacity="0" />
        </radialGradient>
      </defs>
      <motion.ellipse key={'glow' + live} cx="150" cy="130" rx="150" ry="105" fill={`url(#${id}-glow)`}
        animate={live && { opacity: [0.7, 1, 0.7] }} transition={{ duration: 3.6, repeat: Infinity, ease: 'easeInOut' }} />
      {/* chain + canopy */}
      <path d="M150 0v34" stroke={`url(#${id}-g)`} strokeWidth="3" />
      {Array.from({ length: 5 }).map((_, i) => <ellipse key={i} cx="150" cy={5 + i * 6.5} rx="2.6" ry="3.4" fill="none" stroke="#d4af37" strokeWidth="1.2" />)}
      <path d="M128 40c4-8 40-8 44 0l-6 8h-32z" fill={`url(#${id}-g)`} />
      {/* crown */}
      <path d="M116 64c6-14 62-14 68 0l-4 10h-60z" fill={`url(#${id}-g)`} />
      {[122, 136, 150, 164, 178].map((x) => <path key={x} d={drop(x, 72, 0.9)} fill={`url(#${id}-crys)`} />)}
      <path d="M150 48v16" stroke="#d4af37" strokeWidth="5" />
      <circle cx="150" cy="96" r="12" fill={`url(#${id}-g)`} />
      <path d="M150 74v70" stroke={`url(#${id}-g)`} strokeWidth="5" />
      {/* arms with candle bulbs */}
      {ARMS.map((a) => {
        const ex = 150 + a * 100
        const ey = 104
        return (
          <g key={a}>
            <path d={`M150 108C${150 + a * 40} 140 ${150 + a * 90} 132 ${ex} ${ey}`} stroke={`url(#${id}-g)`} strokeWidth="3.4" fill="none" strokeLinecap="round" />
            <path d={`M${ex - 8} ${ey}h16l-3 5h-10z`} fill={`url(#${id}-g)`} />
            <rect x={ex - 2.6} y={ey - 14} width="5.2" height="14" rx="1" fill="#fff8ec" />
            <ellipse className="reception__bulb" style={{ animationDelay: `${(a + 1) * 0.6}s` }} cx={ex} cy={ey - 19} rx="3.4" ry="6" fill="#ffe08a" />
            <circle cx={ex} cy={ey - 18} r="11" fill="#ffd36b" opacity=".18" />
          </g>
        )
      })}
      {/* garlands of crystal beads between arms */}
      <path d="M50 104C80 146 120 154 150 150C180 154 220 146 250 104" stroke="#e8eefc" strokeOpacity=".7" strokeWidth="1" strokeDasharray="1 3" strokeLinecap="round" fill="none" />
      <path d="M88 104C110 128 132 132 150 132C168 132 190 128 212 104" stroke="#e8eefc" strokeOpacity=".6" strokeWidth="1" strokeDasharray="1 3" strokeLinecap="round" fill="none" />
      {/* hanging crystals */}
      {strands.map((s, i) => (
        <g key={i}>
          <line x1={s.x} y1={s.y - 8} x2={s.x} y2={s.y + s.n * 7} stroke="#e8eefc" strokeOpacity=".45" strokeWidth=".6" />
          {Array.from({ length: s.n }).map((_, k) => <circle key={k} cx={s.x} cy={s.y + k * 7} r={s.tier === 1 ? 1.5 : 1.7} fill="#eef3ff" opacity=".85" />)}
          <path d={drop(s.x, s.y + s.n * 7, s.tier === 1 ? 1 : 1.2)} fill={`url(#${id}-crys)`} />
        </g>
      ))}
      {/* bottom finial */}
      <path d="M150 144l8 16-8 34-8-34z" fill={`url(#${id}-crys)`} />
      <circle cx="150" cy="224" r="4" fill={`url(#${id}-crys)`} />
      <path d="M150 196v24" stroke="#e8eefc" strokeOpacity=".5" strokeWidth=".8" />
      {/* glints */}
      {live && GLINTS.map(([x, y], i) => (
        <motion.path
          key={i}
          d={`M${x} ${y - 7}l1.4 5.6 5.6 1.4-5.6 1.4-1.4 5.6-1.4-5.6-5.6-1.4 5.6-1.4z`}
          fill="#ffffff"
          initial={{ opacity: 0, scale: 0.3 }}
          animate={{ opacity: [0, 1, 0], scale: [0.3, 1.2, 0.3], rotate: [0, 45, 90] }}
          transition={{ duration: 1.6, repeat: Infinity, repeatDelay: 1.4 + (i % 4) * 0.7, delay: i * 0.55, ease: 'easeInOut' }}
        />
      ))}
    </svg>
  )
}

/* ── Velvet curtain panel (one side). Mirror with CSS for the right side. ─── */
export function CurtainPanel({ id }) {
  return (
    <svg className="reception__curtain-svg" viewBox="0 0 200 600" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id={`${id}-velvet`} x1="0" y1="0" x2="1" y2="0">
          {Array.from({ length: 9 }).map((_, i) => (
            <stop key={i} offset={`${(i / 8) * 100}%`} stopColor={i % 2 ? '#0a1330' : '#2a3f86'} />
          ))}
        </linearGradient>
        <linearGradient id={`${id}-shade`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#000" stopOpacity=".35" />
          <stop offset="30%" stopColor="#000" stopOpacity="0" />
          <stop offset="100%" stopColor="#000" stopOpacity=".45" />
        </linearGradient>
      </defs>
      <path d="M0 0h200v560c-30 14-60 14-100 6S20 560 0 574z" fill={`url(#${id}-velvet)`} />
      <path d="M0 0h200v560c-30 14-60 14-100 6S20 560 0 574z" fill={`url(#${id}-shade)`} />
      {/* gold trim on the inner edge + fringe */}
      <path d="M196 0v560" stroke="#d4af37" strokeWidth="5" />
      <path d="M190 0v560" stroke="#f3dc9b" strokeWidth="1" strokeDasharray="2 5" />
      <path d="M0 568c20-8 60-8 100-2s70 6 100-6" stroke="#d4af37" strokeWidth="4" fill="none" />
      {Array.from({ length: 26 }).map((_, i) => {
        const x = 4 + i * 7.6
        const y = 568 + Math.sin((i / 25) * Math.PI) * -3
        return <line key={i} x1={x} y1={y} x2={x} y2={y + 14} stroke="#d4af37" strokeWidth="1.6" strokeLinecap="round" />
      })}
    </svg>
  )
}

/* tie-back tassel */
export function Tassel({ id }) {
  return (
    <svg className="reception__tassel" viewBox="0 0 40 90" aria-hidden="true">
      <defs>
        <linearGradient id={`${id}-t`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#8a6420" />
          <stop offset="50%" stopColor="#f3dc9b" />
          <stop offset="100%" stopColor="#8a6420" />
        </linearGradient>
      </defs>
      <path d="M20 0v14" stroke="#d4af37" strokeWidth="2" />
      <circle cx="20" cy="20" r="7" fill={`url(#${id}-t)`} />
      <path d="M13 26h14l4 46H9z" fill={`url(#${id}-t)`} />
      {Array.from({ length: 8 }).map((_, i) => <line key={i} x1={11 + i * 2.6} y1="34" x2={10 + i * 2.8} y2="84" stroke="#7a561a" strokeOpacity=".5" strokeWidth=".8" />)}
      <rect x="12" y="30" width="16" height="4" rx="1" fill="#7a561a" />
    </svg>
  )
}

/* ── Two sharbat glasses that clink ───────────────────────────────────────── */
function Glass({ id, drink, garnish }) {
  // a sharbat goblet centred on x=0, foot at y=0, rim at y=-118
  return (
    <g>
      <defs>
        <linearGradient id={`${id}-d`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={drink[0]} />
          <stop offset="100%" stopColor={drink[1]} />
        </linearGradient>
        <linearGradient id={`${id}-glass`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#ffffff" stopOpacity=".22" />
          <stop offset="40%" stopColor="#cfe0ff" stopOpacity=".05" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity=".16" />
        </linearGradient>
        <linearGradient id={`${id}-stem`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#9c7330" />
          <stop offset="50%" stopColor="#fff3c8" />
          <stop offset="100%" stopColor="#9c7330" />
        </linearGradient>
      </defs>
      {/* drink */}
      <path d="M-27 -106C-25 -86-14-77 0-77S25-86 27-106z" fill={`url(#${id}-d)`} />
      <ellipse cx="0" cy="-106" rx="27" ry="3.6" fill={drink[0]} />
      <ellipse cx="-6" cy="-106.4" rx="12" ry="1.4" fill="#fff" opacity=".4" />
      {/* bubbles */}
      {[[-9, -88, 1.4], [6, -84, 1.1], [-2, -96, 1], [11, -94, 1.2], [2, -82, .9]].map(([x, y, r], i) => (
        <circle key={i} className="reception__bubble" style={{ animationDelay: `${i * 0.45}s` }} cx={x} cy={y} r={r} fill="#fff" opacity=".75" />
      ))}
      {/* glass bowl */}
      <path d="M-29 -120C-29-90-17-74 0-74S29-90 29-120" fill={`url(#${id}-glass)`} stroke="#f3dc9b" strokeWidth="1.5" />
      <ellipse cx="0" cy="-120" rx="29" ry="4" fill="none" stroke="#f3dc9b" strokeWidth="1.3" />
      <path d="M-22 -114c0 16 5 28 12 34" stroke="#ffffff" strokeOpacity=".6" strokeWidth="2.2" fill="none" strokeLinecap="round" />
      <path d="M22 -112c-1 8-3 14-6 18" stroke="#ffffff" strokeOpacity=".3" strokeWidth="1.4" fill="none" strokeLinecap="round" />
      {/* stem + knop + foot */}
      <path d="M-2.2 -75h4.4l-.8 64h-2.8z" fill={`url(#${id}-stem)`} />
      <ellipse cx="0" cy="-52" rx="4.4" ry="3.2" fill="#d4af37" />
      <ellipse cx="0" cy="-30" rx="3" ry="2.2" fill="#d4af37" opacity=".8" />
      <path d="M-21 0c3-7 12-11 21-11S18-7 21 0z" fill={`url(#${id}-stem)`} />
      <ellipse cx="0" cy="0" rx="21" ry="2.4" fill="#b8892c" />
      {/* garnish on the rim */}
      {garnish === 'lime' ? (
        <g transform="translate(24 -116)">
          <circle r="10" fill="#c6e36b" stroke="#6a9a1f" strokeWidth="2" />
          <circle r="6.6" fill="none" stroke="#e9f7b8" strokeWidth=".8" />
          {Array.from({ length: 6 }).map((_, i) => <line key={i} x1="0" y1="0" x2={7 * Math.cos((i * Math.PI) / 3)} y2={7 * Math.sin((i * Math.PI) / 3)} stroke="#8fbf3a" strokeWidth=".8" />)}
        </g>
      ) : (
        <g transform="translate(-22 -120) rotate(-24)">
          <path d="M0 0c6-10 16-10 20-4-6 8-14 10-20 4z" fill="#4f9a3a" />
          <path d="M0 0c-2-10 6-16 12-14 0 8-6 14-12 14z" fill="#6cbf4a" />
          <path d="M0 0l15-5" stroke="#2f6a1e" strokeWidth=".7" />
        </g>
      )}
    </g>
  )
}

export function Glasses({ id, controls, flash }) {
  return (
    <svg className="reception__glasses-svg" viewBox="0 0 240 150" role="img" aria-label="Two glasses of sharbat raised in a toast">
      <motion.g custom={-1} animate={controls} style={{ originX: 0.5, originY: 1 }}>
        <g transform="translate(86 146)"><Glass id={`${id}-l`} drink={['#ff8fb1', '#c8204a']} garnish="mint" /></g>
      </motion.g>
      <motion.g custom={1} animate={controls} style={{ originX: 0.5, originY: 1 }}>
        <g transform="translate(154 146)"><Glass id={`${id}-r`} drink={['#ffd36b', '#f28c28']} garnish="lime" /></g>
      </motion.g>
      {/* the 'ting' — a star flash where the rims meet */}
      <motion.g initial={{ opacity: 0, scale: 0.2 }} animate={flash} style={{ originX: 0.5, originY: 0.5 }}>
        <path d="M120 6l3 13 13 3-13 3-3 13-3-13-13-3 13-3z" fill="#fff6d5" />
        <circle cx="120" cy="22" r="3" fill="#fff" />
        <path d="M108 10l4 4M132 10l-4 4M108 34l4-4M132 34l-4-4" stroke="#f3dc9b" strokeWidth="1.4" strokeLinecap="round" />
      </motion.g>
    </svg>
  )
}

/* Faint ballroom architecture behind everything: arched windows with jaali, pilasters, moonlight. */
export function Backdrop({ id }) {
  const arch = (x, w, top, bot) => `M${x} ${bot}V${top + w / 2}A${w / 2} ${w / 2} 0 0 1 ${x + w} ${top + w / 2}V${bot}z`
  return (
    <svg className="reception__backdrop-svg" viewBox="0 0 400 640" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <defs>
        <linearGradient id={`${id}-win`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#3a56a8" stopOpacity=".32" />
          <stop offset="100%" stopColor="#0c1636" stopOpacity=".1" />
        </linearGradient>
      </defs>
      {[[52, 70], [278, 70]].map(([x, w]) => (
        <g key={x}>
          <path d={arch(x - 6, w + 12, 236, 470)} fill="none" stroke="#d4af37" strokeOpacity=".28" strokeWidth="1.2" />
          <path d={arch(x, w, 244, 470)} fill={`url(#${id}-win)`} stroke="#d4af37" strokeOpacity=".38" strokeWidth="1" />
          <path d={`M${x + w / 2} 246V470M${x} 330H${x + w}M${x} 400H${x + w}`} stroke="#d4af37" strokeOpacity=".25" strokeWidth=".8" />
          <circle cx={x + w / 2} cy={286} r={w * 0.26} fill="none" stroke="#d4af37" strokeOpacity=".3" strokeWidth=".8" />
          <circle cx={x + w / 2} cy={286} r={w * 0.14} fill="none" stroke="#d4af37" strokeOpacity=".22" strokeWidth=".8" strokeDasharray="1.5 2.5" />
        </g>
      ))}
      {/* pilasters */}
      {[30, 146, 254, 370].map((x) => (
        <g key={x} opacity=".5">
          <rect x={x - 5} y="220" width="10" height="260" fill="#16255a" />
          <rect x={x - 8} y="214" width="16" height="6" fill="#d4af37" opacity=".35" />
          <path d={`M${x} 226V476`} stroke="#d4af37" strokeOpacity=".25" strokeWidth=".6" />
        </g>
      ))}
      {/* cornice */}
      <path d="M0 204H400" stroke="#d4af37" strokeOpacity=".3" strokeWidth="1" />
      <path d="M0 210H400" stroke="#d4af37" strokeOpacity=".16" strokeWidth="1" strokeDasharray="2 4" />
    </svg>
  )
}

/* ── Ballroom: stage with the couple's royal seat, round dinner tables, floor shine ── */
export function Ballroom({ id }) {
  const table = (x, y, s) => (
    <g key={x} transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx="0" cy="0" rx="34" ry="8" fill="#0b1430" stroke="#d4af37" strokeOpacity=".5" />
      <path d="M-34 0v20c0 4 68 4 68 0V0" fill="#0b1430" />
      <path d="M-34 0c0 6 68 6 68 0" stroke="#d4af37" strokeOpacity=".35" fill="none" />
      {/* candles */}
      <rect x="-1.5" y="-26" width="3" height="22" fill="#d4af37" opacity=".8" />
      <ellipse className="reception__candle" cx="0" cy="-30" rx="2.2" ry="4.4" fill="#ffd36b" />
      <circle cx="0" cy="-26" r="12" fill="#ffd36b" opacity=".12" />
      {/* chairs */}
      {[-40, 40].map((cx) => <path key={cx} d={`M${cx - 6} 20v-24c0-6 12-6 12 0v24`} fill="#0b1430" stroke="#d4af37" strokeOpacity=".3" />)}
    </g>
  )
  return (
    <svg className="reception__ballroom-svg" viewBox="0 0 400 170" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
      <defs>
        <linearGradient id={`${id}-floor`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#16255a" />
          <stop offset="100%" stopColor="#070d22" />
        </linearGradient>
        <radialGradient id={`${id}-spot`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ffe6a8" stopOpacity=".28" />
          <stop offset="100%" stopColor="#ffe6a8" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${id}-sofa`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#f3dc9b" />
          <stop offset="100%" stopColor="#9c7330" />
        </linearGradient>
      </defs>
      {/* warm pool of light around the stage */}
      <ellipse cx="200" cy="66" rx="150" ry="62" fill={`url(#${id}-spot)`} />
      {/* stage */}
      <path d="M90 92h220l16 14H74z" fill="#1b2c66" />
      <path d="M74 106h252v10H74z" fill="#0d1838" />
      <path d="M74 106h252" stroke="#d4af37" strokeWidth="1.2" />
      {/* royal seat for the couple */}
      <g transform="translate(200 92)">
        {/* royal loveseat */}
        <path d="M-62 0v-24c0-10 8-15 17-14 6-16 26-26 45-26s39 10 45 26c9-1 17 4 17 14V0z" fill={`url(#${id}-sofa)`} />
        <path d="M-52 -4v-18c0-6 6-9 12-8 5-13 22-21 40-21s35 8 40 21c6-1 12 2 12 8v18z" fill="#7a0f2a" />
        <path d="M-30 -40c8 6 8 16 0 22M30 -40c-8 6-8 16 0 22M0 -50v30" stroke="#5a0a1e" strokeOpacity=".6" fill="none" />
        <path d="M-58 -14c-10 0-12 14-2 14h120c10 0 8-14-2-14z" fill="#9b1436" />
        <path d="M-66 0v-16c0-8 12-8 12 0V0M54 0v-16c0-8 12-8 12 0V0" fill={`url(#${id}-sofa)`} />
        <path d="M-64 -1h128" stroke="#f3dc9b" strokeWidth="3" />
        <path d="M-8 -70c4-8 12-8 16 0l-8 8z" fill="#f3dc9b" />
        <circle cx="0" cy="-74" r="3.4" fill="#fff3c8" />
        {/* floral arch: a green vine of roses and jasmine over the loveseat */}
        <path d="M-74 -2V-14A74 72 0 0 1 74 -14V-2" fill="none" stroke="#2f5a14" strokeWidth="3" />
        {Array.from({ length: 17 }).map((_, i) => {
          const a = Math.PI + (i / 16) * Math.PI
          const x = Math.cos(a) * 74
          const y = -14 + Math.sin(a) * 72
          const deg = (a * 180) / Math.PI + 90
          const big = i % 2 === 0
          return (
            <g key={i}>
              <ellipse cx={x} cy={y} rx="5" ry="2.2" fill="#4f7a28" transform={`rotate(${deg + 40} ${x} ${y}) translate(5 0)`} />
              <circle cx={x} cy={y} r={big ? 5.2 : 3.6} fill={big ? (i % 4 ? '#f4c2c2' : '#e75480') : '#fff8ec'} />
              <circle cx={x} cy={y} r={big ? 2 : 1.3} fill={big ? '#b8204a' : '#d4af37'} opacity=".8" />
            </g>
          )
        })}
        {/* flower stands at the arch feet */}
        {[-78, 78].map((x) => (
          <g key={x}>
            <path d={`M${x - 6} 0l2-12h8l2 12z`} fill="#d4af37" opacity=".85" />
            <circle cx={x - 4} cy="-16" r="4.4" fill="#e75480" />
            <circle cx={x + 4} cy="-17" r="4" fill="#fff8ec" />
            <circle cx={x} cy="-22" r="4.2" fill="#f4c2c2" />
          </g>
        ))}
      </g>
      {/* floor */}
      <path d="M0 116h400v54H0z" fill={`url(#${id}-floor)`} />
      <path d="M0 116h400" stroke="#d4af37" strokeOpacity=".35" />
      <ellipse cx="200" cy="124" rx="140" ry="6" fill="#ffe6a8" opacity=".08" />
      {/* dinner tables in the foreground */}
      {table(44, 132, 0.9)}
      {table(356, 132, 0.9)}
      {table(122, 146, 1)}
      {table(278, 146, 1)}
    </svg>
  )
}
