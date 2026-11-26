// Illustrated scenes for each function (480x320, shown blurred behind cards) and small gold icons (96x96).
import { marigold, marigoldDefs, leaf, LEAF_DEFS, rose, roseDefs, PAL } from './flowers.js'

const svg = (w, h, body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body}</svg>`
function rng(seed) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
const glow = (id, color, op = 0.9) =>
  `<radialGradient id="${id}"><stop offset="0" stop-color="${color}" stop-opacity="${op}"/><stop offset=".4" stop-color="${color}" stop-opacity="${op * 0.35}"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></radialGradient>`
const GOLD = `<linearGradient id="gd" x1="0" y1="0" x2=".4" y2="1"><stop offset="0" stop-color="#fbf0c8"/><stop offset=".35" stop-color="#e3c27a"/><stop offset=".7" stop-color="#c49a4a"/><stop offset="1" stop-color="#8f6a2a"/></linearGradient>`
const vignette = (id, c = '#000', op = 0.35) =>
  `<radialGradient id="${id}" cx=".5" cy=".5" r=".75"><stop offset=".55" stop-color="${c}" stop-opacity="0"/><stop offset="1" stop-color="${c}" stop-opacity="${op}"/></radialGradient>`

function diya(x, y, s = 1) {
  return `<g transform="translate(${x} ${y}) scale(${s})">
    <ellipse cx="0" cy="-16" rx="26" ry="34" fill="url(#dglow)"/>
    <path d="M-18 0 C -16 10 16 10 18 0 C 10 -4 -10 -4 -18 0Z" fill="#b5652b"/>
    <path d="M-18 0 C -10 3 10 3 18 0" stroke="#e8a05a" stroke-width="1.5" fill="none"/>
    <path d="M0 -4 C -5 -10 -3 -18 0 -24 C 3 -18 5 -10 0 -4Z" fill="#ffd36b"/>
    <path d="M0 -6 C -2 -10 -1 -14 0 -17 C 1 -14 2 -10 0 -6Z" fill="#fff4c4"/>
  </g>`
}
function garlandSwag(x1, x2, y, sag, n, seed, r = 9) {
  let s = ''
  for (let i = 0; i <= n; i++) {
    const t = i / n
    const x = x1 + (x2 - x1) * t
    const yy = y + Math.sin(Math.PI * t) * sag
    s += marigold(x, yy, r, i % 2 ? 'yellow' : 'orange', seed + i)
  }
  return s
}
function dancer(x, y, s, flip, color, pose = 0) {
  const arms = pose === 0
    ? `<path d="M-6 -62 C -20 -78 -30 -92 -26 -104 M6 -62 C 20 -70 32 -66 40 -76" stroke="${color}" stroke-width="5" fill="none" stroke-linecap="round"/>`
    : `<path d="M-6 -62 C -22 -66 -34 -60 -42 -70 M6 -62 C 18 -80 22 -96 16 -108" stroke="${color}" stroke-width="5" fill="none" stroke-linecap="round"/>`
  return `<g transform="translate(${x} ${y}) scale(${flip ? -s : s} ${s})" fill="${color}">
    <circle cx="0" cy="-84" r="9"/><circle cx="7" cy="-90" r="5"/>
    <path d="M-8 -74 C -10 -60 -8 -48 -6 -40 L 6 -40 C 8 -48 10 -60 8 -74 Z"/>
    <path d="M-6 -42 C -30 -20 -44 -4 -48 4 C -20 10 20 10 50 2 C 42 -8 28 -24 6 -42 Z"/>
    <path d="M-60 -10 C -40 -40 -20 -60 -6 -70 L 0 -66 C -16 -52 -36 -30 -48 -6 Z" opacity=".55"/>
    ${arms}
  </g>`
}

// ── scenes ──────────────────────────────────────────────────────────────────
function matapujan() {
  let rangoli = ''
  const cols = ['#c0392b', '#f39c12', '#f1c40f', '#8e44ad', '#ffffff']
  for (let ring = 4; ring >= 0; ring--) {
    const n = 8 + ring * 4
    for (let i = 0; i < n; i++) {
      const a = (360 / n) * i
      rangoli += `<ellipse transform="translate(240 292) scale(1 .32) rotate(${a})" cx="0" cy="${-(ring * 18 + 14)}" rx="${7 + ring}" ry="${13 + ring * 2}" fill="${cols[ring]}" opacity=".85"/>`
    }
  }
  return svg(480, 320, `<defs>${GOLD}${LEAF_DEFS}
    <linearGradient id="mp-bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6ead3"/><stop offset=".6" stop-color="#e5d0ab"/><stop offset="1" stop-color="#c9ac7c"/></linearGradient>
    <linearGradient id="mp-al" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a77d4e"/><stop offset="1" stop-color="#7b5634"/></linearGradient>
    <radialGradient id="mp-pot" cx=".35" cy=".35" r=".7"><stop offset="0" stop-color="#ffd9a0"/><stop offset=".45" stop-color="#d98c3a"/><stop offset="1" stop-color="#8d4a17"/></radialGradient>
    <radialGradient id="mp-co" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#c99a62"/><stop offset="1" stop-color="#6e4422"/></radialGradient>
    ${glow('dglow', '#ffc65a', 0.9)}${glow('mp-halo', '#fff1c9', 0.8)}${vignette('mp-v', '#5b3b1d', 0.4)}
  </defs>
  <rect width="480" height="320" fill="url(#mp-bg)"/>
  <path d="M150 300 V 120 C 150 60 190 30 240 22 C 290 30 330 60 330 120 V 300Z" fill="url(#mp-al)"/>
  <path d="M164 300 V 124 C 164 72 198 46 240 38 C 282 46 316 72 316 124 V 300Z" fill="#5c3c22"/>
  <circle cx="240" cy="150" r="120" fill="url(#mp-halo)"/>
  <path d="M206 140 C 220 96 260 96 274 140" fill="none"/>
  ${[-60, -35, -12, 12, 35, 60].map((r, i) => `<g transform="translate(240 150) rotate(${r})"><path d="M0 0 C -10 -20 -8 -48 0 -64 C 8 -48 10 -20 0 0Z" fill="${i % 2 ? '#3f7d3a' : '#5b9a45'}"/></g>`).join('')}
  <ellipse cx="240" cy="132" rx="22" ry="26" fill="url(#mp-co)"/>
  <path d="M226 118 C 232 112 248 112 254 118" stroke="#3b2414" stroke-width="2" fill="none" opacity=".5"/>
  <path d="M196 166 C 196 150 284 150 284 166 C 304 196 300 240 270 254 L 210 254 C 180 240 176 196 196 166Z" fill="url(#mp-pot)"/>
  <rect x="204" y="150" width="72" height="14" rx="5" fill="url(#gd)"/>
  <path d="M190 200 Q 240 214 290 200" stroke="#fff1c4" stroke-width="5" fill="none" opacity=".75"/>
  <path d="M192 212 Q 240 226 288 212" stroke="#b3202f" stroke-width="4" fill="none"/>
  <circle cx="240" cy="230" r="6" fill="#b3202f"/>
  ${rangoli}
  ${diya(110, 262, 1.2)}${diya(370, 262, 1.2)}${diya(70, 286, 0.9)}${diya(410, 286, 0.9)}
  ${garlandSwag(0, 150, 0, 40, 9, 3)}${garlandSwag(330, 480, 0, 40, 9, 31)}
  <rect width="480" height="320" fill="url(#mp-v)"/>`)
}

function haldi() {
  const r = rng(5)
  let pile = ''
  for (let i = 0; i < 46; i++) {
    const x = r() * 480
    const y = 250 + r() * 90 - Math.abs(Math.sin((x / 480) * Math.PI * 2)) * 20
    pile += marigold(x, y, 14 + r() * 10, r() > 0.45 ? 'orange' : 'yellow', 100 + i)
  }
  let garlands = ''
  for (let g = 0; g < 7; g++) {
    const x = 30 + g * 70
    for (let k = 0; k < 6 + (g % 3); k++) garlands += marigold(x, 10 + k * 20, 9, (k + g) % 2 ? 'yellow' : 'orange', g * 20 + k)
  }
  const bowl = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})">
    <ellipse cx="0" cy="0" rx="58" ry="16" fill="#f2b51c"/>
    <ellipse cx="-12" cy="-4" rx="30" ry="7" fill="#ffd451"/>
    <path d="M-58 0 C -54 40 54 40 58 0 C 40 12 -40 12 -58 0Z" fill="url(#gd)"/>
    <path d="M-50 10 C -30 26 30 26 50 10" stroke="#fff3c8" stroke-width="3" fill="none" opacity=".7"/>
  </g>`
  return svg(480, 320, `<defs>${GOLD}${marigoldDefs()}
    <linearGradient id="hd-bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff6c4"/><stop offset=".55" stop-color="#ffd85c"/><stop offset="1" stop-color="#f3a823"/></linearGradient>
    ${glow('hd-sun', '#fffbe6', 1)}${vignette('hd-v', '#a35b00', 0.35)}
  </defs>
  <rect width="480" height="320" fill="url(#hd-bg)"/>
  <circle cx="360" cy="70" r="150" fill="url(#hd-sun)"/>
  ${garlands}
  ${bowl(170, 220, 1.2)}${bowl(320, 236, 0.95)}
  ${pile}
  <rect width="480" height="320" fill="url(#hd-v)"/>`)
}

function mehendi() {
  const hand = (x, y, rot, flip) => {
    const pat = `<g stroke="#7a3a12" stroke-width="2.2" fill="none" stroke-linecap="round">
      <circle cx="0" cy="10" r="16"/><circle cx="0" cy="10" r="9"/><circle cx="0" cy="10" r="3" fill="#7a3a12"/>
      ${[0, 45, 90, 135, 180, 225, 270, 315].map((a) => `<path transform="translate(0 10) rotate(${a})" d="M0 -18 C 6 -24 6 -30 0 -34 C -6 -30 -6 -24 0 -18Z"/>`).join('')}
      <path d="M-26 50 C -10 40 10 40 26 50 M-28 60 C -10 50 10 50 28 60"/>
      ${[-24, -8, 8, 24].map((fx, i) => `<path d="M${fx} ${-40 - (i === 1 || i === 2 ? 14 : 4)} v -22 M${fx - 5} ${-50 - (i === 1 || i === 2 ? 14 : 4)} h 10"/><circle cx="${fx}" cy="${-86 - (i === 1 || i === 2 ? 14 : 0)}" r="4" fill="#7a3a12"/>`).join('')}
      ${[-20, -10, 0, 10, 20].map((dx) => `<circle cx="${dx}" cy="70" r="2" fill="#7a3a12"/>`).join('')}
    </g>`
    return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${flip ? -1 : 1} 1)">
      <path d="M-34 -30 C -36 -44 -34 -62 -32 -78 C -31 -90 -18 -90 -17 -78 L -16 -52
        C -15 -80 -14 -96 -12 -104 C -10 -116 4 -116 4 -104 L 4 -60
        C 6 -96 8 -110 10 -116 C 12 -128 26 -126 26 -114 L 22 -58
        C 28 -86 32 -96 34 -100 C 38 -110 50 -106 48 -94 L 40 -40
        C 52 -52 62 -58 70 -54 C 76 -50 72 -42 66 -36 C 54 -24 46 -6 40 10 C 34 40 34 70 32 110 L -30 110 C -32 70 -34 30 -34 -30Z"
        fill="url(#mh-skin)"/>
      ${pat}
    </g>`
  }
  const r = rng(9)
  let leaves = ''
  for (let i = 0; i < 18; i++) leaves += leaf(r() * 480, r() < 0.5 ? r() * 70 : 250 + r() * 80, 40 + r() * 40, r() * 360)
  return svg(480, 320, `<defs>${LEAF_DEFS}
    <linearGradient id="mh-bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#d9ebc3"/><stop offset=".5" stop-color="#93c17a"/><stop offset="1" stop-color="#3f7d4a"/></linearGradient>
    <linearGradient id="mh-skin" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f6cfab"/><stop offset=".6" stop-color="#e4ad84"/><stop offset="1" stop-color="#c98a62"/></linearGradient>
    ${glow('mh-l', '#fff3b0', 0.95)}${vignette('mh-v', '#1f4426', 0.4)}
  </defs>
  <rect width="480" height="320" fill="url(#mh-bg)"/>
  ${[[70, 70], [410, 60], [240, 40]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="70" fill="url(#mh-l)"/><path d="M${x - 12} ${y - 18} h24 l6 10 v24 l-6 10 h-24 l-6 -10 v-24Z" fill="#e8b04a" opacity=".85"/><line x1="${x}" y1="0" x2="${x}" y2="${y - 18}" stroke="#7a5520"/>`).join('')}
  ${leaves}
  ${hand(185, 250, -14, false)}${hand(300, 254, 14, true)}
  <rect width="480" height="320" fill="url(#mh-v)"/>`)
}

function sangeet() {
  const r = rng(13)
  let bulbs = ''
  for (let s = 0; s < 3; s++) {
    for (let i = 0; i <= 18; i++) {
      const t = i / 18
      const x = t * 480
      const y = 30 + s * 34 + Math.sin(Math.PI * t) * 30
      bulbs += `<circle cx="${x}" cy="${y}" r="9" fill="url(#sg-b)"/><circle cx="${x}" cy="${y}" r="2.4" fill="#fff6e0"/>`
    }
  }
  let confetti = ''
  for (let i = 0; i < 40; i++) confetti += `<circle cx="${r() * 480}" cy="${r() * 320}" r="${2 + r() * 8}" fill="${r() > 0.5 ? '#ff9ad5' : '#ffd36b'}" opacity="${0.2 + r() * 0.4}"/>`
  return svg(480, 320, `<defs>
    <linearGradient id="sg-bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a0f45"/><stop offset=".55" stop-color="#6b2a7a"/><stop offset="1" stop-color="#d0558f"/></linearGradient>
    <linearGradient id="sg-spot" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff2d6" stop-opacity=".55"/><stop offset="1" stop-color="#ffb0e0" stop-opacity="0"/></linearGradient>
    ${glow('sg-b', '#ffd98a', 0.95)}${glow('sg-floor', '#ff8fc8', 0.8)}
  </defs>
  <rect width="480" height="320" fill="url(#sg-bg)"/>
  <path d="M90 0 L 30 320 L 190 320Z" fill="url(#sg-spot)"/>
  <path d="M390 0 L 290 320 L 450 320Z" fill="url(#sg-spot)"/>
  <path d="M240 0 L 170 320 L 310 320Z" fill="url(#sg-spot)" opacity=".7"/>
  ${confetti}${bulbs}
  <ellipse cx="240" cy="300" rx="260" ry="50" fill="url(#sg-floor)"/>
  ${dancer(140, 300, 1.25, false, '#2b0b33', 0)}
  ${dancer(250, 304, 1.4, true, '#240930', 1)}
  ${dancer(350, 300, 1.2, false, '#2b0b33', 1)}
  <g transform="translate(420 280)"><rect x="-34" y="-20" width="68" height="40" rx="18" fill="#7d2a52"/><ellipse cx="-34" cy="0" rx="8" ry="20" fill="#f4dcc0"/><ellipse cx="34" cy="0" rx="8" ry="20" fill="#f4dcc0"/><path d="M-28 -18 L -14 18 L 0 -18 L 14 18 L 28 -18" stroke="#ffd36b" stroke-width="2" fill="none"/></g>`)
}

function pheras() {
  const r = rng(21)
  let embers = ''
  for (let i = 0; i < 30; i++) embers += `<circle cx="${200 + r() * 80}" cy="${120 + r() * 120}" r="${1 + r() * 2.5}" fill="#ffd36b" opacity="${0.4 + r() * 0.6}"/>`
  const pillar = (x) => `<rect x="${x - 9}" y="70" width="18" height="230" fill="url(#ph-pl)"/>${[100, 150, 200, 250].map((y) => `<rect x="${x - 12}" y="${y}" width="24" height="7" rx="3" fill="url(#gd)"/>`).join('')}`
  let drape = ''
  for (let i = 0; i < 8; i++) drape += `<path d="M${60 + i * 46} 76 Q ${83 + i * 46} 110 ${106 + i * 46} 76" stroke="#f3d27e" stroke-width="3" fill="none" opacity=".8"/>`
  return svg(480, 320, `<defs>${GOLD}${marigoldDefs()}
    <linearGradient id="ph-bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a0509"/><stop offset=".6" stop-color="#6e1020"/><stop offset="1" stop-color="#a3242f"/></linearGradient>
    <linearGradient id="ph-pl" x1="0" x2="1"><stop offset="0" stop-color="#8f6a2a"/><stop offset=".45" stop-color="#f3dea0"/><stop offset="1" stop-color="#8f6a2a"/></linearGradient>
    <linearGradient id="ph-fl" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#ff5a1f"/><stop offset=".5" stop-color="#ffb42e"/><stop offset="1" stop-color="#fff4b0"/></linearGradient>
    ${glow('ph-glow', '#ffb340', 1)}
  </defs>
  <rect width="480" height="320" fill="url(#ph-bg)"/>
  <circle cx="240" cy="230" r="190" fill="url(#ph-glow)" opacity=".75"/>
  <path d="M40 76 C 120 10 360 10 440 76Z" fill="#b3202f"/>
  <path d="M40 76 C 120 10 360 10 440 76" stroke="url(#gd)" stroke-width="6" fill="none"/>
  <path d="M232 20 L 240 0 L 248 20Z" fill="url(#gd)"/>
  <rect x="40" y="70" width="400" height="10" fill="url(#gd)"/>
  ${drape}
  ${garlandSwag(50, 430, 82, 18, 22, 4, 7)}
  ${pillar(60)}${pillar(420)}${pillar(130)}${pillar(350)}
  <path d="M40 80 C 20 160 30 240 60 300 L 60 80Z M440 80 C 460 160 450 240 420 300 L 420 80Z" fill="#d23a4a" opacity=".7"/>
  <path d="M196 288 L 284 288 L 272 262 L 208 262Z" fill="url(#gd)"/>
  <path d="M186 300 L 294 300 L 284 288 L 196 288Z" fill="#8f6a2a"/>
  <path d="M240 262 C 206 240 210 200 226 176 C 228 196 236 200 238 186 C 236 160 248 136 262 124 C 256 150 274 168 270 196 C 280 188 282 178 280 168 C 296 198 286 244 240 262Z" fill="url(#ph-fl)"/>
  <path d="M240 260 C 222 246 224 222 234 206 C 238 220 246 216 246 204 C 258 220 262 246 240 260Z" fill="#fff6c8"/>
  ${embers}
  ${marigold(110, 296, 14, 'orange', 8)}${marigold(140, 304, 12, 'yellow', 9)}${marigold(340, 302, 13, 'yellow', 10)}${marigold(370, 296, 14, 'orange', 11)}`)
}

function reception() {
  const r = rng(33)
  let bokeh = ''
  for (let i = 0; i < 36; i++) bokeh += `<circle cx="${r() * 480}" cy="${r() * 320}" r="${6 + r() * 20}" fill="${r() > 0.4 ? '#f3d27e' : '#ff9fb0'}" opacity="${0.08 + r() * 0.22}"/>`
  let crystals = ''
  for (let i = 0; i < 15; i++) {
    const x = 170 + i * 10
    const y = 96 + Math.sin((i / 14) * Math.PI) * 26
    crystals += `<line x1="${x}" y1="${y}" x2="${x}" y2="${y + 18}" stroke="#f6e4b0" stroke-width="1"/><path d="M${x} ${y + 18} l3 6 l-3 6 l-3 -6Z" fill="#fff8e0"/>`
  }
  return svg(480, 320, `<defs>${GOLD}${roseDefs(PAL.blush, 'rb')}${roseDefs(PAL.ivory, 'ri')}${roseDefs(PAL.red, 'rr')}${LEAF_DEFS}
    <linearGradient id="rc-bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2c0711"/><stop offset=".6" stop-color="#5a1726"/><stop offset="1" stop-color="#7e2638"/></linearGradient>
    ${glow('rc-ch', '#ffe7a6', 1)}
  </defs>
  <rect width="480" height="320" fill="url(#rc-bg)"/>
  ${bokeh}
  <circle cx="240" cy="96" r="110" fill="url(#rc-ch)" opacity=".75"/>
  <line x1="240" y1="0" x2="240" y2="56" stroke="url(#gd)" stroke-width="3"/>
  <path d="M180 96 C 190 60 290 60 300 96 C 290 110 190 110 180 96Z" fill="url(#gd)"/>
  <path d="M206 70 C 214 52 266 52 274 70" stroke="url(#gd)" stroke-width="4" fill="none"/>
  ${crystals}
  ${[200, 220, 240, 260, 280].map((x) => `<path d="M${x} 62 C ${x - 3} 54 ${x + 3} 54 ${x} 46Z" fill="#fff3c4"/>`).join('')}
  <path d="M40 320 V 200 C 40 120 120 140 140 120 M440 320 V 200 C 440 120 360 140 340 120" stroke="#3a5d3a" stroke-width="6" fill="none"/>
  ${rose('rr', PAL.red, 52, 210, 32, 10, 1)}${rose('rb', PAL.blush, 80, 160, 26, 40, 2)}${rose('ri', PAL.ivory, 120, 130, 22, 70, 3)}
  ${rose('rr', PAL.red, 428, 210, 32, 50, 4)}${rose('rb', PAL.blush, 400, 160, 26, 10, 5)}${rose('ri', PAL.ivory, 360, 130, 22, 30, 6)}
  <ellipse cx="240" cy="300" rx="200" ry="28" fill="#f3d27e" opacity=".18"/>
  ${[150, 240, 330].map((x) => `<ellipse cx="${x}" cy="286" rx="46" ry="10" fill="#fbf3e6" opacity=".85"/><path d="M${x - 46} 286 v 24 h 92 v -24" fill="#e9dccb" opacity=".8"/><path d="M${x - 2} 280 v -22 M${x + 10} 280 v -18" stroke="#fff3c4" stroke-width="3"/><circle cx="${x - 2}" cy="256" r="3" fill="#ffd36b"/><circle cx="${x + 10}" cy="260" r="3" fill="#ffd36b"/>`).join('')}`)
}

// ── icons (96 x 96) ─────────────────────────────────────────────────────────
const icon = (body) => svg(96, 96, `<defs>${GOLD}<filter id="ish"><feDropShadow dx="0" dy="1" stdDeviation="1" flood-color="#4a1220" flood-opacity=".35"/></filter></defs><g filter="url(#ish)">${body}</g>`)
const W = '#6e1f2f'
const L = 'stroke="#7a5520" stroke-width="1.6" stroke-linejoin="round"'
const ICONS = {
  icon_matapujan: icon(`
    ${[-50, -25, 0, 25, 50].map((r) => `<path transform="translate(48 40) rotate(${r})" d="M0 0 C -6 -10 -5 -24 0 -32 C 5 -24 6 -10 0 0Z" fill="#4f8550"/>`).join('')}
    <ellipse cx="48" cy="32" rx="11" ry="12" fill="#8a5a2e" ${L}/>
    <path d="M28 48 C 28 40 68 40 68 48 C 80 62 76 82 60 88 L 36 88 C 20 82 16 62 28 48Z" fill="url(#gd)" ${L}/>
    <rect x="30" y="40" width="36" height="8" rx="3" fill="url(#gd)" ${L}/>
    <path d="M24 64 Q 48 72 72 64" stroke="${W}" stroke-width="3" fill="none"/><circle cx="48" cy="76" r="4" fill="${W}"/>`),
  icon_haldi: icon(`
    <ellipse cx="48" cy="52" rx="34" ry="9" fill="#f2b51c" ${L}/>
    <ellipse cx="42" cy="50" rx="16" ry="4" fill="#ffe27a"/>
    <path d="M14 52 C 16 78 80 78 82 52 C 70 60 26 60 14 52Z" fill="url(#gd)" ${L}/>
    <rect x="36" y="74" width="24" height="8" rx="3" fill="url(#gd)" ${L}/>
    ${[0, 45, 90, 135, 180, 225, 270, 315].map((a) => `<ellipse transform="translate(70 30) rotate(${a})" cx="0" cy="-8" rx="5" ry="8" fill="#f28c28"/>`).join('')}
    <circle cx="70" cy="30" r="6" fill="#c85a0c"/><path d="M64 40 C 58 46 54 46 50 44" stroke="#4f8550" stroke-width="3" fill="none"/>`),
  icon_mehendi: icon(`
    <path d="M30 88 L 30 56 C 30 46 26 40 22 34 C 18 28 24 22 30 28 L 36 36 L 36 18 C 36 12 44 12 44 18 L 44 34 L 46 12 C 46 6 54 6 54 12 L 54 34 L 58 16 C 58 10 66 10 66 16 L 64 38 L 68 26 C 70 20 78 22 76 28 L 70 60 C 68 72 66 80 66 88Z" fill="url(#gd)" ${L}/>
    <circle cx="50" cy="58" r="9" fill="none" stroke="${W}" stroke-width="2.2"/><circle cx="50" cy="58" r="3" fill="${W}"/>
    ${[0, 60, 120, 180, 240, 300].map((a) => `<circle transform="translate(50 58) rotate(${a})" cx="0" cy="-14" r="1.8" fill="${W}"/>`).join('')}
    <path d="M40 22 h8 M50 20 h8 M60 24 h6" stroke="${W}" stroke-width="2"/><path d="M36 76 Q 50 70 64 76" stroke="${W}" stroke-width="2" fill="none"/>`),
  icon_sangeet: icon(`
    <rect x="18" y="34" width="60" height="34" rx="16" fill="url(#gd)" ${L}/>
    <ellipse cx="18" cy="51" rx="7" ry="17" fill="#fbf0c8" ${L}/><ellipse cx="78" cy="51" rx="7" ry="17" fill="#fbf0c8" ${L}/>
    <path d="M24 36 L 34 66 L 44 36 L 54 66 L 64 36 L 72 62" stroke="${W}" stroke-width="2.4" fill="none" stroke-linejoin="round"/>
    <path d="M30 26 L 20 12 M66 26 L 78 14" stroke="#7a5520" stroke-width="3" stroke-linecap="round"/>
    <circle cx="20" cy="12" r="3" fill="${W}"/><circle cx="78" cy="14" r="3" fill="${W}"/>
    <path d="M14 82 q 6 -6 12 0 t 12 0 M58 82 q 6 -6 12 0 t 12 0" stroke="#c9a45c" stroke-width="2" fill="none"/>`),
  icon_pheras: icon(`
    <path d="M48 62 C 30 52 32 34 40 22 C 42 32 46 32 46 26 C 46 14 54 6 60 2 C 58 16 66 24 64 36 C 70 32 70 26 70 22 C 78 38 70 56 48 62Z" fill="#e8553a" ${L}/>
    <path d="M48 60 C 38 52 40 40 46 32 C 48 40 52 38 52 32 C 60 42 60 54 48 60Z" fill="#ffd36b"/>
    <path d="M16 62 H 80 L 72 76 H 24Z" fill="url(#gd)" ${L}/>
    <path d="M22 76 H 74 L 70 88 H 26Z" fill="url(#gd)" ${L}/>
    <path d="M30 69 h36 M32 82 h32" stroke="${W}" stroke-width="2"/>`),
  icon_reception: icon(`
    <g transform="rotate(-14 36 54)"><path d="M26 14 H 46 C 46 34 42 44 36 46 C 30 44 26 34 26 14Z" fill="url(#gd)" ${L}/><path d="M28 24 H 44 C 44 34 41 42 36 43 C 31 42 28 34 28 24Z" fill="${W}" opacity=".75"/><path d="M36 46 V 78 M26 80 H 46" stroke="#7a5520" stroke-width="3" stroke-linecap="round"/></g>
    <g transform="rotate(14 60 54)"><path d="M50 14 H 70 C 70 34 66 44 60 46 C 54 44 50 34 50 14Z" fill="url(#gd)" ${L}/><path d="M52 24 H 68 C 68 34 65 42 60 43 C 55 42 52 34 52 24Z" fill="${W}" opacity=".75"/><path d="M60 46 V 78 M50 80 H 70" stroke="#7a5520" stroke-width="3" stroke-linecap="round"/></g>
    <path d="M48 2 L 50 10 L 58 12 L 50 14 L 48 22 L 46 14 L 38 12 L 46 10Z" fill="#f3d27e"/>`),
}

const out = {
  scene_matapujan: { svg: matapujan(), w: 480, h: 320 },
  scene_haldi: { svg: haldi(), w: 480, h: 320 },
  scene_mehendi: { svg: mehendi(), w: 480, h: 320 },
  scene_sangeet: { svg: sangeet(), w: 480, h: 320 },
  scene_pheras: { svg: pheras(), w: 480, h: 320 },
  scene_reception: { svg: reception(), w: 480, h: 320 },
}
for (const [k, s] of Object.entries(ICONS)) out[k] = { svg: s, w: 96, h: 96 }
export default out
