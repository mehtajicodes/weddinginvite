/* Baraat — SVG art: procession figures, ghodi, fireworks, jhalar lights, Ayodhya skyline.
   All ids prefixed "baraat-". Procession viewBox: 0 0 1000 380, ground at y = 360, everyone faces right. */

export function BaraatDefs() {
  return (
    <defs>
      <linearGradient id="baraat-horse" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#ffffff" />
        <stop offset=".6" stopColor="#f4efe6" />
        <stop offset="1" stopColor="#d9cfc0" />
      </linearGradient>
      <linearGradient id="baraat-gold" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#fff1b8" />
        <stop offset=".45" stopColor="#e8b53c" />
        <stop offset="1" stopColor="#9c6a1a" />
      </linearGradient>
      <linearGradient id="baraat-velvet" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#d01f2e" />
        <stop offset="1" stopColor="#7d0a17" />
      </linearGradient>
      <linearGradient id="baraat-sherwani" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#fff6dc" />
        <stop offset=".6" stopColor="#f3dca0" />
        <stop offset="1" stopColor="#d9b56a" />
      </linearGradient>
      <radialGradient id="baraat-lampglow" cx="50%" cy="50%" r="50%">
        <stop offset="0" stopColor="#fff6c8" stopOpacity=".95" />
        <stop offset=".35" stopColor="#ffd166" stopOpacity=".55" />
        <stop offset="1" stopColor="#f7b32b" stopOpacity="0" />
      </radialGradient>
      <radialGradient id="baraat-fwglow" cx="50%" cy="50%" r="50%">
        <stop offset="0" stopColor="#fff3d1" stopOpacity=".45" />
        <stop offset=".5" stopColor="#ffb347" stopOpacity=".14" />
        <stop offset="1" stopColor="#ffb347" stopOpacity="0" />
      </radialGradient>
      <radialGradient id="baraat-groundglow" cx="50%" cy="50%" r="50%">
        <stop offset="0" stopColor="#ffb347" stopOpacity=".45" />
        <stop offset="1" stopColor="#ffb347" stopOpacity="0" />
      </radialGradient>
    </defs>
  )
}

/* ── small parts ───────────────────────────────────────────────────────── */
const Shoe = ({ x = 0, c = '#7a3b12' }) => <path d={`M${x - 6} -7 h11 q7 0 10 5 l-2 2 h-19z`} fill={c} />

function Legs({ pants = '#fbf3e2', far = '#e3d6bd', shoe, d = 0, dance = false }) {
  const cls = dance ? 'baraat__leg baraat__leg--dance' : 'baraat__leg'
  return (
    <g>
      <g className={cls} style={{ animationDelay: `${d - 0.42}s` }}>
        <path d="M-3 -64 L-3 -8" stroke={far} strokeWidth="10" strokeLinecap="round" />
        <Shoe x={-3} c={shoe} />
      </g>
      <g className={cls} style={{ animationDelay: `${d}s` }}>
        <path d="M3 -64 L3 -8" stroke={pants} strokeWidth="10" strokeLinecap="round" />
        <Shoe x={3} c={shoe} />
      </g>
    </g>
  )
}

function Kurta({ c, trim = '#f3c65a', long = false }) {
  const hem = long ? -40 : -52
  return (
    <g>
      <path d={`M-14 -120 Q-17 -92 -22 ${hem} L22 ${hem} Q17 -92 14 -120 Q0 -126 -14 -120Z`} fill={c} />
      <path d={`M-21.5 ${hem + 3} L21.5 ${hem + 3}`} stroke={trim} strokeWidth="3" />
      <path d="M5 -119 V-84" stroke={trim} strokeWidth="2" strokeDasharray="1.5 5" strokeLinecap="round" />
      <path d="M-14 -120 Q0 -114 14 -120" stroke={trim} strokeWidth="2" fill="none" />
    </g>
  )
}

function Head({ skin, safa, safaLine = '#f3c65a', mustache = true, cap }) {
  return (
    <g>
      <rect x="-4" y="-129" width="8" height="10" fill={skin} />
      {!cap && <path d="M-10 -142 Q-24 -128 -21 -106 L-14 -108 Q-15 -126 -5 -140Z" fill={safa} />}
      <circle cx="1" cy="-137" r="11" fill={skin} />
      <path d="M11 -139 l3.5 4 -3.5 1" fill={skin} />
      <circle cx="7" cy="-139" r="1.4" fill="#2a1208" />
      {mustache && <path d="M4 -131.5 q4 2.6 8.5 0" stroke="#2a1208" strokeWidth="2" fill="none" strokeLinecap="round" />}
      <path d="M-9 -134 q2 4 6 3" stroke="#2a1208" strokeOpacity=".25" strokeWidth="1.2" fill="none" />
      {cap || (
        <g>
          <path d="M-12 -138 Q-15 -157 0 -159 Q16 -159 13.5 -141 Q2 -148 -12 -138Z" fill={safa} />
          <path d="M-11 -146 Q2 -153 13 -147 M-9 -152 Q2 -157 11 -152" stroke={safaLine} strokeWidth="1.3" fill="none" />
          <path d="M-5 -157 Q-14 -172 -3 -175 Q0 -166 1 -158Z" fill={safa} />
        </g>
      )}
    </g>
  )
}

const Hand = ({ x, y, skin }) => <circle cx={x} cy={y} r="4.2" fill={skin} />

/* ── people ────────────────────────────────────────────────────────────── */

/* Roshni (gas-lamp) carrier — a brass lamp tree balanced on the head. */
export function LampMan({ x, d = 0, skin = '#b07045', kurta = '#7d0a17', safa = '#f7b32b' }) {
  const globe = (gx, gy, k) => (
    <g key={k}>
      <circle className="baraat__glow" cx={gx} cy={gy} r="26" fill="url(#baraat-lampglow)" style={{ animationDelay: `${-k * 0.37 - d}s` }} />
      <path d={`M${gx - 6} ${gy + 9} h12 l-2 4 h-8z`} fill="url(#baraat-gold)" />
      <ellipse cx={gx} cy={gy} rx="7.5" ry="10" fill="#fff7d6" stroke="#f3c65a" strokeWidth="1" />
      <circle cx={gx} cy={gy + 1} r="3.6" fill="#fff" />
      <path d={`M${gx - 5} ${gy - 10} h10 l-2 -5 h-6z`} fill="url(#baraat-gold)" />
      <circle cx={gx} cy={gy - 17} r="2" fill="#f3c65a" />
    </g>
  )
  return (
    <g transform={`translate(${x} 360)`}>
      <g className="baraat__bob" style={{ animationDelay: `${-d}s` }}>
        <Legs d={-d} shoe="#4a2510" pants="#f6ecd8" />
        <Kurta c={kurta} />
        {/* arms up to the tray */}
        <path d="M-12 -116 Q-24 -138 -17 -158" stroke={kurta} strokeWidth="8" strokeLinecap="round" fill="none" />
        <path d="M12 -116 Q24 -138 17 -158" stroke={kurta} strokeWidth="8" strokeLinecap="round" fill="none" />
        <Hand x={-17} y={-160} skin={skin} />
        <Hand x={17} y={-160} skin={skin} />
        <Head skin={skin} safa={safa} safaLine="#b5121b" />
        {/* lamp tree */}
        <g className="baraat__lamp" style={{ animationDelay: `${-d}s` }}>
          <ellipse cx="0" cy="-161" rx="21" ry="4.5" fill="url(#baraat-gold)" />
          <path d="M-1.6 -163 V-232 h3.2 V-163z" fill="url(#baraat-gold)" />
          <path d="M0 -190 Q-14 -186 -26 -196 M0 -190 Q14 -186 26 -196 M0 -214 Q-10 -212 -16 -222 M0 -214 Q10 -212 16 -222" stroke="#e8b53c" strokeWidth="2.2" fill="none" />
          <path d="M-20 -176 Q0 -168 20 -176" stroke="#e8b53c" strokeWidth="1.5" fill="none" />
          {globe(-28, -206, 0)}
          {globe(28, -206, 1)}
          {globe(-16, -232, 2)}
          {globe(16, -232, 3)}
          {globe(0, -250, 4)}
        </g>
      </g>
    </g>
  )
}

/* Band-baja trumpeter in a red & gold band uniform. */
export function Trumpeter({ x, d = 0, skin = '#c98b5e' }) {
  const cap = (
    <g>
      <path d="M-11 -140 L-10 -162 Q1 -166 12 -162 L12 -141Z" fill="#b5121b" />
      <path d="M-11 -145 H12" stroke="#f3c65a" strokeWidth="3" />
      <path d="M10 -142 Q18 -141 19 -138 L11 -139" fill="#2a1208" />
      <path d="M1 -164 Q-6 -182 2 -190 Q6 -178 3 -164Z" fill="#fff" />
      <circle cx="1" cy="-164" r="2.6" fill="#f3c65a" />
    </g>
  )
  return (
    <g transform={`translate(${x} 360)`}>
      <g className="baraat__bob" style={{ animationDelay: `${-d}s` }}>
        <Legs d={-d} shoe="#1d0d06" pants="#fff" far="#e6e0d6" />
        <path d="M3 -62 V-10" stroke="#b5121b" strokeWidth="2" />
        <Kurta c="#b5121b" trim="#f3c65a" />
        <path d="M-12 -110 H12 M-13 -102 H13 M-14 -94 H14 M-15 -86 H15" stroke="#f3c65a" strokeWidth="1.6" />
        <Head skin={skin} cap={cap} />
        <g className="baraat__trumpet" style={{ animationDelay: `${-d}s` }}>
          {/* far arm */}
          <path d="M-8 -114 Q8 -120 24 -134" stroke="#8e0d17" strokeWidth="7" strokeLinecap="round" fill="none" />
          {/* trumpet */}
          <path d="M12 -133.5 L50 -137" stroke="url(#baraat-gold)" strokeWidth="3.4" strokeLinecap="round" />
          <path d="M22 -134 q8 9 18 2" stroke="#e8b53c" strokeWidth="2.2" fill="none" />
          <rect x="26" y="-143" width="3" height="7" fill="#e8b53c" />
          <rect x="31" y="-143.5" width="3" height="7" fill="#e8b53c" />
          <path d="M48 -138 L66 -149 Q70 -137 66 -124 Z" fill="url(#baraat-gold)" />
          <ellipse cx="67" cy="-136.5" rx="2.6" ry="12.5" fill="#fff1b8" stroke="#9c6a1a" strokeWidth=".8" />
          {/* near arm */}
          <path d="M10 -114 Q22 -112 30 -132" stroke="#b5121b" strokeWidth="8" strokeLinecap="round" fill="none" />
          <Hand x={30} y={-134} skin={skin} />
          <Hand x={24} y={-135} skin={skin} />
        </g>
        <g className="baraat__notes" fill="#ffd166">
          <path className="baraat__note" d="M76 -160 v-14 l8 -2 v12 a3.2 2.6 0 1 1 -1.6 -2.2 v-6.4 l-4.8 1.2 v9 a3.2 2.6 0 1 1 -1.6 -2.2z" />
          <path className="baraat__note baraat__note--2" d="M84 -150 v-12 a3.2 2.6 0 1 1 -1.6 -2.2" stroke="#ffd166" strokeWidth="1.6" />
        </g>
      </g>
    </g>
  )
}

/* Dhol player. */
export function DholPlayer({ x, d = 0, skin = '#a8673f' }) {
  const zig = Array.from({ length: 9 }).map((_, i) => `${-8 + i * 4.4} ${i % 2 ? -99 : -69}`).join(' L')
  return (
    <g transform={`translate(${x} 360)`}>
      <g className="baraat__bob baraat__bob--hard" style={{ animationDelay: `${-d}s` }}>
        <Legs d={-d} shoe="#4a2510" pants="#fff6e0" />
        <Kurta c="#f28c28" trim="#b5121b" />
        <path d="M-12 -120 L30 -84" stroke="#7d0a17" strokeWidth="3" />
        <Head skin={skin} safa="#c1121f" safaLine="#f7b32b" />
        {/* dhol */}
        <g>
          <path d="M-8 -101 Q12 -106 32 -101 L32 -67 Q12 -62 -8 -67Z" fill="url(#baraat-velvet)" />
          <path d={`M${zig}`} stroke="#f3c65a" strokeWidth="1.3" fill="none" />
          <ellipse cx="-8" cy="-84" rx="5.5" ry="17.5" fill="#f6e7c1" stroke="#9c6a1a" strokeWidth="2" />
          <ellipse cx="32" cy="-84" rx="5.5" ry="17.5" fill="#f6e7c1" stroke="#9c6a1a" strokeWidth="2" />
        </g>
        {/* arms with sticks */}
        <g className="baraat__beat">
          <path d="M-12 -116 Q-22 -100 -16 -92" stroke="#d9741d" strokeWidth="8" strokeLinecap="round" fill="none" />
          <Hand x={-16} y={-92} skin={skin} />
          <path d="M-16 -92 L-6 -80" stroke="#6b3a12" strokeWidth="2.2" strokeLinecap="round" />
        </g>
        <g className="baraat__beat baraat__beat--b">
          <path d="M10 -114 Q30 -116 40 -104" stroke="#f28c28" strokeWidth="8" strokeLinecap="round" fill="none" />
          <Hand x={41} y={-103} skin={skin} />
          <path d="M42 -102 Q44 -90 36 -82" stroke="#6b3a12" strokeWidth="2.6" fill="none" strokeLinecap="round" />
        </g>
      </g>
    </g>
  )
}

/* Dancing baraati — arms up, bhangra style. */
export function Dancer({ x, d = 0, skin = '#c98b5e', kurta = '#e75480', safa = '#f7b32b', flip = false }) {
  return (
    <g transform={`translate(${x} 360)`}>
      <g className="baraat__bob baraat__bob--dance" style={{ animationDelay: `${-d}s` }}>
        <Legs d={-d} dance shoe="#5a2a10" pants="#fff6e0" />
        <Kurta c={kurta} trim="#f3c65a" />
        <Head skin={skin} safa={safa} safaLine="#b5121b" />
        <g className={`baraat__arms${flip ? ' baraat__arms--b' : ''}`} style={{ animationDelay: `${-d}s` }}>
          <path d="M-12 -116 L-26 -138 L-22 -162" stroke={kurta} strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <path d="M12 -116 L28 -136 L34 -158" stroke={kurta} strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <Hand x={-22} y={-164} skin={skin} />
          <Hand x={34} y={-160} skin={skin} />
        </g>
      </g>
    </g>
  )
}

/* Dancing lady in a lehenga. */
export function LadyDancer({ x, d = 0, skin = '#d9a074', lehenga = '#c2185b', choli = '#f7b32b', dupatta = '#ffb3c7' }) {
  return (
    <g transform={`translate(${x} 360)`}>
      <g className="baraat__bob baraat__bob--dance" style={{ animationDelay: `${-d}s` }}>
        <Shoe x={-6} c="#c9a24c" />
        <Shoe x={8} c="#c9a24c" />
        {/* dupatta flowing behind */}
        <path className="baraat__dupatta" d="M-8 -150 Q-34 -120 -40 -70 Q-30 -76 -22 -70 Q-22 -110 -2 -140Z" fill={dupatta} opacity=".85" />
        <g className="baraat__skirt">
          <path d="M-13 -82 L13 -82 L34 -8 Q0 2 -34 -8Z" fill={lehenga} />
          <path d="M-33 -12 Q0 -2 33 -12" stroke="#f3c65a" strokeWidth="4" fill="none" />
          <path d="M-24 -40 Q0 -34 24 -40" stroke="#f3c65a" strokeWidth="1.5" fill="none" strokeDasharray="2 4" />
          <path d="M-6 -80 L-14 -10 M6 -80 L14 -10" stroke="#8e0e43" strokeOpacity=".4" strokeWidth="1.2" />
        </g>
        <path d="M-12 -118 Q-14 -100 -13 -82 L13 -82 Q14 -100 12 -118 Q0 -123 -12 -118Z" fill={choli} />
        <path d="M-12 -94 h25" stroke={skin} strokeWidth="5" />
        <rect x="-4" y="-129" width="8" height="10" fill={skin} />
        {/* hair + braid */}
        <path d="M-10 -142 Q-16 -120 -14 -96" stroke="#1d0d06" strokeWidth="5" strokeLinecap="round" fill="none" />
        <circle cx="1" cy="-137" r="11" fill={skin} />
        <path d="M11 -139 l3.5 4 -3.5 1" fill={skin} />
        <path d="M-11 -136 Q-12 -151 2 -150 Q12 -150 12 -142 Q2 -146 -11 -136Z" fill="#1d0d06" />
        <circle cx="7" cy="-139" r="1.3" fill="#2a1208" />
        <circle cx="9" cy="-144.5" r="1.1" fill="#c1121f" />
        <circle cx="-1" cy="-128" r="1.8" fill="#f3c65a" />
        <path d="M-12 -146 Q0 -156 12 -146" stroke={dupatta} strokeWidth="3" fill="none" />
        {/* arms: one up, one out (mudra) */}
        <g className="baraat__arms baraat__arms--lady" style={{ animationDelay: `${-d}s` }}>
          <path d="M-11 -114 Q-26 -130 -20 -156" stroke={skin} strokeWidth="5.5" strokeLinecap="round" fill="none" />
          <path d="M11 -114 Q28 -112 36 -126" stroke={skin} strokeWidth="5.5" strokeLinecap="round" fill="none" />
          <path d="M-23 -146 h7 M33 -121 l5 4" stroke="#f3c65a" strokeWidth="2.4" />
          <circle cx="-20" cy="-158" r="3.6" fill={skin} />
          <circle cx="37" cy="-128" r="3.6" fill={skin} />
        </g>
      </g>
    </g>
  )
}

/* Umbrella (chhatri) bearer + the ornate royal umbrella over the groom. */
export function ChhatriBearer({ x, d = 0, skin = '#b07045' }) {
  const scallops = Array.from({ length: 10 }).map((_, i) => {
    const sx = -62 + i * 12.4
    return `M${sx} 0 q6.2 9 12.4 0`
  }).join(' ')
  return (
    <g transform={`translate(${x} 360)`}>
      <g className="baraat__bob" style={{ animationDelay: `${-d}s` }}>
        <Legs d={-d} shoe="#4a2510" pants="#f6ecd8" />
        <Kurta c="#fff3d6" trim="#c1121f" />
        <Head skin={skin} safa="#c1121f" />
        {/* pole */}
        <path d="M14 -132 L84 -268" stroke="url(#baraat-gold)" strokeWidth="4" strokeLinecap="round" />
        <path d="M-10 -114 Q4 -124 18 -140" stroke="#f0dfbd" strokeWidth="8" strokeLinecap="round" fill="none" />
        <path d="M12 -114 Q22 -116 26 -150" stroke="#fff3d6" strokeWidth="8" strokeLinecap="round" fill="none" />
        <Hand x={19} y={-141} skin={skin} />
        <Hand x={27} y={-153} skin={skin} />
        {/* canopy */}
        <g transform="translate(84 -268) rotate(14)">
          <g className="baraat__chhatri">
            <path d="M-62 0 Q-60 -40 0 -48 Q60 -40 62 0Z" fill="url(#baraat-velvet)" />
            <path d="M-46 -2 Q-40 -34 0 -46 M46 -2 Q40 -34 0 -46 M-22 -2 Q-18 -40 0 -46 M22 -2 Q18 -40 0 -46" stroke="#f3c65a" strokeWidth="1.4" fill="none" />
            <path d="M-58 -14 Q0 -26 58 -14" stroke="#f3c65a" strokeWidth="2" fill="none" strokeDasharray="1 4" strokeLinecap="round" />
            <path d={scallops} fill="#e8b53c" stroke="#9c6a1a" strokeWidth=".8" />
            <path d="M-62 0 H62" stroke="#fff1b8" strokeWidth="2.4" />
            <g className="baraat__tassels">
              {Array.from({ length: 11 }).map((_, i) => (
                <g key={i}>
                  <path d={`M${-62 + i * 12.4} 1 v12`} stroke="#e8b53c" strokeWidth="1.2" />
                  <circle cx={-62 + i * 12.4} cy="15" r="2.4" fill={i % 2 ? '#c1121f' : '#f7b32b'} />
                </g>
              ))}
            </g>
            <path d="M-5 -46 Q0 -64 5 -46Z" fill="url(#baraat-gold)" />
            <circle cx="0" cy="-58" r="4.5" fill="url(#baraat-gold)" />
            <path d="M0 -62 v-10" stroke="#e8b53c" strokeWidth="2" strokeLinecap="round" />
          </g>
        </g>
      </g>
    </g>
  )
}

/* ── the ghodi with the groom ──────────────────────────────────────────── */
function HorseLeg({ x, far, d, front }) {
  const c = far ? '#d9cfc0' : 'url(#baraat-horse)'
  const edge = far ? '#bfb3a2' : '#cfc4b3'
  return (
    <g className={`baraat__hl${front ? ' baraat__hl--f' : ''}`} style={{ animationDelay: `${d}s` }}>
      <path d={`M${x - 12} -110 L${x + 12} -110 L${x + 5} -54 L${x - 5} -54Z`} fill={c} />
      <path d={`M${x - 12} -100 L${x - 5} -54 M${x + 12} -100 L${x + 5} -54`} stroke={edge} strokeWidth=".8" />
      <g className={`baraat__ll${front ? ' baraat__ll--f' : ''}`} style={{ animationDelay: `${d}s` }}>
        <path d={`M${x - 5.5} -56 L${x + 5.5} -56 L${x + 4.5} -14 L${x - 4.5} -14Z`} fill={c} stroke={edge} strokeWidth=".8" />
        <circle cx={x} cy="-22" r="6" fill={c} />
        <path d={`M${x - 5} -30 h10`} stroke="#e8b53c" strokeWidth="2.6" strokeDasharray="2 1.4" />
        <path d={`M${x - 5.5} -14 h11 l2.5 12 h-16z`} fill="#4a3b30" />
      </g>
    </g>
  )
}

export function GhodiWithGroom({ x, skin = '#c98b5e' }) {
  const garland = Array.from({ length: 9 }).map((_, i) => {
    const t = i / 8
    const gx = (1 - t) * (1 - t) * 50 + 2 * (1 - t) * t * 70 + t * t * 92
    const gy = (1 - t) * (1 - t) * -150 + 2 * (1 - t) * t * -112 + t * t * -150
    return <circle key={i} cx={gx} cy={gy} r="4.2" fill={i % 2 ? '#f28c28' : '#f7b32b'} stroke="#c2410c" strokeWidth=".6" />
  })
  const fringe = Array.from({ length: 12 }).map((_, i) => {
    const fx = -48 + i * 8.2
    return (
      <g key={i}>
        <path d={`M${fx} -95 v9`} stroke="#e8b53c" strokeWidth="1.2" />
        <path d={`M${fx - 2.2} -86 h4.4 l-2.2 6z`} fill={i % 2 ? '#e8b53c' : '#c1121f'} />
      </g>
    )
  })
  const sehra = Array.from({ length: 6 }).map((_, i) => {
    const sx = 4 + i * 2.6
    return (
      <g key={i}>
        <path d={`M${sx} -246 V${-214 + (i % 2) * 4}`} stroke="#fff6dc" strokeWidth=".9" />
        {[0, 1, 2, 3].map((k) => <circle key={k} cx={sx} cy={-241 + k * 8 + (i % 2) * 2} r="1.5" fill={k % 2 ? '#fff' : '#f7b32b'} />)}
      </g>
    )
  })
  return (
    <g transform={`translate(${x} 360)`}>
      <g className="baraat__bob baraat__bob--horse">
        <ellipse cx="0" cy="-2" rx="96" ry="7" fill="rgba(0,0,0,.28)" />
        {/* far legs */}
        <HorseLeg x={-40} far d={0} />
        <HorseLeg x={34} far d={-0.45} front />
        {/* tail */}
        <g className="baraat__tail">
          <path d="M-72 -138 Q-100 -128 -98 -84 Q-92 -100 -86 -96 Q-90 -84 -84 -70 Q-80 -96 -70 -120Z" fill="#f1ebe0" stroke="#cfc4b3" strokeWidth=".8" />
          <path d="M-80 -128 Q-92 -110 -90 -88 M-76 -126 Q-84 -110 -84 -84" stroke="#cfc4b3" strokeWidth=".8" fill="none" />
          <circle cx="-74" cy="-134" r="4" fill="#e8b53c" />
        </g>
        {/* body */}
        <path d="M-76 -128 C-76 -152 -40 -158 0 -154 C40 -152 62 -150 74 -130 C80 -108 66 -92 42 -92 L-40 -92 C-68 -92 -78 -106 -76 -128Z" fill="url(#baraat-horse)" stroke="#cfc4b3" strokeWidth="1" />
        {/* neck + head (nodding) */}
        <g className="baraat__neck">
          <path d="M42 -146 C52 -176 68 -204 86 -218 L106 -208 C98 -186 88 -160 74 -118Z" fill="url(#baraat-horse)" stroke="#cfc4b3" strokeWidth="1" />
          <path d="M84 -219 C92 -230 104 -230 111 -221 L134 -186 C138 -177 130 -170 121 -172 L101 -181 C94 -188 88 -201 84 -219Z" fill="url(#baraat-horse)" stroke="#cfc4b3" strokeWidth="1" />
          <path d="M90 -224 l-1 -13 7 9z M98 -227 l1 -13 6 10z" fill="#f1ebe0" stroke="#cfc4b3" strokeWidth=".8" />
          {/* mane */}
          <path d="M84 -220 C68 -206 54 -184 44 -150 L52 -148 C58 -176 72 -200 88 -214Z" fill="#efe7da" />
          <path d="M80 -214 l-8 4 M72 -204 l-8 3 M64 -192 l-8 2 M57 -178 l-8 2 M51 -164 l-7 1" stroke="#cfc4b3" strokeWidth="1" />
          <circle cx="104" cy="-210" r="2.2" fill="#2a1208" />
          <path d="M101 -212 q3 -2 6 0" stroke="#2a1208" strokeWidth=".8" fill="none" />
          <circle cx="128" cy="-180" r="1.6" fill="#8a7a6a" />
          {/* bridle + forehead plate */}
          <path d="M88 -212 L122 -176 M108 -219 L96 -190 L126 -173" stroke="url(#baraat-gold)" strokeWidth="2.4" fill="none" />
          <path d="M95 -222 l8 -2 4 10 -8 4z" fill="url(#baraat-gold)" />
          <circle cx="101" cy="-217" r="2" fill="#c1121f" />
          {/* kalgi plume */}
          <g className="baraat__plume">
            <path d="M96 -228 Q84 -252 92 -266 Q98 -250 99 -229Z" fill="#c1121f" />
            <path d="M98 -228 Q100 -256 112 -262 Q106 -246 101 -228Z" fill="#f7b32b" />
            <path d="M95 -229 Q88 -246 80 -250 Q86 -240 93 -227Z" fill="#fff" />
          </g>
          {garland}
        </g>
        {/* near legs */}
        <HorseLeg x={-52} d={-0.45} />
        <HorseLeg x={46} d={0} front />
        {/* jhool (saddle cloth) */}
        <path d="M-50 -150 Q0 -160 42 -150 L46 -96 Q0 -90 -52 -96Z" fill="url(#baraat-velvet)" stroke="#e8b53c" strokeWidth="3" />
        <path d="M-43 -143 Q0 -151 36 -143 L39 -103 Q0 -98 -45 -103Z" fill="none" stroke="#f3c65a" strokeWidth="1.2" strokeDasharray="3 3" />
        {[-30, -10, 10, 28].map((mx, i) => (
          <g key={i}>
            <path d={`M${mx} -131 l5 7 -5 7 -5 -7z`} fill="#f3c65a" />
            <circle cx={mx} cy="-124" r="1.6" fill="#fff" />
          </g>
        ))}
        <g className="baraat__fringe">{fringe}</g>
        {/* saddle */}
        <path d="M-28 -152 Q-32 -168 -21 -170 Q0 -160 20 -168 Q29 -165 25 -152Z" fill="url(#baraat-gold)" />
        {/* ── the groom ── */}
        <g className="baraat__groom">
          {/* sword sheath behind */}
          {/* near leg */}
          <path d="M-2 -160 L20 -142 L17 -108" stroke="#fff6e0" strokeWidth="11" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <path d="M11 -112 h12 q7 0 9 5 l-2 2 h-19z" fill="#c9a24c" />
          <path d="M12 -104 h14" stroke="#9c6a1a" strokeWidth="2" />
          {/* sherwani */}
          <path d="M-14 -218 Q-18 -190 -18 -156 L18 -156 Q17 -190 12 -218 Q-1 -224 -14 -218Z" fill="url(#baraat-sherwani)" />
          <path d="M-18 -160 H18" stroke="#c9952f" strokeWidth="3" />
          <path d="M3 -218 V-160" stroke="#c9952f" strokeWidth="1.2" />
          <path d="M5 -212 v44" stroke="#9c6a1a" strokeWidth="2" strokeDasharray="1.6 5" strokeLinecap="round" />
          {/* stole */}
          <path d="M9 -219 L15 -214 L-11 -158 L-18 -162Z" fill="#9e0f1d" />
          <path d="M9 -219 L-18 -162 M15 -214 L-11 -158" stroke="#f3c65a" strokeWidth="1" />
          {/* pearl mala */}
          <path d="M-6 -218 Q2 -188 10 -216" stroke="#fff" strokeWidth="2.2" strokeDasharray=".1 3.4" strokeLinecap="round" fill="none" />
          {/* head */}
          <rect x="-4" y="-230" width="8" height="12" fill={skin} />
          <path d="M-12 -242 Q-28 -226 -24 -200 L-17 -202 Q-18 -222 -6 -238Z" fill="#b5121b" />
          <circle cx="2" cy="-235" r="12" fill={skin} />
          <path d="M13 -237 l3.5 4 -3.5 1" fill={skin} />
          <circle cx="8.5" cy="-237" r="1.4" fill="#2a1208" />
          <path d="M5 -228.5 q4.5 2.6 9 0" stroke="#2a1208" strokeWidth="2" fill="none" strokeLinecap="round" />
          {/* safa */}
          <path d="M-13 -236 Q-17 -260 2 -262 Q19 -262 16 -240 Q2 -248 -13 -236Z" fill="#c1121f" />
          <path d="M-12 -244 Q2 -252 16 -246 M-10 -251 Q2 -257 14 -252 M-6 -257 Q3 -260 10 -258" stroke="#f3c65a" strokeWidth="1.3" fill="none" />
          <path d="M-8 -258 Q-6 -256 -4 -258 M4 -244 q2 2 4 0" stroke="#fff" strokeWidth=".8" fill="none" />
          {/* sarpech + kalgi */}
          <ellipse cx="11" cy="-252" rx="4" ry="5.5" fill="url(#baraat-gold)" />
          <circle cx="11" cy="-252" r="2" fill="#2fbf71" />
          <path className="baraat__kalgi" d="M11 -256 Q4 -276 14 -286 Q12 -272 14 -257Z" fill="#fff6dc" stroke="#e8b53c" strokeWidth=".8" />
          {/* sehra strings */}
          <g className="baraat__sehra">{sehra}</g>
          {/* near arm with sword + reins */}
          <path d="M8 -212 Q16 -196 24 -186" stroke="#f3dca0" strokeWidth="8.5" strokeLinecap="round" fill="none" />
          <path d="M26 -186 Q76 -168 124 -178" stroke="#e8b53c" strokeWidth="1.2" fill="none" />
          <g className="baraat__sword">
            <path d="M25 -190 Q38 -222 34 -262" stroke="#7d0a17" strokeWidth="5.5" strokeLinecap="round" fill="none" />
            <path d="M25 -190 Q38 -222 34 -262" stroke="#f3c65a" strokeWidth="5.5" strokeDasharray="2 14" fill="none" />
            <path d="M31 -256 Q36 -266 33 -270 Q30 -264 31 -256Z" fill="#e8b53c" />
            <path d="M18 -188 L32 -192" stroke="url(#baraat-gold)" strokeWidth="3" strokeLinecap="round" />
            <path d="M24 -186 Q20 -176 24 -172" stroke="#e8b53c" strokeWidth="2.6" fill="none" strokeLinecap="round" />
            <circle cx="24" cy="-171" r="3" fill="url(#baraat-gold)" />
          </g>
          <Hand x={25} y={-186} skin={skin} />
        </g>
      </g>
    </g>
  )
}

/* Full procession scene. */
export function Procession() {
  return (
    <g>
      {/* petal-strewn road line */}
      <path d="M0 362 H1000" stroke="rgba(247,179,43,.35)" strokeWidth="2" strokeDasharray="2 10" />
      <LampMan x={52} d={0.2} skin="#a8673f" kurta="#5c0b16" safa="#f28c28" />
      <LadyDancer x={140} d={0.1} />
      <ChhatriBearer x={262} d={0.3} />
      <GhodiWithGroom x={392} />
      <Dancer x={570} d={0.15} kurta="#2f7d4f" safa="#f7b32b" />
      <LampMan x={642} d={0.55} skin="#b07045" kurta="#7d0a17" safa="#ffd166" />
      <Dancer x={712} d={0.4} kurta="#e75480" safa="#c1121f" flip />
      <DholPlayer x={790} d={0.05} />
      <Trumpeter x={862} d={0.35} />
      <LampMan x={952} d={0.7} skin="#c98b5e" kurta="#5c0b16" safa="#f7b32b" />
    </g>
  )
}

/* ── sky pieces ────────────────────────────────────────────────────────── */
export function Firework({ color = '#ffd166', color2 = '#ff6b6b', rays = 14, className = '', style, once = false }) {
  return (
    <svg viewBox="-60 -60 120 220" className={`baraat__fw${once ? ' baraat__fw--once' : ''} ${className}`} style={style} aria-hidden="true">
      {!once && (
        <g className="baraat__fw-trail">
          <circle cy="10" r="3" fill="#fff8e1" />
          {[0, 1, 2, 3, 4].map((k) => (
            <circle key={k} cy={16 + k * 6} r={2.3 - k * 0.38} fill={color} opacity={0.85 - k * 0.16} />
          ))}
        </g>
      )}
      <g className="baraat__fw-burst">
        <circle r="58" fill="url(#baraat-fwglow)" />
        {Array.from({ length: rays }).map((_, i) => (
          <g key={i} transform={`rotate(${(i * 360) / rays})`}>
            <path d="M0 -12 V-46" stroke={color} strokeWidth="2.8" strokeLinecap="round" strokeDasharray="5 4" />
            <circle cx="0" cy="-51" r="3.2" fill={color2} />
          </g>
        ))}
        {Array.from({ length: rays }).map((_, i) => (
          <g key={`b${i}`} transform={`rotate(${(i * 360) / rays + 180 / rays})`}>
            <path d="M0 -8 V-28" stroke={color2} strokeWidth="1.6" strokeLinecap="round" />
            <circle cx="0" cy="-32" r="1.8" fill="#fff" />
          </g>
        ))}
        <circle r="7" fill="#fff" opacity=".9" />
      </g>
    </svg>
  )
}

/* One repeating tile of the jhalar (bulb curtain). */
const BULB = ['#ffd166', '#ff5a5f', '#fff3d1', '#f7b32b']
export function JhalarTile({ i = 0 }) {
  const wire = (t) => {
    const x = 120 * t
    const y = (1 - t) * (1 - t) * 4 + 2 * (1 - t) * t * 26 + t * t * 4
    return [x, y]
  }
  const strand = (t, n, k) => {
    const [sx, sy] = wire(t)
    const c = BULB[(i + k) % 4]
    return (
      <g key={k} className="baraat__strand" style={{ animationDelay: `${-((i * 3 + k) % 7) * 0.45}s` }}>
        <path d={`M${sx} ${sy} V${sy + n * 13}`} stroke="#2a1a10" strokeWidth=".8" />
        {Array.from({ length: n }).map((_, j) => (
          <g key={j}>
            <circle cx={sx} cy={sy + 9 + j * 13} r="5.5" fill={c} opacity=".28" />
            <circle cx={sx} cy={sy + 9 + j * 13} r="2.6" fill={c} />
          </g>
        ))}
      </g>
    )
  }
  return (
    <svg className="baraat__jtile" viewBox="0 0 120 92" aria-hidden="true">
      <path d="M0 4 Q60 48 120 4" stroke="#2a1a10" strokeWidth="1.2" fill="none" />
      <g className="baraat__strand" style={{ animationDelay: `${-(i % 5) * 0.6}s` }}>
        {[0.1, 0.3, 0.5, 0.7, 0.9].map((t, k) => {
          const [x, y] = wire(t)
          return (
            <g key={k}>
              <circle cx={x} cy={y + 3} r="5" fill={BULB[(k + i) % 4]} opacity=".3" />
              <circle cx={x} cy={y + 3} r="2.4" fill={BULB[(k + i) % 4]} />
            </g>
          )
        })}
      </g>
      {strand(0.2, 3, 0)}
      {strand(0.5, 5, 1)}
      {strand(0.8, 3, 2)}
    </svg>
  )
}

/* Ayodhya skyline silhouette — temple shikhars, palace chhatris, trees. */
export function Skyline() {
  const win = [
    [176, 150], [196, 150], [216, 150], [236, 150], [276, 150], [296, 150], [316, 150], [336, 150],
    [206, 124], [246, 124], [306, 124], [612, 168], [664, 160], [736, 160], [788, 168], [1012, 158], [1052, 158],
  ]
  return (
    <svg viewBox="0 0 1400 220" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      {/* far hills / domes */}
      <path d="M0 170 Q80 140 160 160 T340 150 T520 165 T720 140 T920 160 T1120 150 T1400 158 V220 H0Z" fill="#3a0b1e" opacity=".75" />
      <g fill="#24060f">
        {/* palace with chhatris */}
        <path d="M150 220 V138 H370 V220Z" />
        <path d="M150 138 h220 v-8 h-220z" />
        <path d="M160 130 v-14 h22 v14z M158 116 q13 -22 26 0z" />
        <path d="M338 130 v-14 h22 v14z M336 116 q13 -22 26 0z" />
        <path d="M232 130 v-22 h56 v22z M226 108 q34 -46 68 0z" />
        <path d="M258 64 v-14 M258 50 l10 4 -10 4" stroke="#24060f" strokeWidth="2" />
        {/* temple complex */}
        <path d="M560 220 V176 H840 V220Z" />
        <path d="M580 176 Q584 128 612 108 Q640 128 644 176Z" />
        <path d="M756 176 Q760 128 788 108 Q816 128 820 176Z" />
        <path d="M640 176 V150 Q700 120 760 150 V176Z" />
        <path d="M664 160 Q668 80 700 42 Q732 80 736 160Z" />
        <circle cx="700" cy="40" r="7" />
        <path d="M700 33 V8" stroke="#24060f" strokeWidth="2" />
        <circle cx="612" cy="106" r="4.5" />
        <circle cx="788" cy="106" r="4.5" />
        {/* small shrines */}
        <path d="M980 220 V168 H1080 V220Z M990 168 Q1030 126 1070 168Z" />
        <circle cx="1030" cy="132" r="4" />
        {/* trees */}
        <path d="M0 220 V150 q20 -30 46 -10 q30 -26 52 6 q26 -6 30 26 V220Z" />
        <path d="M430 220 V170 q16 -26 40 -8 q24 -16 38 12 V220Z" />
        <path d="M1150 220 V150 q24 -34 54 -10 q30 -24 58 8 q30 -4 34 24 q24 0 30 28 q30 -10 74 -2 V220Z" />
      </g>
      {/* flags */}
      <path className="baraat__flag" d="M701 8 L724 14 L701 22Z" fill="#f28c28" />
      <path className="baraat__flag baraat__flag--2" d="M259 50 L274 55 L259 60Z" fill="#f28c28" />
      {/* lit windows */}
      <g fill="#f7b32b">
        {win.map(([wx, wy], i) => (
          <rect key={i} className="baraat__win" x={wx} y={wy} width="6" height="9" rx="3" style={{ animationDelay: `${-(i % 6) * 0.7}s` }} />
        ))}
      </g>
      {/* diyas along the ghat */}
      <g fill="#ffd166">
        {Array.from({ length: 22 }).map((_, i) => (
          <circle key={i} className="baraat__win" cx={30 + i * 63} cy={214} r="2" style={{ animationDelay: `${-(i % 5) * 0.5}s` }} />
        ))}
      </g>
    </svg>
  )
}
