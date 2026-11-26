// Flowers: 3D-looking roses, buds, leaves, petals and marigold garlands.
// Pure SVG strings (no imports) — rasterized once at load by src/lib/assets.jsx.

// ── tiny deterministic PRNG so the art is identical on every load ───────────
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
const f = (n) => Math.round(n * 10) / 10
const svg = (w, h, body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body}</svg>`

// ── palettes ────────────────────────────────────────────────────────────────
export const PAL = {
  red: { deep: '#3d0a14', base: '#6a1222', mid: '#9c1f33', rim: '#d9566a', hi: '#ff9aa6', core: '#2c060d' },
  blush: { deep: '#9a4752', base: '#c9727c', mid: '#eca6aa', rim: '#fde2de', hi: '#fff6f3', core: '#87343f' },
  ivory: { deep: '#b98d63', base: '#d9b48e', mid: '#f1dfc4', rim: '#fffaf1', hi: '#ffffff', core: '#a9725a' },
}

// ── gradient defs for one palette (ids are prefixed so several palettes can share one SVG) ──
export function roseDefs(p, id) {
  return `
  <linearGradient id="${id}-pet" x1="0" y1="1" x2="0" y2="0">
    <stop offset="0" stop-color="${p.deep}"/><stop offset=".45" stop-color="${p.base}"/>
    <stop offset=".82" stop-color="${p.mid}"/><stop offset="1" stop-color="${p.rim}"/>
  </linearGradient>
  <linearGradient id="${id}-in" x1="0" y1="1" x2="0" y2="0">
    <stop offset="0" stop-color="${p.core}"/><stop offset=".6" stop-color="${p.base}"/><stop offset="1" stop-color="${p.mid}"/>
  </linearGradient>
  <radialGradient id="${id}-core" cx=".45" cy=".4" r=".6">
    <stop offset="0" stop-color="${p.mid}"/><stop offset=".55" stop-color="${p.base}"/><stop offset="1" stop-color="${p.core}"/>
  </radialGradient>
  <radialGradient id="${id}-light" cx=".32" cy=".28" r=".85">
    <stop offset="0" stop-color="#fff" stop-opacity=".28"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/>
    <stop offset="1" stop-color="#000" stop-opacity=".22"/>
  </radialGradient>
  <filter id="${id}-sh" x="-30%" y="-30%" width="160%" height="160%">
    <feDropShadow dx="0" dy="1.6" stdDeviation="1.8" flood-color="${p.core}" flood-opacity=".55"/>
  </filter>`
}

export const LEAF_DEFS = `
  <linearGradient id="lf-g" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#8fb27a"/><stop offset=".5" stop-color="#4f7d4a"/><stop offset="1" stop-color="#25482c"/>
  </linearGradient>
  <filter id="lf-sh" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="1.5" stdDeviation="1.5" flood-color="#1d3322" flood-opacity=".35"/></filter>`

/** A leaf pointing up from (0,0), length L. */
export function leaf(x, y, L, rot, opacity = 1) {
  const w = L * 0.36
  return `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(rot)})" opacity="${opacity}" filter="url(#lf-sh)">
    <path d="M0 0 C ${f(-w)} ${f(-L * 0.25)} ${f(-w * 0.9)} ${f(-L * 0.75)} 0 ${f(-L)} C ${f(w * 0.9)} ${f(-L * 0.75)} ${f(w)} ${f(-L * 0.25)} 0 0Z" fill="url(#lf-g)"/>
    <path d="M0 0 Q ${f(w * 0.08)} ${f(-L * 0.5)} 0 ${f(-L * 0.96)}" stroke="#d9e8c6" stroke-opacity=".55" stroke-width="${f(Math.max(0.8, L * 0.025))}" fill="none"/>
    ${[0.3, 0.5, 0.7].map((k) => `<path d="M0 ${f(-L * k)} q ${f(-w * 0.55)} ${f(-L * 0.06)} ${f(-w * 0.75)} ${f(-L * 0.16)} M0 ${f(-L * k)} q ${f(w * 0.55)} ${f(-L * 0.06)} ${f(w * 0.75)} ${f(-L * 0.16)}" stroke="#d9e8c6" stroke-opacity=".3" stroke-width="${f(Math.max(0.6, L * 0.015))}" fill="none"/>`).join('')}
  </g>`
}

function petalPath(W, L) {
  return `M0 0 C ${f(-W * 0.78)} ${f(-L * 0.12)} ${f(-W * 1.08)} ${f(-L * 0.72)} ${f(-W * 0.58)} ${f(-L * 0.97)} Q 0 ${f(-L * 1.1)} ${f(W * 0.58)} ${f(-L * 0.97)} C ${f(W * 1.08)} ${f(-L * 0.72)} ${f(W * 0.78)} ${f(-L * 0.12)} 0 0Z`
}
function rimPath(W, L) {
  return `M${f(-W * 0.72)} ${f(-L * 0.9)} Q 0 ${f(-L * 1.07)} ${f(W * 0.72)} ${f(-L * 0.9)}`
}

/** A full top-down rose centred at (cx,cy) with radius R, using defs prefixed `id`. */
export function rose(id, p, cx, cy, R, rot = 0, seed = 1) {
  const r = rng(seed)
  const rings = [
    { n: 5, L: 0.98, W: 0.66, off: 0 },
    { n: 5, L: 0.84, W: 0.6, off: 36 },
    { n: 5, L: 0.68, W: 0.52, off: 12 },
    { n: 4, L: 0.52, W: 0.46, off: 50 },
    { n: 4, L: 0.38, W: 0.4, off: 5 },
    { n: 3, L: 0.26, W: 0.34, off: 70 },
  ]
  let out = `<g transform="translate(${f(cx)} ${f(cy)}) rotate(${f(rot)})">`
  rings.forEach((ring, ri) => {
    const inner = ri >= 3
    out += `<g filter="url(#${id}-sh)">`
    for (let i = 0; i < ring.n; i++) {
      const a = ring.off + (360 / ring.n) * i + (r() - 0.5) * 14
      const L = R * ring.L * (0.92 + r() * 0.14)
      const W = R * ring.W * (0.9 + r() * 0.2)
      out += `<g transform="rotate(${f(a)})">
        <path d="${petalPath(W, L)}" fill="url(#${id}-${inner ? 'in' : 'pet'})"/>
        <path d="${rimPath(W, L)}" stroke="${p.hi}" stroke-opacity="${inner ? 0.22 : 0.4}" stroke-width="${f(Math.max(1, R * 0.022))}" fill="none" stroke-linecap="round"/>
        <path d="M${f(-W * 0.3)} ${f(-L * 0.35)} Q 0 ${f(-L * 0.5)} ${f(W * 0.32)} ${f(-L * 0.33)}" stroke="${p.core}" stroke-opacity=".18" stroke-width="${f(R * 0.03)}" fill="none"/>
      </g>`
    }
    out += `</g>`
  })
  // spiral heart
  const c = R * 0.17
  out += `<circle r="${f(c * 1.25)}" fill="url(#${id}-core)"/>
    <path d="M${f(-c)} ${f(c * 0.2)} C ${f(-c)} ${f(-c * 1.1)} ${f(c * 1.1)} ${f(-c * 1.1)} ${f(c * 0.9)} ${f(c * 0.25)} C ${f(c * 0.7)} ${f(c * 0.9)} ${f(-c * 0.4)} ${f(c * 0.8)} ${f(-c * 0.35)} ${f(c * 0.05)} C ${f(-c * 0.3)} ${f(-c * 0.5)} ${f(c * 0.35)} ${f(-c * 0.45)} ${f(c * 0.3)} 0" stroke="${p.rim}" stroke-opacity=".7" stroke-width="${f(Math.max(1, R * 0.025))}" fill="none" stroke-linecap="round"/>
    <circle r="${f(R * 0.95)}" fill="url(#${id}-light)" opacity=".9"/>
  </g>`
  return out
}

function roseArt(key, p, seed) {
  const W = 320
  return svg(W, W, `<defs>${roseDefs(p, key)}${LEAF_DEFS}</defs>
    ${leaf(160, 160, 150, -128)}${leaf(160, 160, 140, 118)}${leaf(160, 160, 120, 12, 0.95)}
    ${rose(key, p, 160, 160, 128, seed * 17, seed)}`)
}

// ── side-view rose on a stem ────────────────────────────────────────────────
function roseSide(p) {
  const id = 'rs'
  return svg(240, 320, `<defs>${roseDefs(p, id)}${LEAF_DEFS}
    <linearGradient id="rs-stem" x1="0" x2="1"><stop offset="0" stop-color="#2d5634"/><stop offset=".5" stop-color="#5f8f55"/><stop offset="1" stop-color="#244a2c"/></linearGradient>
    <linearGradient id="rs-front" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="${p.deep}"/><stop offset=".5" stop-color="${p.base}"/><stop offset=".85" stop-color="${p.mid}"/><stop offset="1" stop-color="${p.rim}"/></linearGradient>
    <linearGradient id="rs-back" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="${p.core}"/><stop offset="1" stop-color="${p.base}"/></linearGradient>
  </defs>
  <path d="M120 150 C 118 200 104 250 112 316" stroke="url(#rs-stem)" stroke-width="7" fill="none" stroke-linecap="round"/>
  ${leaf(114, 232, 62, -62)}${leaf(112, 268, 56, 58)}${leaf(117, 196, 44, -30, 0.95)}
  <path d="M112 158 C 96 168 86 160 80 150 C 96 152 104 150 112 158Z M128 158 C 144 168 156 160 160 150 C 144 152 136 150 128 158Z" fill="#3f7343"/>
  <g filter="url(#rs-sh)">
    <path d="M70 92 C 40 82 30 52 46 32 C 64 22 90 36 100 62 Z" fill="url(#rs-back)"/>
    <path d="M170 92 C 200 82 210 52 194 32 C 176 22 150 36 140 62 Z" fill="url(#rs-back)"/>
    <path d="M86 70 C 84 38 104 18 120 16 C 136 18 156 38 154 70 Z" fill="url(#rs-back)"/>
    <path d="M94 84 C 90 52 106 34 120 32 C 134 34 150 52 146 84 Z" fill="url(#rs-front)"/>
    <path d="M104 56 C 110 44 130 44 136 56 C 128 52 112 52 104 56Z" fill="${p.core}" opacity=".6"/>
    <path d="M108 44 C 114 36 126 36 132 44" stroke="${p.rim}" stroke-width="1.8" fill="none" stroke-opacity=".8"/>
    <path d="M58 86 C 52 60 72 50 94 60 C 104 66 108 80 106 96 C 92 100 70 100 58 86Z" fill="url(#rs-front)"/>
    <path d="M182 86 C 188 60 168 50 146 60 C 136 66 132 80 134 96 C 148 100 170 100 182 86Z" fill="url(#rs-front)"/>
    <path d="M62 88 C 62 138 92 162 120 162 C 148 162 178 138 178 88 C 166 80 150 78 140 88 C 132 76 108 76 100 88 C 90 78 74 80 62 88Z" fill="url(#rs-front)"/>
    <path d="M64 88 C 74 80 90 80 100 88 C 108 78 132 78 140 88 C 150 80 166 80 176 88" stroke="${p.hi}" stroke-opacity=".75" stroke-width="2.2" fill="none" stroke-linecap="round"/>
    <path d="M60 84 C 56 66 70 56 88 60 M180 84 C 184 66 170 56 152 60" stroke="${p.hi}" stroke-opacity=".5" stroke-width="1.8" fill="none" stroke-linecap="round"/>
    <path d="M86 126 C 100 146 140 146 154 126" stroke="${p.core}" stroke-opacity=".25" stroke-width="3" fill="none"/>
  </g>
  `)
}

function roseBud(p) {
  return svg(140, 220, `<defs>${LEAF_DEFS}
    <linearGradient id="rb-g" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="${p.deep}"/><stop offset=".55" stop-color="${p.base}"/><stop offset="1" stop-color="${p.mid}"/></linearGradient>
    <linearGradient id="rb-s" x1="0" x2="1"><stop offset="0" stop-color="#2d5634"/><stop offset=".5" stop-color="#5f8f55"/><stop offset="1" stop-color="#244a2c"/></linearGradient>
    <filter id="rb-sh"><feDropShadow dx="0" dy="1.5" stdDeviation="1.6" flood-color="${p.core}" flood-opacity=".45"/></filter>
  </defs>
  <path d="M70 92 C 72 130 62 170 70 218" stroke="url(#rb-s)" stroke-width="5" fill="none" stroke-linecap="round"/>
  ${leaf(68, 168, 46, -55)}${leaf(68, 190, 40, 50)}
  <g filter="url(#rb-sh)">
    <path d="M70 18 C 96 34 102 70 88 88 C 80 98 60 98 52 88 C 38 70 44 34 70 18Z" fill="url(#rb-g)"/>
    <path d="M70 18 C 84 36 86 64 74 86 C 62 70 60 40 70 18Z" fill="${p.mid}" opacity=".55"/>
    <path d="M58 40 C 64 30 76 28 84 40" stroke="${p.rim}" stroke-width="1.8" fill="none" stroke-opacity=".8"/>
  </g>
  <path d="M70 100 C 50 96 40 80 42 62 C 52 76 60 84 70 88 C 80 84 88 76 98 62 C 100 80 90 96 70 100Z" fill="#3f7343"/>
  <path d="M70 92 C 62 74 58 58 60 46 C 66 60 70 72 70 92Z M70 92 C 78 74 82 58 80 46 C 74 60 70 72 70 92Z" fill="#4f8550"/>`)
}

function leafSprig() {
  const pts = [
    [40, 106, -70, 46], [66, 92, 60, 44], [92, 84, -64, 46], [118, 74, 56, 42],
    [144, 66, -58, 40], [170, 56, 50, 36], [196, 46, -40, 32],
  ]
  return svg(240, 140, `<defs>${LEAF_DEFS}</defs>
    <path d="M8 124 C 70 100 150 70 228 30" stroke="#3b6a40" stroke-width="3.5" fill="none" stroke-linecap="round"/>
    ${pts.map(([x, y, rot, L]) => leaf(x, y, L, rot)).join('')}
    ${leaf(226, 32, 30, 60)}`)
}

// ── bouquet for a bottom-left corner ────────────────────────────────────────
function roseCluster() {
  return svg(360, 300, `<defs>${roseDefs(PAL.red, 'cr')}${roseDefs(PAL.blush, 'cb')}${roseDefs(PAL.ivory, 'ci')}${LEAF_DEFS}
    <linearGradient id="bud-g" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="${PAL.blush.deep}"/><stop offset="1" stop-color="${PAL.blush.mid}"/></linearGradient>
  </defs>
  ${leaf(110, 220, 120, 40)}${leaf(120, 210, 130, 70)}${leaf(80, 210, 110, -10)}${leaf(150, 250, 110, 95)}
  ${leaf(200, 230, 90, 62)}${leaf(60, 180, 90, -30)}
  <path d="M120 200 C 170 150 230 110 300 80" stroke="#3b6a40" stroke-width="3" fill="none"/>
  ${leaf(240, 108, 46, 30)}${leaf(270, 92, 40, 80)}${leaf(200, 134, 44, -20)}
  <path d="M300 80 C 312 58 330 54 340 62 C 336 78 318 86 300 80Z" fill="url(#bud-g)"/>
  <path d="M300 80 C 314 74 322 66 326 58" stroke="${PAL.blush.rim}" stroke-width="1.5" fill="none"/>
  <path d="M100 210 C 90 150 96 90 120 40" stroke="#3b6a40" stroke-width="3" fill="none"/>
  ${leaf(104, 130, 40, -40)}${leaf(110, 96, 36, 30)}
  <path d="M120 40 C 108 22 112 6 122 2 C 134 10 132 28 120 40Z" fill="url(#bud-g)"/>
  ${rose('ci', PAL.ivory, 70, 150, 58, 20, 3)}
  ${rose('cb', PAL.blush, 205, 215, 70, 50, 5)}
  ${rose('cr', PAL.red, 105, 225, 88, 10, 7)}`)
}

// ── petals for particles ────────────────────────────────────────────────────
function petal(p, seed) {
  return svg(64, 64, `<defs>
    <radialGradient id="pt-g${seed}" cx=".35" cy=".3" r=".9"><stop offset="0" stop-color="${p.rim}"/><stop offset=".45" stop-color="${p.mid}"/><stop offset="1" stop-color="${p.base}"/></radialGradient>
  </defs>
  <g transform="rotate(${seed * 23 - 30} 32 32)">
    <path d="M32 60 C 12 52 4 30 12 14 C 18 4 28 6 32 12 C 36 6 46 4 52 14 C 60 30 52 52 32 60Z" fill="url(#pt-g${seed})"/>
    <path d="M32 58 C 30 40 30 26 32 14" stroke="${p.base}" stroke-opacity=".35" stroke-width="1.4" fill="none"/>
    <path d="M16 18 C 20 10 28 10 31 15" stroke="#fff" stroke-opacity=".55" stroke-width="1.6" fill="none" stroke-linecap="round"/>
  </g>`)
}

// ── marigolds ───────────────────────────────────────────────────────────────
const MARI = {
  orange: { a: '#ffb347', b: '#f28c28', c: '#c85a0c', d: '#8f3b06' },
  yellow: { a: '#fff08a', b: '#ffc531', c: '#e19a07', d: '#a86a02' },
}
export function marigoldDefs() {
  return Object.entries(MARI).map(([k, c]) => `
    <radialGradient id="mg-${k}" cx=".5" cy=".42" r=".6"><stop offset="0" stop-color="${c.c}"/><stop offset=".25" stop-color="${c.b}"/><stop offset=".8" stop-color="${c.a}"/><stop offset="1" stop-color="${c.b}"/></radialGradient>
    <linearGradient id="mt-${k}" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="${c.c}"/><stop offset=".6" stop-color="${c.b}"/><stop offset="1" stop-color="${c.a}"/></linearGradient>`).join('') +
    `<filter id="mg-sh" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="1.5" stdDeviation="1.4" flood-color="#6b2a02" flood-opacity=".45"/></filter>`
}
/** Ruffled marigold pompom centred at (cx,cy) radius r. */
export function marigold(cx, cy, r, kind = 'orange', seed = 1) {
  const R = rng(seed)
  const c = MARI[kind]
  let s = `<g filter="url(#mg-sh)"><circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r)}" fill="url(#mg-${kind})"/>`
  const rings = [[1, 18], [0.8, 15], [0.6, 12], [0.4, 9], [0.22, 6]]
  rings.forEach(([k, n]) => {
    for (let i = 0; i < n; i++) {
      const a = (Math.PI * 2 * i) / n + R() * 0.5 + k * 3
      const d = r * k * 0.78
      const x = cx + Math.cos(a) * d
      const y = cy + Math.sin(a) * d * 0.94
      const pr = r * (0.2 + 0.1 * k) * (0.85 + R() * 0.3)
      const ang = (a * 180) / Math.PI + 90
      s += `<path transform="translate(${f(x)} ${f(y)}) rotate(${f(ang)})" d="M${f(-pr)} ${f(pr * 0.5)} C ${f(-pr)} ${f(-pr * 0.6)} ${f(-pr * 0.4)} ${f(-pr)} 0 ${f(-pr * 0.75)} C ${f(pr * 0.4)} ${f(-pr)} ${f(pr)} ${f(-pr * 0.6)} ${f(pr)} ${f(pr * 0.5)} Z" fill="url(#mt-${kind})" stroke="${c.d}" stroke-opacity=".25" stroke-width=".6"/>`
    }
  })
  s += `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r * 0.16)}" fill="${c.c}" opacity=".8"/>
    <circle cx="${f(cx - r * 0.3)}" cy="${f(cy - r * 0.35)}" r="${f(r * 0.5)}" fill="#fff" opacity=".12"/></g>`
  return s
}

function marigoldString() {
  let blooms = ''
  let leaves = ''
  const n = 10
  for (let i = 0; i < n; i++) {
    const y = 30 + i * 46
    if (i % 3 === 1) {
      leaves += `<path d="M32 ${y - 22} c -14 -2 -22 4 -26 10 c 10 2 20 0 26 -10Z M32 ${y - 22} c 14 -2 22 4 26 10 c -10 2 -20 0 -26 -10Z" fill="#4f8550"/>`
    }
    blooms += marigold(32 + (i % 2 ? 1 : -1), y, 23, i % 2 ? 'yellow' : 'orange', 11 + i)
  }
  return svg(64, 520, `<defs>${marigoldDefs()}
    <linearGradient id="bell-g" x1="0" x2="1"><stop offset="0" stop-color="#8a6424"/><stop offset=".45" stop-color="#f4e3b5"/><stop offset="1" stop-color="#9c7a3c"/></linearGradient>
  </defs>
  <line x1="32" y1="0" x2="32" y2="490" stroke="#8a6424" stroke-width="1.4"/>
  ${leaves}${blooms}
  <path d="M32 484 v6" stroke="#8a6424" stroke-width="1.5"/>
  <path d="M22 510 C 22 494 26 490 32 490 C 38 490 42 494 42 510 L 44 512 L 20 512 Z" fill="url(#bell-g)"/>
  <circle cx="32" cy="515" r="3" fill="#9c7a3c"/>`)
}

function marigoldSingle() {
  return svg(96, 96, `<defs>${marigoldDefs()}</defs>${marigold(48, 48, 40, 'orange', 5)}`)
}

export default {
  rose_red: { svg: roseArt('rr', PAL.red, 1), w: 320, h: 320 },
  rose_blush: { svg: roseArt('rbl', PAL.blush, 2), w: 320, h: 320 },
  rose_ivory: { svg: roseArt('riv', PAL.ivory, 3), w: 320, h: 320 },
  rose_side: { svg: roseSide(PAL.red), w: 240, h: 320 },
  rose_bud: { svg: roseBud(PAL.blush), w: 140, h: 220 },
  leaf_sprig: { svg: leafSprig(), w: 240, h: 140 },
  rose_cluster: { svg: roseCluster(), w: 360, h: 300 },
  petal_red: { svg: petal(PAL.red, 1), w: 64, h: 64 },
  petal_blush: { svg: petal(PAL.blush, 2), w: 64, h: 64 },
  petal_ivory: { svg: petal(PAL.ivory, 3), w: 64, h: 64 },
  marigold: { svg: marigoldSingle(), w: 96, h: 96 },
  marigold_string: { svg: marigoldString(), w: 64, h: 520 },
}
