// Illustrated city map (600x400). The route and pin are drawn & animated by the Location component.

export const MAP_START = { x: 70, y: 335 }
export const MAP_PIN = { x: 452, y: 178 }
export const MAP_ROUTE =
  'M70 335 L150 335 C200 335 220 315 240 290 L300 210 C315 190 335 178 360 178 L452 178'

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

function mapCard() {
  const r = rng(42)
  // old-city blocks (pink city)
  let blocks = ''
  for (let gx = 0; gx < 6; gx++) {
    for (let gy = 0; gy < 4; gy++) {
      const x = 14 + gx * 34, y = 200 + gy * 30
      if (y > 312 && y < 350) continue
      blocks += `<rect x="${x}" y="${y}" width="${24 + r() * 4}" height="${20 + r() * 3}" rx="3" fill="${r() > 0.3 ? '#e7b4a6' : '#dca08f'}" opacity=".85"/>`
    }
  }
  let trees = ''
  const tree = (x, y, s = 1) => `<circle cx="${x}" cy="${y}" r="${6 * s}" fill="#8db27a"/><circle cx="${x - 2 * s}" cy="${y - 2 * s}" r="${3 * s}" fill="#a9c893"/>`
  for (let i = 0; i < 26; i++) trees += tree(250 + r() * 90, 300 + r() * 85, 0.8 + r() * 0.5)
  for (let i = 0; i < 14; i++) trees += tree(20 + r() * 130, 30 + r() * 80, 0.8 + r() * 0.4)
  let hills = ''
  for (let i = 0; i < 5; i++) {
    const x = 420 + i * 40, y = 40 + (i % 2) * 18
    hills += `<path d="M${x - 46} ${y + 50} C ${x - 20} ${y - 10} ${x + 20} ${y - 10} ${x + 46} ${y + 50}Z" fill="#d9c49a"/><path d="M${x} ${y + 6} C ${x + 14} ${y + 16} ${x + 30} ${y + 30} ${x + 46} ${y + 50} L ${x + 10} ${y + 50}Z" fill="#c4ab7c" opacity=".7"/>`
  }
  const road = (d, w = 13) => `<path d="${d}" stroke="#c9a45c" stroke-width="${w + 3}" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" stroke="#fdf6e6" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`
  const street = (d) => `<path d="${d}" stroke="#f6ead2" stroke-width="5" fill="none" stroke-linecap="round"/>`
  return `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400" viewBox="0 0 600 400">
  <defs>
    <linearGradient id="mc-land" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f6ead0"/><stop offset=".6" stop-color="#efdcb8"/><stop offset="1" stop-color="#e5cca2"/></linearGradient>
    <radialGradient id="mc-lake" cx=".45" cy=".4" r=".7"><stop offset="0" stop-color="#bfe0d8"/><stop offset=".7" stop-color="#8cc3b8"/><stop offset="1" stop-color="#6aa89c"/></radialGradient>
    <radialGradient id="mc-vig" cx=".5" cy=".5" r=".75"><stop offset=".6" stop-color="#7a5a2a" stop-opacity="0"/><stop offset="1" stop-color="#7a5a2a" stop-opacity=".35"/></radialGradient>
    <filter id="mc-n" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="2" seed="5"/><feColorMatrix values="0 0 0 0 .45  0 0 0 0 .35  0 0 0 0 .2  0 0 0 -1.3 .75"/></filter>
  </defs>
  <rect width="600" height="400" fill="url(#mc-land)"/>
  ${hills}
  <path d="M478 46 l 10 -10 l 10 10 l 10 -10 l 10 10 l 10 -10 l 10 10 l 10 -10 l 10 10" stroke="#a27c4a" stroke-width="3" fill="none"/>
  <rect x="500" y="30" width="16" height="16" fill="#b98b56"/><path d="M500 30 l 8 -10 l 8 10Z" fill="#9a6b3c"/>
  <path d="M10 20 C 60 10 150 14 170 40 C 180 80 160 110 120 118 C 70 124 20 110 10 80Z" fill="#cfe0b6" opacity=".9"/>
  <path d="M240 300 C 260 290 330 290 350 300 C 360 330 350 380 330 395 C 290 400 250 396 240 380Z" fill="#cfe0b6" opacity=".9"/>
  <path d="M380 210 C 400 196 520 196 560 214 C 590 236 584 300 548 320 C 500 344 420 336 392 310 C 368 288 366 230 380 210Z" fill="url(#mc-lake)"/>
  <path d="M400 236 q 20 -6 40 0 M470 300 q 20 -6 40 0 M430 270 q 16 -5 32 0" stroke="#ffffff" stroke-opacity=".55" stroke-width="2" fill="none"/>
  <ellipse cx="478" cy="262" rx="30" ry="12" fill="#e9d6ae"/>
  <rect x="462" y="246" width="32" height="16" fill="#e0a17a"/><path d="M462 246 C 462 236 478 230 478 224 C 478 230 494 236 494 246Z" fill="#c97f5e"/>
  <rect x="460" y="258" width="36" height="4" fill="#b56a4a"/>
  ${blocks}
  ${street('M14 230 H 210 M14 260 H 210 M14 290 H 210 M48 200 V 380 M82 200 V 380 M116 200 V 380 M184 200 V 330')}
  ${street('M380 178 V 120 C 380 100 400 90 420 90 M470 178 V 120 M520 178 V 140 C 520 120 540 110 560 110')}
  ${road('M0 120 C 120 130 200 150 300 210')}
  ${road('M240 290 C 280 330 310 370 320 400', 10)}
  ${road('M150 335 L150 400', 10)}
  ${road('M360 178 C 360 120 350 60 340 0', 10)}
  ${road('M20 335 L150 335 C200 335 220 315 240 290 L300 210 C315 190 335 178 360 178 L600 178')}
  ${trees}
  <g transform="translate(110 70)"><rect x="-14" y="-6" width="28" height="16" fill="#e0a17a"/><path d="M-14 -6 C -14 -18 0 -24 0 -30 C 0 -24 14 -18 14 -6Z" fill="#c97f5e"/><rect x="-18" y="10" width="36" height="4" fill="#b56a4a"/></g>
  <g transform="translate(548 368)"><circle r="18" fill="#fbf3e2" stroke="#a27c4a" stroke-width="1.5"/><path d="M0 -14 L 4 0 L 0 14 L -4 0Z" fill="#6e1f2f"/><path d="M0 -14 L 4 0 L -4 0Z" fill="#b3202f"/><path d="M-14 0 H 14" stroke="#a27c4a"/></g>
  <rect width="600" height="400" filter="url(#mc-n)" opacity=".18"/>
  <rect width="600" height="400" fill="url(#mc-vig)"/>
</svg>`
}

export default {
  map_card: { svg: mapCard(), w: 600, h: 400 },
}
