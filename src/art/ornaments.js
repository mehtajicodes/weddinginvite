// Ornaments: Ganesh ji emblem & medallion, gold arch, book cover/page, tassel, sparkle, divider, paper.
import { rose, roseDefs, PAL, leaf, LEAF_DEFS } from './flowers.js'

const svg = (w, h, body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body}</svg>`

// ── gold gradients ──────────────────────────────────────────────────────────
function goldDefs(id) {
  return `
  <linearGradient id="${id}-g" x1="0" y1="0" x2="0.35" y2="1">
    <stop offset="0" stop-color="#fbf0c8"/><stop offset=".28" stop-color="#e6c77e"/>
    <stop offset=".6" stop-color="#c9a14f"/><stop offset="1" stop-color="#9a7230"/>
  </linearGradient>
  <linearGradient id="${id}-h" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="#8f6a2a"/><stop offset=".3" stop-color="#f3dea0"/><stop offset=".55" stop-color="#d1aa5a"/><stop offset="1" stop-color="#8f6a2a"/>
  </linearGradient>
  <filter id="${id}-emb" x="-10%" y="-10%" width="120%" height="120%">
    <feDropShadow dx="0" dy="1.2" stdDeviation="1" flood-color="#3a2408" flood-opacity=".45"/>
  </filter>`
}

// ── Ganesh ji (drawn in a 240 x 280 box) ────────────────────────────────────
function ganesh(id, line = '#7a5520', accent = '#8a1c2c') {
  const G = `url(#${id}-g)`
  const sw = 1.5
  const st = `stroke="${line}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round"`
  const ear = `
    <path d="M92 104 C 62 90 30 98 22 128 C 16 154 26 182 48 196 C 62 204 80 198 88 184 C 94 168 96 146 96 126 Z" fill="${G}" ${st}/>
    <path d="M88 116 C 66 106 42 112 36 132 C 32 152 40 174 56 184 C 66 190 78 186 82 176 C 86 160 88 140 88 116 Z" fill="none" ${st} stroke-opacity=".8"/>
    <path d="M78 130 C 62 124 50 134 50 148 C 50 162 62 170 72 166 C 64 158 62 146 70 140 C 74 137 78 136 78 130Z" fill="${accent}" opacity=".85"/>
    <path d="M78 130 C 62 124 50 134 50 148 C 50 162 62 170 72 166" fill="none" ${st}/>
    ${[0, 1, 2, 3, 4, 5, 6].map((i) => {
      const t = i / 6
      const a = Math.PI * (0.62 + t * 0.78)
      const x = 58 + Math.cos(a) * 30
      const y = 150 + Math.sin(a) * 40
      return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="1.8" fill="${line}"/>`
    }).join('')}`
  return `<g>
    ${ear}
    <g transform="translate(240 0) scale(-1 1)">${ear}</g>
    <!-- crown -->
    <path d="M120 2 L124 16 L116 16 Z" fill="${G}" ${st}/>
    <circle cx="120" cy="21" r="5" fill="${G}" ${st}/>
    <path d="M90 96 C 88 64 102 42 120 26 C 138 42 152 64 150 96 Z" fill="${G}" ${st}/>
    <path d="M98 70 Q 120 60 142 70 M95 84 Q 120 74 145 84 M104 54 Q 120 46 136 54" fill="none" ${st} stroke-opacity=".8"/>
    <path d="M120 58 C 114 64 114 72 120 78 C 126 72 126 64 120 58Z" fill="${accent}" ${st}/>
    <circle cx="106" cy="77" r="2" fill="${line}"/><circle cx="134" cy="77" r="2" fill="${line}"/>
    <path d="M82 94 Q 120 84 158 94 L 158 106 Q 120 96 82 106 Z" fill="${G}" ${st}/>
    ${[90, 100, 110, 120, 130, 140, 150].map((x) => `<circle cx="${x}" cy="${100 - (x === 120 ? 4 : Math.abs(x - 120) < 15 ? 3.5 : 2.5)}" r="1.7" fill="${line}"/>`).join('')}
    <!-- face -->
    <path d="M86 106 C 84 126 88 146 98 160 L 142 160 C 152 146 156 126 154 106 Q 120 98 86 106Z" fill="${G}" ${st}/>
    <path d="M96 110 Q 120 104 144 110" fill="none" stroke="#fff6d8" stroke-opacity=".6" stroke-width="2"/>
    <!-- tilak -->
    <path d="M120 108 C 113 116 113 124 120 132 C 127 124 127 116 120 108Z" fill="${accent}" ${st}/>
    <path d="M110 110 Q 120 104 130 110" fill="none" stroke="${accent}" stroke-width="2.2" stroke-linecap="round"/>
    <!-- brows & eyes -->
    <path d="M96 128 Q 104 122 112 127 M128 127 Q 136 122 144 128" fill="none" ${st}/>
    <path d="M99 136 Q 106 130 113 136 Q 106 140 99 136Z M127 136 Q 134 130 141 136 Q 134 140 127 136Z" fill="#fff8e6" ${st}/>
    <circle cx="106.5" cy="135.6" r="2" fill="${line}"/><circle cx="133.5" cy="135.6" r="2" fill="${line}"/>
    <!-- cheeks -->
    <path d="M98 150 C 90 166 94 184 106 190 L 108 150 Z" fill="${G}" ${st}/>
    <path d="M142 150 C 150 166 146 184 134 190 L 132 150 Z" fill="${G}" ${st}/>
    <!-- tusk (on his left / viewer's right) -->
    <path d="M136 176 C 148 178 158 190 158 206 C 152 196 144 190 134 188 Z" fill="#fff4d6" ${st}/>
    <!-- trunk -->
    <path d="M106 140 C 101 170 102 198 110 218 C 118 238 134 252 152 253 C 168 254 178 242 174 230 C 171 219 159 217 153 223 C 148 229 151 237 158 237 C 151 242 139 238 133 228 C 125 212 129 182 134 140 Z" fill="${G}" ${st}/>
    ${[156, 168, 180, 192, 204, 216].map((y, i) => {
      const l = 103 + i * 0.8
      const r = 133 - i * 0.6
      return `<path d="M${l} ${y} Q ${(l + r) / 2} ${y + 5} ${r} ${y - 1}" fill="none" ${st} stroke-opacity=".75"/>`
    }).join('')}
    <path d="M114 146 C 112 176 114 200 122 220" fill="none" stroke="#fff6d8" stroke-opacity=".55" stroke-width="2.4" stroke-linecap="round"/>
    <!-- modak -->
    <path d="M70 250 C 70 236 80 228 86 216 C 92 228 102 236 102 250 Z" fill="${G}" ${st}/>
    <path d="M78 250 C 78 238 84 230 86 222 M94 250 C 94 238 88 230 86 222 M86 250 L 86 222" fill="none" ${st} stroke-opacity=".7"/>
    <!-- lotus base -->
    <path d="M120 278 C 104 272 98 262 100 250 C 110 256 116 264 120 278Z M120 278 C 136 272 142 262 140 250 C 130 256 124 264 120 278Z" fill="${G}" ${st}/>
    <path d="M120 278 C 96 280 80 272 74 260 C 92 260 108 268 120 278Z M120 278 C 144 280 160 272 166 260 C 148 260 132 268 120 278Z" fill="${G}" ${st}/>
  </g>`
}

function ganeshArt() {
  return svg(240, 280, `<defs>${goldDefs('gn')}</defs><g filter="url(#gn-emb)">${ganesh('gn')}</g>`)
}

// ── medallion: Ganesh ji on a wine disc inside a gold mandala ring ──────────
function medallion() {
  const c = 160
  let petals = ''
  for (let i = 0; i < 32; i++) {
    const a = (360 / 32) * i
    petals += `<path transform="rotate(${a} ${c} ${c})" d="M${c} 4 C ${c + 9} 14 ${c + 8} 22 ${c} 28 C ${c - 8} 22 ${c - 9} 14 ${c} 4Z" fill="url(#md-g)" stroke="#8a6424" stroke-width=".8"/>`
  }
  let dots = ''
  for (let i = 0; i < 48; i++) {
    const a = (Math.PI * 2 * i) / 48
    dots += `<circle cx="${(c + Math.cos(a) * 122).toFixed(1)}" cy="${(c + Math.sin(a) * 122).toFixed(1)}" r="2.2" fill="url(#md-g)"/>`
  }
  const s = 0.6
  return svg(320, 320, `<defs>${goldDefs('md')}
    <radialGradient id="md-wine" cx=".45" cy=".38" r=".7"><stop offset="0" stop-color="#93303f"/><stop offset=".6" stop-color="#6e1f2f"/><stop offset="1" stop-color="#42101b"/></radialGradient>
    <linearGradient id="gm-g" x1="0" y1="0" x2=".35" y2="1"><stop offset="0" stop-color="#fbf0c8"/><stop offset=".3" stop-color="#ecd08c"/><stop offset=".65" stop-color="#cfa758"/><stop offset="1" stop-color="#a47a34"/></linearGradient>
  </defs>
  <g filter="url(#md-emb)">
    ${petals}
    <circle cx="${c}" cy="${c}" r="134" fill="url(#md-g)" stroke="#8a6424" stroke-width="1"/>
    <circle cx="${c}" cy="${c}" r="128" fill="#5a1726"/>
    ${dots}
    <circle cx="${c}" cy="${c}" r="114" fill="url(#md-g)"/>
    <circle cx="${c}" cy="${c}" r="110" fill="url(#md-wine)"/>
    <circle cx="${c}" cy="${c}" r="102" fill="none" stroke="url(#md-g)" stroke-width="1" stroke-dasharray="2 4"/>
  </g>
  <g transform="translate(${c - 120 * s} ${c - 142 * s}) scale(${s})" filter="url(#md-emb)">${ganesh('gm', '#6f4c19', '#b02a3a')}</g>
  <ellipse cx="128" cy="110" rx="60" ry="34" fill="#fff" opacity=".06"/>`)
}

// ── arch geometry (300 x 440) ───────────────────────────────────────────────
function archD(L, T, S, B, closed = false) {
  const R = 300 - L
  return `M${L} ${B} L${L} ${S} C ${L} ${S - 62} ${L + 42} ${S - 102} ${L + 92} ${S - 122} C ${L + 112} ${S - 130} ${146} ${T + 20} 150 ${T} C 154 ${T + 20} ${R - 112} ${S - 130} ${R - 92} ${S - 122} C ${R - 42} ${S - 102} ${R} ${S - 62} ${R} ${S} L${R} ${B}${closed ? 'Z' : ''}`
}
function archFrame() {
  const floret = (x, y) => `<g transform="translate(${x} ${y})"><circle r="4.5" fill="url(#ar-g)"/>${[0, 72, 144, 216, 288].map((a) => `<ellipse transform="rotate(${a})" cx="0" cy="-7" rx="2.6" ry="4.2" fill="url(#ar-g)"/>`).join('')}<circle r="2" fill="#fbf0c8"/></g>`
  return svg(300, 440, `<defs>${goldDefs('ar')}</defs>
  <g fill="none" stroke="url(#ar-g)" stroke-linejoin="round">
    <path d="${archD(10, 22, 168, 434, true)}" stroke-width="2.4"/>
    <path d="${archD(18, 34, 172, 426, true)}" stroke-width="1"/>
  </g>
  <g filter="url(#ar-emb)">
    <path d="M150 2 C 146 8 146 14 150 20 C 154 14 154 8 150 2Z" fill="url(#ar-g)"/>
    <circle cx="150" cy="24" r="3" fill="url(#ar-g)"/>
    ${floret(10, 168)}${floret(290, 168)}
    <path d="M2 434 H 34 M266 434 H 298" stroke="url(#ar-g)" stroke-width="2"/>
  </g>`)
}
function archMask() {
  return svg(300, 440, `<path d="${archD(20, 36, 172, 424, true)}" fill="#fff"/>`)
}

// ── divider ─────────────────────────────────────────────────────────────────
function divider() {
  return svg(400, 40, `<defs>${goldDefs('dv')}
    <linearGradient id="dv-l" x1="0" x2="1"><stop offset="0" stop-color="#c9a45c" stop-opacity="0"/><stop offset="1" stop-color="#c9a45c"/></linearGradient>
    <linearGradient id="dv-r" x1="1" x2="0"><stop offset="0" stop-color="#c9a45c" stop-opacity="0"/><stop offset="1" stop-color="#c9a45c"/></linearGradient>
  </defs>
  <path d="M20 20 H 160" stroke="url(#dv-l)" stroke-width="1.4"/><path d="M240 20 H 380" stroke="url(#dv-r)" stroke-width="1.4"/>
  <path d="M150 20 C 160 10 168 10 172 20 C 168 30 160 30 150 20Z M250 20 C 240 10 232 10 228 20 C 232 30 240 30 250 20Z" fill="url(#dv-g)"/>
  <path d="M200 4 L 214 20 L 200 36 L 186 20 Z" fill="url(#dv-g)" stroke="#8a6424" stroke-width=".8"/>
  <path d="M200 11 L 207 20 L 200 29 L 193 20 Z" fill="#8a1c2c"/>
  <circle cx="178" cy="20" r="2.4" fill="url(#dv-g)"/><circle cx="222" cy="20" r="2.4" fill="url(#dv-g)"/>
  <circle cx="140" cy="20" r="1.8" fill="#c9a45c"/><circle cx="260" cy="20" r="1.8" fill="#c9a45c"/>`)
}

// ── filigree flourish for a top-left corner (origin at the corner) ──────────
function flourish(gid, s = 1) {
  return `<g transform="scale(${s})" fill="none" stroke="url(#${gid})" stroke-width="1.6" stroke-linecap="round">
    <path d="M6 6 C 40 6 62 14 70 30 C 76 44 64 54 54 48 C 46 43 50 32 58 34"/>
    <path d="M6 6 C 6 40 14 62 30 70 C 44 76 54 64 48 54 C 43 46 32 50 34 58"/>
    <path d="M6 6 C 30 18 44 30 50 50"/>
    <path d="M70 30 C 92 24 110 22 130 24 M30 70 C 24 92 22 110 24 130"/>
    <circle cx="14" cy="14" r="3" fill="url(#${gid})"/>
  </g>`
}

function cornerRose() {
  return svg(220, 220, `<defs>${goldDefs('co')}${roseDefs(PAL.red, 'cor')}${roseDefs(PAL.blush, 'cob')}${LEAF_DEFS}</defs>
    <g transform="translate(2 2)">${flourish('co-g', 1.55)}</g>
    ${leaf(60, 60, 70, 135)}${leaf(60, 60, 66, 60)}${leaf(60, 60, 54, 100, 0.9)}${leaf(40, 50, 56, -30)}
    ${rose('cob', PAL.blush, 98, 42, 26, 30, 4)}
    ${rose('cor', PAL.red, 52, 56, 44, 10, 2)}`)
}

// ── tassel ──────────────────────────────────────────────────────────────────
function tassel() {
  let threads = ''
  for (let i = 0; i <= 16; i++) {
    const t = i / 16
    const x0 = 24 + t * 22
    const x1 = 10 + t * 50
    threads += `<path d="M${x0.toFixed(1)} 84 C ${x0.toFixed(1)} 120 ${x1.toFixed(1)} 140 ${x1.toFixed(1)} 174" stroke="${i % 3 === 0 ? '#f6e4b0' : i % 3 === 1 ? '#c9a14f' : '#9a7230'}" stroke-width="2.2" fill="none" stroke-linecap="round"/>`
  }
  return svg(70, 180, `<defs>${goldDefs('ts')}
    <linearGradient id="ts-sk" x1="0" x2="1"><stop offset="0" stop-color="#7d5a20"/><stop offset=".35" stop-color="#e9cf8c"/><stop offset=".6" stop-color="#c9a14f"/><stop offset="1" stop-color="#7d5a20"/></linearGradient>
  </defs>
  <circle cx="35" cy="10" r="7" fill="none" stroke="url(#ts-h)" stroke-width="3"/>
  <path d="M35 17 V 40" stroke="url(#ts-h)" stroke-width="3.2"/>
  <path d="M14 84 C 10 130 6 150 10 176 L 60 176 C 64 150 60 130 56 84 Z" fill="url(#ts-sk)"/>
  ${threads}
  <ellipse cx="35" cy="42" rx="9" ry="5" fill="url(#ts-h)"/>
  <path d="M24 46 C 16 58 16 72 24 84 L 46 84 C 54 72 54 58 46 46 Z" fill="url(#ts-h)"/>
  <path d="M20 56 H 50 M18 66 H 52 M20 76 H 50" stroke="#8a6424" stroke-width="1.4"/>
  <path d="M20 60 H 50 M18 70 H 52" stroke="#fbf0c8" stroke-opacity=".7" stroke-width="1"/>
  <rect x="20" y="82" width="30" height="5" rx="2" fill="#8a1c2c"/>`)
}

function sparkle() {
  return svg(64, 64, `<defs>
    <radialGradient id="sp-glow"><stop offset="0" stop-color="#fff6d8" stop-opacity=".9"/><stop offset=".4" stop-color="#f0d590" stop-opacity=".35"/><stop offset="1" stop-color="#f0d590" stop-opacity="0"/></radialGradient>
    <linearGradient id="sp-g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fffbe9"/><stop offset=".5" stop-color="#f1d58e"/><stop offset="1" stop-color="#c9a14f"/></linearGradient>
  </defs>
  <circle cx="32" cy="32" r="30" fill="url(#sp-glow)"/>
  <path d="M32 4 C 34 24 40 30 60 32 C 40 34 34 40 32 60 C 30 40 24 34 4 32 C 24 30 30 24 32 4Z" fill="url(#sp-g)"/>
  <circle cx="32" cy="32" r="3" fill="#fff"/>`)
}

function paperTile() {
  return svg(256, 256, `<defs>
    <filter id="pp-n" x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="3" seed="7" stitchTiles="stitch"/>
      <feColorMatrix values="0 0 0 0 .42  0 0 0 0 .30  0 0 0 0 .22  0 0 0 -1.4 .78"/>
    </filter>
    <filter id="pp-f" x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency=".035 .02" numOctaves="2" seed="3" stitchTiles="stitch"/>
      <feColorMatrix values="0 0 0 0 .55  0 0 0 0 .40  0 0 0 0 .30  0 0 0 -.9 .55"/>
    </filter>
  </defs>
  <rect width="256" height="256" filter="url(#pp-f)" opacity=".22"/>
  <rect width="256" height="256" filter="url(#pp-n)" opacity=".2"/>`)
}

// ── book cover (wine velvet) and first page ─────────────────────────────────
function bookCover() {
  const W = 300, H = 420
  const corner = (tx, ty, sx, sy) => `<g transform="translate(${tx} ${ty}) scale(${sx} ${sy})">${flourish('bc-g', 0.58)}</g>`
  const s = 0.5
  return svg(W, H, `<defs>${goldDefs('bc')}${goldDefs('bg')}
    <linearGradient id="bc-v" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7a2436"/><stop offset=".45" stop-color="#5e1828"/><stop offset="1" stop-color="#3e0c18"/></linearGradient>
    <radialGradient id="bc-sheen" cx=".3" cy=".22" r=".75"><stop offset="0" stop-color="#ff9fb0" stop-opacity=".22"/><stop offset=".55" stop-color="#ff9fb0" stop-opacity="0"/></radialGradient>
    <linearGradient id="bc-spine" x1="0" x2="1"><stop offset="0" stop-color="#1e0408" stop-opacity=".75"/><stop offset=".6" stop-color="#1e0408" stop-opacity=".15"/><stop offset="1" stop-color="#ffb3c0" stop-opacity=".08"/></linearGradient>
    <filter id="bc-n" x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency="1.1" numOctaves="2" seed="4"/>
      <feColorMatrix values="0 0 0 0 .1  0 0 0 0 0  0 0 0 0 .02  0 0 0 -1.2 .7"/>
    </filter>
    <radialGradient id="bc-halo" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#e9c77a" stop-opacity=".22"/><stop offset="1" stop-color="#e9c77a" stop-opacity="0"/></radialGradient>
  </defs>
  <rect width="${W}" height="${H}" rx="6" fill="url(#bc-v)"/>
  <rect width="${W}" height="${H}" rx="6" filter="url(#bc-n)" opacity=".55"/>
  <rect width="${W}" height="${H}" rx="6" fill="url(#bc-sheen)"/>
  <rect width="22" height="${H}" fill="url(#bc-spine)"/>
  <g fill="none" stroke="url(#bc-g)">
    <rect x="16" y="16" width="${W - 32}" height="${H - 32}" rx="4" stroke-width="2.6"/>
    <rect x="24" y="24" width="${W - 48}" height="${H - 48}" rx="3" stroke-width="1"/>
  </g>
  <g filter="url(#bc-emb)">
    ${corner(26, 26, 1, 1)}${corner(W - 26, 26, -1, 1)}${corner(26, H - 26, 1, -1)}${corner(W - 26, H - 26, -1, -1)}
  </g>
  <circle cx="150" cy="150" r="88" fill="url(#bc-halo)"/>
  <circle cx="150" cy="150" r="76" fill="none" stroke="url(#bc-g)" stroke-width="1.4"/>
  <circle cx="150" cy="150" r="70" fill="none" stroke="url(#bc-g)" stroke-width=".8" stroke-dasharray="1.5 4"/>
  <g transform="translate(${150 - 120 * s * 1.05} ${150 - 142 * s * 1.05}) scale(${s * 1.05})" filter="url(#bc-emb)">${ganesh('bg', '#6f4c19', '#4a0f1b')}</g>
  `)
}

function bookPage() {
  const W = 300, H = 420
  const orn = (x, y, r) => `<g transform="translate(${x} ${y}) rotate(${r})"><path d="M0 0 C 10 0 16 6 16 14 M0 0 C 0 10 6 16 14 16" fill="none" stroke="#c9a45c" stroke-width="1.2"/><circle cx="4" cy="4" r="2" fill="#c9a45c"/></g>`
  return svg(W, H, `<defs>
    <linearGradient id="bp-p" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fffaf1"/><stop offset=".6" stop-color="#fbf3e6"/><stop offset="1" stop-color="#f3e6d2"/></linearGradient>
    <linearGradient id="bp-gut" x1="0" x2="1"><stop offset="0" stop-color="#7a5a3a" stop-opacity=".22"/><stop offset="1" stop-color="#7a5a3a" stop-opacity="0"/></linearGradient>
    <filter id="bp-n" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="9"/><feColorMatrix values="0 0 0 0 .4  0 0 0 0 .3  0 0 0 0 .2  0 0 0 -1.3 .75"/></filter>
  </defs>
  <rect width="${W}" height="${H}" fill="url(#bp-p)"/>
  <rect width="${W}" height="${H}" filter="url(#bp-n)" opacity=".18"/>
  <rect width="26" height="${H}" fill="url(#bp-gut)"/>
  <rect x="18" y="18" width="${W - 36}" height="${H - 36}" fill="none" stroke="#c9a45c" stroke-width="1.4"/>
  <rect x="23" y="23" width="${W - 46}" height="${H - 46}" fill="none" stroke="#c9a45c" stroke-width=".6"/>
  ${orn(27, 27, 0)}${orn(W - 27, 27, 90)}${orn(W - 27, H - 27, 180)}${orn(27, H - 27, 270)}`)
}

export default {
  ganesh: { svg: ganeshArt(), w: 240, h: 280 },
  ganesh_medallion: { svg: medallion(), w: 320, h: 320 },
  arch_frame: { svg: archFrame(), w: 300, h: 440 },
  arch_mask: { svg: archMask(), w: 300, h: 440 },
  divider: { svg: divider(), w: 400, h: 40 },
  corner_rose: { svg: cornerRose(), w: 220, h: 220 },
  tassel: { svg: tassel(), w: 70, h: 180 },
  sparkle: { svg: sparkle(), w: 64, h: 64 },
  paper_tile: { svg: paperTile(), w: 256, h: 256 },
  book_cover: { svg: bookCover(), w: 300, h: 420 },
  book_page: { svg: bookPage(), w: 300, h: 420 },
}
