/* Sangeet section artwork — original inline SVG: disco ball, dhol, dancing couple, equalizer. */

/* deterministic pseudo-random */
const rnd = (i) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453
  return x - Math.floor(x)
}

const TILE_COLS = ['#f4ecff', '#b9a7e6', '#7fe8ff', '#ff9ad8', '#d9d2f2', '#8c7cc4', '#ffffff']

/* mirror-ball rows: spaced by latitude (shorter + narrower toward the poles) so the
   ball reads as a sphere; each row scrolls horizontally (one seamless 60-unit period)
   and, being scaled by cos(latitude), the polar rows travel slower — like a real spin. */
const BALL_ROWS = (() => {
  const rows = []
  const N = 11
  const period = 6 // columns per seamless repeat
  for (let row = 0; row < N; row++) {
    const t0 = -90 + (row * 180) / N, t1 = -90 + ((row + 1) * 180) / N
    const y0 = 110 + 50 * Math.sin((t0 * Math.PI) / 180)
    const y1 = 110 + 50 * Math.sin((t1 * Math.PI) / 180)
    const sx = Math.max(0.32, Math.cos((((t0 + t1) / 2) * Math.PI) / 180))
    const tiles = []
    for (let col = 0; col < 19; col++) {
      const c = TILE_COLS[Math.floor(rnd((col % period) * 31 + row * 7) * TILE_COLS.length)]
      tiles.push({ x: col * 10 + 0.7, c })
    }
    rows.push({ y: +(y0 + 0.6).toFixed(2), h: +Math.max(0.6, y1 - y0 - 1.2).toFixed(2), sx: +sx.toFixed(3), tiles })
  }
  return rows
})()

export function DiscoBall() {
  const glints = [[38, 46, 1], [76, 64, 0.8], [52, 92, 0.7], [86, 100, 0.6], [30, 78, 0.6]]
  return (
    <svg viewBox="0 0 120 170" className="sangeet__ball-svg" aria-hidden="true">
      <defs>
        <clipPath id="sangeet-ball-clip"><circle cx="60" cy="110" r="50" /></clipPath>
        <radialGradient id="sangeet-ball-shade" cx="38%" cy="32%" r="70%">
          <stop offset="0" stopColor="#fff" stopOpacity=".55" />
          <stop offset=".45" stopColor="#fff" stopOpacity="0" />
          <stop offset=".85" stopColor="#1a0b3a" stopOpacity=".55" />
          <stop offset="1" stopColor="#0b0420" stopOpacity=".85" />
        </radialGradient>
        <radialGradient id="sangeet-ball-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#d8b4ff" stopOpacity=".55" />
          <stop offset="1" stopColor="#d8b4ff" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="60" cy="110" r="60" fill="url(#sangeet-ball-glow)" className="sangeet__ball-glow" />
      <path d="M60 0V58" stroke="#9c8ccf" strokeWidth="1.5" />
      <rect x="54" y="54" width="12" height="9" rx="2" fill="#c9bdf0" />
      <g clipPath="url(#sangeet-ball-clip)">
        <rect x="10" y="60" width="100" height="100" fill="#3a2a6e" />
        {BALL_ROWS.map((r, ri) => (
          <g key={ri} transform={`translate(60 0) scale(${r.sx} 1) translate(-60 0)`}>
            <g className="sangeet__tiles">
              {r.tiles.map((t, ti) => <rect key={ti} x={t.x} y={r.y} width="8.6" height={r.h} rx="1" fill={t.c} />)}
            </g>
          </g>
        ))}
        <circle cx="60" cy="110" r="50" fill="url(#sangeet-ball-shade)" />
      </g>
      <circle cx="60" cy="110" r="50" fill="none" stroke="#e6dcff" strokeOpacity=".35" />
      {glints.map(([x, y, s], i) => (
        <g key={i} transform={`translate(${x} ${y}) scale(${s})`}>
          <path className="sangeet__glint" style={{ animationDelay: `${i * -0.37}s` }} d="M0 -9L1.6 -1.6L9 0L1.6 1.6L0 9L-1.6 1.6L-9 0L-1.6 -1.6Z" fill="#fff" />
        </g>
      ))}
    </svg>
  )
}

export function Dhol() {
  let rope = 'M28 22'
  for (let i = 0; i < 9; i++) {
    const x0 = 28 + i * 10
    rope += `L${x0 + 5} 74L${x0 + 10} 22`
  }
  return (
    <svg viewBox="0 0 150 110" className="sangeet__dhol-svg" aria-hidden="true">
      <defs>
        <linearGradient id="sangeet-dhol-body" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ff5a7a" />
          <stop offset=".5" stopColor="#b01852" />
          <stop offset="1" stopColor="#4a0a2e" />
        </linearGradient>
        <radialGradient id="sangeet-dhol-skin" cx="40%" cy="40%" r="70%">
          <stop offset="0" stopColor="#fff6e0" />
          <stop offset="1" stopColor="#d9c09a" />
        </radialGradient>
      </defs>
      {/* strap */}
      <path d="M30 20C40 -8 110 -8 120 20" fill="none" stroke="#2a1458" strokeWidth="5" />
      <path d="M30 20C40 -8 110 -8 120 20" fill="none" stroke="#7fe8ff" strokeWidth="1.2" strokeDasharray="2 4" opacity=".9" />
      <path d="M22 16Q75 2 128 16V80Q75 94 22 80Z" fill="url(#sangeet-dhol-body)" />
      <path d={rope} fill="none" stroke="#ffd36b" strokeWidth="1.2" opacity=".85" />
      <path d="M22 26Q75 12 128 26M22 70Q75 84 128 70" fill="none" stroke="#ffd36b" strokeWidth="2" />
      <ellipse cx="22" cy="48" rx="11" ry="33" fill="url(#sangeet-dhol-skin)" stroke="#ff4fd8" strokeWidth="2.5" />
      <ellipse cx="128" cy="48" rx="11" ry="33" fill="#e8d4b0" stroke="#7fe8ff" strokeWidth="2.5" />
      <ellipse cx="22" cy="48" rx="5" ry="15" fill="#3a2418" opacity=".25" />
      {/* sticks */}
      <g className="sangeet__stick sangeet__stick--a">
        <path d="M-6 6L20 40" stroke="#f5d9a8" strokeWidth="3.4" strokeLinecap="round" />
        <circle cx="-6" cy="6" r="2.4" fill="#ffd36b" />
      </g>
      <g className="sangeet__stick sangeet__stick--b">
        <path d="M150 4L131 40" stroke="#f5d9a8" strokeWidth="2.2" strokeLinecap="round" />
      </g>
    </svg>
  )
}

/* a music note drawn around its head at (0,0); `double` = beamed pair */
function Note({ double = false }) {
  return double ? (
    <>
      <ellipse rx="4.2" ry="3.1" transform="rotate(-22)" />
      <ellipse cx="13" cy="-3" rx="4.2" ry="3.1" transform="rotate(-22 13 -3)" />
      <path d="M2.6 0.5V-16L16.6 -19.5V-2.5H15V-15.5L4.2 -12.8V0.5Z" />
    </>
  ) : (
    <>
      <ellipse rx="4.2" ry="3.1" transform="rotate(-22)" />
      <path d="M2.6 0.5V-17H4.2Q5 -12 10.5 -9.5Q8 -6.5 4.2 -9V0.5Z" />
    </>
  )
}

/* Dancing couple. Silhouettes with neon rim light. Limbs animate via CSS (transform-box: view-box). */
export function Dancers() {
  return (
    <svg viewBox="0 0 320 270" className="sangeet__dancers-svg" role="img" aria-label="A couple dancing — bhangra and garba">
      <defs>
        <linearGradient id="sangeet-sil" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2b1658" />
          <stop offset="1" stopColor="#0d0624" />
        </linearGradient>
        <linearGradient id="sangeet-skirt" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#3a1460" />
          <stop offset="1" stopColor="#140728" />
        </linearGradient>
      </defs>

      {/* floor glow pools under each dancer */}
      <ellipse className="sangeet__pool sangeet__pool--him" cx="104" cy="247" rx="40" ry="5" fill="#5ff3ff" />
      <ellipse className="sangeet__pool sangeet__pool--her" cx="212" cy="247" rx="56" ry="6" fill="#ff4fd8" />

      {/* ── HIM: bhangra — arms up, knee lifted, rumaal in hand ── */}
      <g className="sangeet__him" stroke="#5ff3ff" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" fill="url(#sangeet-sil)">
        {/* standing leg: loose salwar tapering to the ankle + jutti */}
        <path d="M84 150Q82 198 91 236H104Q107 196 107 152Z" />
        <path d="M88 236H105L110 245H80Q81 238 88 236Z" />
        {/* lifted leg: thigh forward, knee bent, foot tucked under */}
        <g className="sangeet__leg-r">
          <path d="M104 150L127 147Q145 164 147 184Q143 204 131 222L120 218Q129 200 128 189Q117 176 104 170Z" />
          <path d="M118 218Q127 213 136 221L137 228Q126 231 115 226Z" />
        </g>
        <g className="sangeet__torso-him">
          {/* arms (behind torso) — neon tube outline */}
          <g className="sangeet__arm-l">
            <path d="M92 84L72 62L62 34" fill="none" strokeWidth="9" stroke="#5ff3ff" />
            <path d="M92 84L72 62L62 34" fill="none" strokeWidth="5.5" stroke="#1b0e3d" />
            <circle cx="61" cy="30" r="5" />
          </g>
          <g className="sangeet__arm-r">
            <path d="M120 84L140 60L148 32" fill="none" strokeWidth="9" stroke="#5ff3ff" />
            <path d="M120 84L140 60L148 32" fill="none" strokeWidth="5.5" stroke="#1b0e3d" />
            <circle cx="149" cy="28" r="5" />
            <path className="sangeet__rumaal" d="M152 25Q163 14 174 22Q166 26 168 36Q160 30 153 31Z" fill="#ff4fd8" fillOpacity=".55" stroke="#ff9ae6" strokeWidth="1.1" />
          </g>
          {/* neck + long kurta, flared hem */}
          <path d="M101 66H111V79H101Z" />
          <path d="M90 78Q106 72 122 78L128 118L137 158Q106 166 75 158L84 118Z" />
          {/* sadri jacket edges, waist sash, hem trim */}
          <path d="M96 79Q92 102 95 124M116 79Q120 102 117 124" fill="none" stroke="#ff4fd8" strokeWidth="1.6" />
          <path d="M106 82V120" fill="none" strokeWidth="1" opacity=".6" />
          <path d="M84 121Q106 128 128 121" fill="none" stroke="#ffd36b" strokeWidth="2.6" />
          <path d="M123 124L131 143L125 145L119 126Z" fill="#ffd36b" stroke="none" />
          <path d="M78 154Q106 162 134 154" fill="none" stroke="#ff4fd8" strokeWidth="2.2" />
          {/* head + pagdi (with folds) + turra fan */}
          <circle cx="106" cy="58" r="11" />
          <path d="M93 57Q90 41 104 35Q121 33 122 49Q123 54 120 58Q112 51 106 52Q99 52 93 57Z" fill="#ff4fd8" stroke="#ff9ae6" strokeWidth="1.4" />
          <path d="M95 48Q107 40 120 46M94 54Q106 45 121 52" fill="none" stroke="#ffc2f0" strokeWidth=".9" opacity=".8" />
          <path d="M116 40Q119 22 133 17Q129 27 127 31Q137 25 142 29Q134 34 121 44Z" fill="#ffd36b" stroke="#ffe7a6" strokeWidth=".8" />
        </g>
      </g>

      {/* ── HER: garba — one arm raised in a mudra, one on the hip, lehenga swirling ── */}
      <g className="sangeet__her" stroke="#ff4fd8" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" fill="url(#sangeet-sil)">
        <g className="sangeet__torso-her">
          <g className="sangeet__arm-up">
            <path d="M206 88L224 64L218 36" fill="none" strokeWidth="8" stroke="#ff4fd8" />
            <path d="M206 88L224 64L218 36" fill="none" strokeWidth="4.8" stroke="#1b0e3d" />
            <path d="M216 50.5L225 49M217 55L226 53.5" fill="none" stroke="#ffd36b" strokeWidth="1.8" />
            <path d="M213 32Q218 24 224 32Q219 36 213 32Z" />
          </g>
          {/* hair bun + head + braid */}
          <circle cx="203" cy="50" r="7" />
          <circle cx="210" cy="62" r="11" />
          <path d="M197 66Q190 84 194 100" fill="none" strokeWidth="1.4" />
          <circle cx="204" cy="74" r="1.9" fill="#ffd36b" stroke="none" />
          <circle cx="211" cy="51.5" r="1.5" fill="#ffd36b" stroke="none" />
          {/* choli */}
          <path d="M198 78Q210 72 222 78L224 112H198Z" />
          <g className="sangeet__arm-bend">
            <path d="M200 86L182 100L196 112" fill="none" strokeWidth="8" stroke="#ff4fd8" />
            <path d="M200 86L182 100L196 112" fill="none" strokeWidth="4.8" stroke="#1b0e3d" />
          </g>
          {/* dupatta */}
          <path className="sangeet__dupatta" d="M222 80Q246 96 250 128Q240 116 232 112Q232 96 222 90Z" fill="#ff4fd8" fillOpacity=".35" stroke="#ff9ae6" strokeWidth="1.2" />
        </g>
        {/* lehenga — swirls; gold borders + mirror-work dots */}
        <g className="sangeet__skirt">
          <path d="M198 110H226L262 226Q212 244 160 226Z" fill="url(#sangeet-skirt)" />
          <path d="M166 214Q212 232 256 214" fill="none" stroke="#ffd36b" strokeWidth="1.6" />
          <path d="M175 190Q212 204 249 190" fill="none" stroke="#ffd36b" strokeWidth="1" opacity=".7" />
          <path d="M204 116L190 224M212 116L212 232M220 116L234 224" fill="none" strokeWidth=".9" opacity=".5" />
          <g fill="#ffe7a6" stroke="none" className="sangeet__mirrors">
            {[172, 184, 196, 208, 220, 232, 244].map((x, i) => (
              <circle key={x} cx={x} cy={229 - Math.abs(x - 210) * 0.16} r={i % 2 ? 1.2 : 1.7} />
            ))}
          </g>
        </g>
        {/* juttis peeking out */}
        <path d="M195 239Q203 234 212 240L211 246H193Z" />
        <path d="M215 239Q223 234 231 240L231 246H214Z" />
      </g>

      {/* music notes */}
      <g fill="#ffd36b" stroke="none">
        <g transform="translate(36 96)"><g className="sangeet__note n1"><Note double /></g></g>
        <g transform="translate(280 78)"><g className="sangeet__note n2"><Note /></g></g>
        <g transform="translate(286 170)"><g className="sangeet__note n3"><Note /></g></g>
        <g transform="translate(46 176)"><g className="sangeet__note n4"><Note /></g></g>
      </g>
    </svg>
  )
}

export function Equalizer({ bars = 24 }) {
  return (
    <div className="sangeet__eq" aria-hidden="true">
      {Array.from({ length: bars }, (_, i) => (
        <i key={i} style={{
          animationName: `sangeet-eq${i % 3}`,
          animationDuration: `${[0.5, 1, 0.5][i % 3] * (i % 4 === 3 ? 2 : 1)}s`,
          animationDelay: `${-(rnd(i) * 1).toFixed(2)}s`,
          '--h': `${(0.35 + rnd(i + 9) * 0.65).toFixed(2)}`,
        }} />
      ))}
    </div>
  )
}

export function Stars({ n = 46 }) {
  return (
    <div className="sangeet__stars" aria-hidden="true">
      {Array.from({ length: n }, (_, i) => (
        <i key={i} style={{
          left: `${(rnd(i) * 100).toFixed(1)}%`,
          top: `${(rnd(i + 100) * 100).toFixed(1)}%`,
          width: `${1 + Math.round(rnd(i + 200) * 2)}px`,
          height: `${1 + Math.round(rnd(i + 200) * 2)}px`,
          animationDelay: `${-(rnd(i + 300) * 4).toFixed(2)}s`,
          animationDuration: `${(2 + rnd(i + 400) * 3).toFixed(2)}s`,
        }} />
      ))}
    </div>
  )
}

/* reflected light specks thrown by the disco ball. Each speck orbits the ball on its own
   tiny layer (no giant rotating full-screen layer → cheap on phones). */
export function Specks({ n = 22 }) {
  const cols = ['#ff4fd8', '#5ff3ff', '#b98cff', '#fff', '#ffd36b']
  return (
    <div className="sangeet__specks" aria-hidden="true">
      {Array.from({ length: n }, (_, i) => (
        <i key={i} style={{
          '--a': `${Math.round(rnd(i + 50) * 360)}deg`,
          '--r': `${Math.round(150 + rnd(i + 60) * 1150)}px`,
          '--d': `${-(rnd(i + 70) * 2).toFixed(2)}s`,
          background: cols[i % cols.length],
        }} />
      ))}
    </div>
  )
}
