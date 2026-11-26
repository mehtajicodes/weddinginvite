// Placeholder "photos": painterly illustrated couple scenes (600x800, opaque).
// Replace with real photos via WEDDING.photos[i].src in src/data/wedding.js.
import { marigold, marigoldDefs, rose, roseDefs, PAL, leaf, LEAF_DEFS } from './flowers.js'

const svg = (body, defs = '') =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="800" viewBox="0 0 600 800"><defs>${COMMON}${defs}</defs>${body}<rect width="600" height="800" filter="url(#grain)" opacity=".16"/><rect width="600" height="800" fill="url(#vig)"/></svg>`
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
const COMMON = `
  <filter id="grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="2"/><feColorMatrix values="0 0 0 0 .5  0 0 0 0 .4  0 0 0 0 .35  0 0 0 -1.2 .7"/></filter>
  <radialGradient id="vig" cx=".5" cy=".48" r=".78"><stop offset=".6" stop-color="#1a0508" stop-opacity="0"/><stop offset="1" stop-color="#1a0508" stop-opacity=".45"/></radialGradient>
  <filter id="soft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="6"/></filter>`
const glowG = (id, c, op = 0.9) =>
  `<radialGradient id="${id}"><stop offset="0" stop-color="${c}" stop-opacity="${op}"/><stop offset=".35" stop-color="${c}" stop-opacity="${op * 0.4}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`

// ── silhouettes (origin = feet centre, height ≈ 300 * s) ────────────────────
function man(x, y, s, c, opts = {}) {
  return `<g transform="translate(${x} ${y}) scale(${opts.flip ? -s : s} ${s})" fill="${c}">
    <circle cx="0" cy="-262" r="22"/>
    <path d="M-12 -244 h24 v14 h-24Z"/>
    <path d="M-38 -224 C -30 -236 30 -236 38 -224 L 44 -120 C 46 -80 40 -40 36 -10 L -36 -10 C -40 -40 -46 -80 -44 -120 Z"/>
    <path d="M-30 -12 L -26 0 L -6 0 L -4 -12 Z M4 -12 L 6 0 L 26 0 L 30 -12 Z"/>
    ${opts.armOut ? `<path d="M36 -214 C 52 -190 64 -160 74 -132 L 62 -126 C 50 -150 40 -176 30 -196Z"/>` : `<path d="M36 -214 C 48 -180 52 -150 50 -116 L 40 -116 C 40 -150 36 -176 30 -196Z"/>`}
    <path d="M-36 -214 C -48 -180 -52 -150 -50 -116 L -40 -116 C -40 -150 -36 -176 -30 -196Z"/>
    ${opts.safa ? `<path d="M-24 -270 C -24 -296 24 -296 24 -270 C 18 -276 -18 -276 -24 -270Z" fill="${opts.safa}"/><path d="M20 -282 C 34 -270 34 -250 26 -236" stroke="${opts.safa}" stroke-width="6" fill="none"/>` : ''}
  </g>`
}
function woman(x, y, s, c, opts = {}) {
  return `<g transform="translate(${x} ${y}) scale(${opts.flip ? -s : s} ${s})" fill="${c}">
    <circle cx="0" cy="-244" r="20"/>
    <circle cx="-14" cy="-238" r="12"/>
    <path d="M-10 -228 h20 v12 h-20Z"/>
    <path d="M-30 -210 C -24 -222 24 -222 30 -210 L 26 -140 C 50 -90 66 -40 74 0 L -74 0 C -66 -40 -50 -90 -26 -140 Z"/>
    ${opts.armOut ? `<path d="M-30 -204 C -46 -180 -60 -150 -72 -128 L -62 -120 C -50 -142 -38 -168 -24 -188Z"/>` : `<path d="M-30 -204 C -40 -176 -44 -150 -42 -126 L -32 -126 C -32 -150 -28 -174 -22 -190Z"/>`}
    <path d="M30 -204 C 40 -176 44 -150 42 -126 L 32 -126 C 32 -150 28 -174 22 -190Z"/>
    ${opts.dupatta ? `<path d="M-26 -226 C -60 -200 -80 -120 -90 -20 L -74 0 C -66 -80 -44 -170 -14 -222Z" fill="${opts.dupatta}" opacity=".85"/>` : ''}
  </g>`
}

// 1 ── rainy evening in Jaipur (also the hero background) ────────────────────
function photo1() {
  const r = rng(1)
  let rain = ''
  for (let i = 0; i < 160; i++) {
    const x = r() * 640 - 20, y = r() * 800, l = 16 + r() * 26
    rain += `<line x1="${x}" y1="${y}" x2="${x - 5}" y2="${y + l}" stroke="#ffe6ea" stroke-opacity="${0.15 + r() * 0.35}" stroke-width="1.2"/>`
  }
  let arches = ''
  for (let row = 0; row < 3; row++) {
    for (let i = 0; i < 6; i++) {
      const x = 20 + i * 100, y = 120 + row * 120
      arches += `<path d="M${x} ${y + 90} V ${y + 40} C ${x} ${y + 10} ${x + 30} ${y} ${x + 40} ${y - 6} C ${x + 50} ${y} ${x + 80} ${y + 10} ${x + 80} ${y + 40} V ${y + 90}Z" fill="${(i + row) % 3 === 0 ? '#ffcf8a' : '#7a2b33'}" opacity="${(i + row) % 3 === 0 ? 0.7 : 0.75}"/>`
    }
  }
  const lamp = (x, y) => `<circle cx="${x}" cy="${y}" r="90" fill="url(#p1-lamp)"/><path d="M${x - 8} ${y - 10} h16 l4 14 h-24Z" fill="#3b1a14"/><circle cx="${x}" cy="${y + 8}" r="6" fill="#fff1c4"/><line x1="${x}" y1="${y + 14}" x2="${x}" y2="620" stroke="#2a1210" stroke-width="5"/>`
  return svg(`
    <rect width="600" height="800" fill="url(#p1-sky)"/>
    <rect x="0" y="80" width="600" height="440" fill="#c65f62" opacity=".55"/>
    ${arches}
    <rect x="0" y="80" width="600" height="440" fill="url(#p1-haze)"/>
    ${lamp(90, 330)}${lamp(510, 300)}
    <rect y="600" width="600" height="200" fill="url(#p1-street)"/>
    <ellipse cx="300" cy="640" rx="260" ry="40" fill="#ffcf8a" opacity=".22" filter="url(#soft)"/>
    <ellipse cx="90" cy="700" rx="40" ry="90" fill="#ffcf8a" opacity=".25" filter="url(#soft)"/>
    <ellipse cx="510" cy="700" rx="40" ry="90" fill="#ffcf8a" opacity=".25" filter="url(#soft)"/>
    <g opacity=".95">${man(330, 640, 1.18, '#2a0f14', { armOut: true })}${woman(268, 640, 1.08, '#3a1219', { flip: true })}</g>
    <path d="M300 300 C 220 302 170 346 166 392 C 190 376 214 376 236 392 C 256 376 284 376 302 392 C 322 376 350 376 370 392 C 392 376 414 376 436 392 C 430 344 382 302 300 300Z" fill="#6e1f2f"/>
    <path d="M300 300 C 260 320 240 360 236 392 M300 300 C 304 330 304 360 302 392 M300 300 C 340 320 362 360 370 392" stroke="#8c3446" stroke-width="2" fill="none"/>
    <line x1="300" y1="300" x2="300" y2="286" stroke="#2a0f14" stroke-width="4"/>
    <line x1="302" y1="392" x2="312" y2="520" stroke="#2a0f14" stroke-width="4"/>
    <g opacity=".4" transform="translate(0 1300) scale(1 -1)">${man(330, 640, 1.18, '#2a0f14', { armOut: true })}${woman(268, 640, 1.08, '#3a1219', { flip: true })}</g>
    <rect y="640" width="600" height="160" fill="url(#p1-wet)"/>
    ${rain}`,
  `<linearGradient id="p1-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a1a2a"/><stop offset=".35" stop-color="#9c4555"/><stop offset=".7" stop-color="#d9897a"/><stop offset="1" stop-color="#5a2430"/></linearGradient>
   <linearGradient id="p1-haze" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e9a99c" stop-opacity=".1"/><stop offset="1" stop-color="#f6c6a8" stop-opacity=".55"/></linearGradient>
   <linearGradient id="p1-street" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7a3a3e"/><stop offset="1" stop-color="#2c0f15"/></linearGradient>
   <linearGradient id="p1-wet" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2c0f15" stop-opacity=".1"/><stop offset="1" stop-color="#2c0f15" stop-opacity=".75"/></linearGradient>
   ${glowG('p1-lamp', '#ffd59a', 0.95)}`)
}

// 2 ── Udaipur lake at golden hour ───────────────────────────────────────────
function photo2() {
  const palace = `<g fill="#6a3a3a">
    <rect x="160" y="330" width="280" height="80"/>
    ${[180, 230, 280, 330, 380].map((x) => `<rect x="${x}" y="300" width="40" height="40"/><path d="M${x} 300 C ${x} 280 ${x + 20} 270 ${x + 20} 262 C ${x + 20} 270 ${x + 40} 280 ${x + 40} 300Z"/>`).join('')}
    <path d="M270 300 C 270 250 300 230 300 214 C 300 230 330 250 330 300Z"/>
    ${[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => `<rect x="${172 + i * 30}" y="350" width="12" height="20" rx="6" fill="#ffd38a" opacity=".85"/>`).join('')}
  </g>`
  return svg(`
    <rect width="600" height="800" fill="url(#p2-sky)"/>
    <circle cx="420" cy="250" r="70" fill="#fff0c2"/><circle cx="420" cy="250" r="190" fill="url(#p2-sun)"/>
    <path d="M0 360 C 80 330 140 350 200 340 C 300 320 420 350 600 330 V 410 H 0Z" fill="#9a5a5a" opacity=".55"/>
    ${palace}
    <rect y="410" width="600" height="390" fill="url(#p2-lake)"/>
    <g opacity=".35" transform="translate(0 820) scale(1 -1)">${palace}</g>
    ${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => `<path d="M${380 + (i % 3) * 20} ${430 + i * 22} h ${80 - i * 4}" stroke="#fff0c2" stroke-opacity="${0.6 - i * 0.05}" stroke-width="3"/>`).join('')}
    <path d="M150 640 C 190 680 380 680 430 640 L 400 640 C 350 660 230 660 180 640Z" fill="#2a1410"/>
    <path d="M150 640 C 220 650 360 650 430 640" stroke="#c9a45c" stroke-width="3" fill="none"/>
    <path d="M300 640 L 300 520 M300 520 C 330 540 360 540 380 530" stroke="#2a1410" stroke-width="3" fill="none"/>
    ${man(330, 646, 0.42, '#2a1410')}${woman(272, 646, 0.4, '#331812', { dupatta: '#8a2a3c' })}`,
  `<linearGradient id="p2-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5b3a6b"/><stop offset=".4" stop-color="#e48a6a"/><stop offset=".55" stop-color="#ffc98a"/><stop offset="1" stop-color="#ffd9a0"/></linearGradient>
   <linearGradient id="p2-lake" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d98a6a"/><stop offset=".5" stop-color="#7a4a6a"/><stop offset="1" stop-color="#2c1c34"/></linearGradient>
   ${glowG('p2-sun', '#fff0c2', 0.8)}`)
}

// 3 ── rooftop chai at sunset ────────────────────────────────────────────────
function photo3() {
  const r = rng(3)
  let kites = ''
  for (let i = 0; i < 6; i++) {
    const x = 60 + r() * 480, y = 80 + r() * 200
    kites += `<path d="M${x} ${y} l 10 14 l -10 14 l -10 -14Z" fill="${['#b3202f', '#f2a91e', '#6e1f2f'][i % 3]}" opacity=".8"/><path d="M${x} ${y + 28} q 10 20 0 40" stroke="#3a1a1a" stroke-opacity=".4" fill="none"/>`
  }
  return svg(`
    <rect width="600" height="800" fill="url(#p3-sky)"/>
    <circle cx="300" cy="430" r="120" fill="#ffe0a0"/><circle cx="300" cy="430" r="300" fill="url(#p3-sun)"/>
    <path d="M0 470 L 40 470 L 40 430 L 90 430 L 90 460 L 150 460 L 150 420 C 150 400 180 390 180 380 C 180 390 210 400 210 420 L 210 470 L 300 470 L 300 440 L 360 440 L 360 410 L 380 400 L 400 410 L 400 470 L 470 470 L 470 430 L 530 430 L 530 470 L 600 470 V 560 H 0Z" fill="#7a3a3e"/>
    ${kites}
    <rect y="560" width="600" height="240" fill="#4a1c24"/>
    <rect y="548" width="600" height="22" fill="#6a2a32"/>
    ${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((i) => `<rect x="${i * 52}" y="530" width="26" height="22" fill="#6a2a32"/>`).join('')}
    <g fill="#2a0f14">
      <circle cx="250" cy="420" r="24"/><circle cx="236" cy="428" r="13"/><path d="M216 446 C 222 432 278 432 284 446 L 292 548 L 208 548Z"/>
      <circle cx="352" cy="410" r="26"/><path d="M314 438 C 322 424 382 424 390 438 L 398 548 L 306 548Z"/>
      <path d="M284 470 C 300 460 310 460 318 470 L 314 480 C 304 474 296 474 288 480Z"/>
    </g>
    <path d="M206 520 C 230 500 270 500 290 520" stroke="#b3202f" stroke-width="6" fill="none" opacity=".8"/>
    <g transform="translate(150 548)"><path d="M-12 0 L -10 -22 L 10 -22 L 12 0Z" fill="#f6e4c8"/><path d="M-4 -30 q 4 -8 0 -16 M4 -30 q 4 -8 0 -16" stroke="#fff" stroke-opacity=".6" fill="none"/></g>
    <g transform="translate(450 548)"><path d="M-12 0 L -10 -22 L 10 -22 L 12 0Z" fill="#f6e4c8"/><path d="M-4 -30 q 4 -8 0 -16 M4 -30 q 4 -8 0 -16" stroke="#fff" stroke-opacity=".6" fill="none"/></g>`,
  `<linearGradient id="p3-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3c1f4a"/><stop offset=".35" stop-color="#b54a6a"/><stop offset=".6" stop-color="#ff9a6a"/><stop offset=".75" stop-color="#ffcf8a"/></linearGradient>
   ${glowG('p3-sun', '#ffcf8a', 0.85)}`)
}

// 4 ── proposal under the stars ──────────────────────────────────────────────
function photo4() {
  const r = rng(4)
  let stars = ''
  for (let i = 0; i < 120; i++) stars += `<circle cx="${r() * 600}" cy="${r() * 520}" r="${0.6 + r() * 1.8}" fill="#fff" opacity="${0.3 + r() * 0.7}"/>`
  let lights = ''
  for (let s = 0; s < 3; s++) {
    for (let i = 0; i <= 14; i++) {
      const t = i / 14
      const x = t * 600, y = 140 + s * 70 + Math.sin(Math.PI * t) * 50
      lights += `<circle cx="${x}" cy="${y}" r="10" fill="url(#p4-b)"/><circle cx="${x}" cy="${y}" r="2.6" fill="#fff6dc"/>`
    }
  }
  return svg(`
    <rect width="600" height="800" fill="url(#p4-sky)"/>
    ${stars}
    <circle cx="470" cy="110" r="36" fill="#fff8e6"/><circle cx="470" cy="110" r="110" fill="url(#p4-moon)"/>
    ${lights}
    <path d="M0 600 C 150 570 450 570 600 600 V 800 H 0Z" fill="#1c0f2a"/>
    <ellipse cx="300" cy="640" rx="200" ry="40" fill="#ffcf8a" opacity=".2" filter="url(#soft)"/>
    ${[120, 160, 200, 400, 440, 480].map((x, i) => `<g transform="translate(${x} ${640 + (i % 2) * 14})"><circle r="24" fill="url(#p4-b)"/><rect x="-5" y="-8" width="10" height="14" rx="2" fill="#fff1c4"/></g>`).join('')}
    ${woman(350, 650, 0.95, '#140818', { dupatta: '#6e1f2f' })}
    <g fill="#140818" transform="translate(250 650) scale(.95)">
      <circle cx="10" cy="-196" r="22"/>
      <path d="M-26 -172 C -18 -184 36 -184 44 -172 L 40 -90 L -20 -90 Z"/>
      <path d="M-20 -92 L 40 -92 L 60 -40 L 74 0 L 52 0 L 34 -46 L -10 -50 L -16 0 L -36 0 L -36 -60Z"/>
      <path d="M40 -168 C 60 -150 76 -146 92 -146 L 92 -136 C 72 -134 54 -140 34 -152Z"/>
    </g>
    <circle cx="340" cy="514" r="5" fill="#fff8e0"/><circle cx="340" cy="514" r="22" fill="url(#p4-b)"/>`,
  `<linearGradient id="p4-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0c0a26"/><stop offset=".5" stop-color="#2a1a4a"/><stop offset="1" stop-color="#5a2a5a"/></linearGradient>
   ${glowG('p4-b', '#ffd98a', 0.95)}${glowG('p4-moon', '#fff8e6', 0.5)}`)
}

// 5 ── roka day: two families ────────────────────────────────────────────────
function photo5() {
  const r = rng(5)
  let bokeh = ''
  for (let i = 0; i < 40; i++) bokeh += `<circle cx="${r() * 600}" cy="${r() * 500}" r="${8 + r() * 26}" fill="${r() > 0.5 ? '#ffd98a' : '#ff9a7a'}" opacity="${0.1 + r() * 0.25}"/>`
  let garl = ''
  for (let g = 0; g < 9; g++) for (let k = 0; k < 7; k++) garl += marigold(30 + g * 68, 14 + k * 24, 11, (g + k) % 2 ? 'yellow' : 'orange', g * 10 + k)
  const ppl = [[70, 0.78, 'm'], [140, 0.74, 'w'], [460, 0.76, 'w'], [530, 0.8, 'm'], [110, 0.6, 'w'], [500, 0.62, 'm']]
  return svg(`
    <rect width="600" height="800" fill="url(#p5-bg)"/>
    ${bokeh}
    ${garl}
    <rect y="620" width="600" height="180" fill="#5a1a1a"/>
    <ellipse cx="300" cy="620" rx="320" ry="40" fill="#ffcf8a" opacity=".3" filter="url(#soft)"/>
    ${ppl.map(([x, s, t]) => (t === 'm' ? man(x, 680, s, '#3a1414', { safa: '#d4881e' }) : woman(x, 680, s, '#401816', { dupatta: '#c0392b' }))).join('')}
    ${man(330, 690, 1.02, '#2a0c10', { safa: '#e8a23a' })}
    ${woman(266, 690, 0.98, '#320f14', { dupatta: '#b3202f', flip: true })}
    <path d="M286 470 C 300 490 316 490 330 470" stroke="#f2a91e" stroke-width="6" fill="none"/>`,
  `${marigoldDefs()}<linearGradient id="p5-bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8a2a2a"/><stop offset=".5" stop-color="#d9733a"/><stop offset="1" stop-color="#7a2a22"/></linearGradient>`)
}

// 6 ── forever begins: walking under a floral arch ───────────────────────────
function photo6() {
  const r = rng(6)
  let petals = ''
  for (let i = 0; i < 50; i++) petals += `<ellipse transform="translate(${r() * 600} ${r() * 700}) rotate(${r() * 360})" rx="5" ry="8" fill="${r() > 0.5 ? '#f3a6ae' : '#fbe3df'}" opacity="${0.5 + r() * 0.5}"/>`
  let arch = ''
  for (let i = 0; i <= 26; i++) {
    const t = i / 26, a = Math.PI * (1 - t)
    const x = 300 + Math.cos(a) * 230, y = 360 - Math.sin(a) * 250
    const kind = i % 3
    arch += kind === 0 ? rose('a6r', PAL.red, x, y, 24, i * 20, i) : kind === 1 ? rose('a6b', PAL.blush, x, y, 22, i * 30, i) : rose('a6i', PAL.ivory, x, y, 20, i * 10, i)
    if (i % 2) arch += leaf(x, y, 30, (a * 180) / Math.PI + 90)
  }
  return svg(`
    <rect width="600" height="800" fill="url(#p6-bg)"/>
    <circle cx="300" cy="330" r="260" fill="url(#p6-glow)"/>
    <path d="M70 800 V 360 M530 800 V 360" stroke="#3a5d3a" stroke-width="14"/>
    ${arch}
    ${[0, 1, 2, 3, 4, 5].map((i) => leaf(70, 400 + i * 60, 34, i % 2 ? 40 : -40) + leaf(530, 400 + i * 60, 34, i % 2 ? -40 : 40)).join('')}
    <path d="M160 800 L 260 560 L 340 560 L 440 800Z" fill="#f6dccc" opacity=".55"/>
    ${[0, 1, 2, 3, 4, 5, 6].map((i) => `<ellipse cx="${300 + (i % 2 ? 1 : -1) * (40 + i * 18)}" cy="${600 + i * 30}" rx="6" ry="9" fill="#d9566a" opacity=".7"/>`).join('')}
    <g>
      ${man(330, 700, 0.95, '#3a1a14', { safa: '#c9a45c' })}
      <g transform="translate(270 700) scale(.92)" fill="#5a1220">
        <circle cx="0" cy="-244" r="20"/><path d="M-30 -210 C -24 -222 24 -222 30 -210 L 26 -140 C 60 -90 90 -40 110 0 L -110 0 C -90 -40 -60 -90 -26 -140 Z"/>
        <path d="M-24 -232 C -70 -200 -120 -80 -150 0 L -110 0 C -80 -80 -50 -170 -8 -226Z" fill="#b3202f" opacity=".75"/>
        <path d="M-110 0 C -60 -12 60 -12 110 0" stroke="#d4af37" stroke-width="6" fill="none"/>
        <path d="M30 -204 C 40 -176 44 -150 42 -126 L 32 -126 C 32 -150 28 -174 22 -190Z"/>
      </g>
      <path d="M302 574 C 308 580 316 582 322 578" stroke="#3a1a14" stroke-width="8" fill="none" stroke-linecap="round"/>
    </g>
    ${petals}`,
  `${roseDefs(PAL.red, 'a6r')}${roseDefs(PAL.blush, 'a6b')}${roseDefs(PAL.ivory, 'a6i')}${LEAF_DEFS}
   <linearGradient id="p6-bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6d5c8"/><stop offset=".55" stop-color="#f0b9a8"/><stop offset="1" stop-color="#c77a72"/></linearGradient>
   ${glowG('p6-glow', '#fff6e6', 0.95)}`)
}

export default {
  photo_1: { svg: photo1(), w: 600, h: 800 },
  photo_2: { svg: photo2(), w: 600, h: 800 },
  photo_3: { svg: photo3(), w: 600, h: 800 },
  photo_4: { svg: photo4(), w: 600, h: 800 },
  photo_5: { svg: photo5(), w: 600, h: 800 },
  photo_6: { svg: photo6(), w: 600, h: 800 },
}
