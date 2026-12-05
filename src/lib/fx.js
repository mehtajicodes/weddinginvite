/* Global particle layer (one fixed canvas, rendered by <FxCanvas/> in App).
   import { fx } from '../lib/fx.js'
   fx.burst(x, y, { count, colors, kind: 'petal'|'confetti'|'spark', spread, power })  — x/y are viewport px
   fx.rain({ count, colors, kind })   — a shower falling from the top of the screen
   fx.ambient(true|false)             — gentle continuous petal fall                                     */
const reduced = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
const DEFAULT_COLORS = ['#f7b32b', '#f28c28', '#e75480', '#c1121f', '#ffd166']

let ctx = null
let cvs = null
let parts = []
let raf = 0
let ambientOn = false
let lastAmbient = 0
let dpr = 1
const AMBIENT_MS = 1500

function resize() {
  if (!cvs) return
  dpr = Math.min(window.devicePixelRatio || 1, 2)
  cvs.width = innerWidth * dpr
  cvs.height = innerHeight * dpr
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
}

function make(x, y, o, k) {
  const ang = o.angle ?? -Math.PI / 2
  const spread = o.spread ?? Math.PI * 2
  const a = ang + (Math.random() - 0.5) * spread
  const p = (o.power ?? 7) * (0.4 + Math.random() * 0.8)
  return {
    x, y,
    vx: Math.cos(a) * p, vy: Math.sin(a) * p,
    g: o.gravity ?? (k === 'spark' ? 0.06 : 0.12),
    drag: k === 'petal' ? 0.985 : 0.99,
    size: (o.size ?? (k === 'spark' ? 2.2 : 7)) * (0.6 + Math.random() * 0.8),
    rot: Math.random() * 6.28, vr: (Math.random() - 0.5) * 0.25,
    sway: Math.random() * 6.28,
    color: (o.colors || DEFAULT_COLORS)[(Math.random() * (o.colors || DEFAULT_COLORS).length) | 0],
    life: 0, max: o.life ?? (k === 'spark' ? 70 : 260) + Math.random() * 60,
    kind: k,
    alpha: o.alpha ?? 1,
  }
}

function drawPart(p) {
  const fade = Math.min(1, (p.max - p.life) / 40) * p.alpha
  ctx.globalAlpha = fade
  ctx.save()
  ctx.translate(p.x, p.y)
  ctx.rotate(p.rot)
  ctx.fillStyle = p.color
  if (p.kind === 'petal') {
    ctx.beginPath()
    ctx.ellipse(0, 0, p.size, p.size * 0.55, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.globalAlpha = fade * 0.35
    ctx.fillStyle = '#fff'
    ctx.beginPath()
    ctx.ellipse(-p.size * 0.3, -p.size * 0.12, p.size * 0.4, p.size * 0.16, 0, 0, Math.PI * 2)
    ctx.fill()
  } else if (p.kind === 'spark') {
    ctx.shadowColor = p.color
    ctx.shadowBlur = 8
    ctx.beginPath()
    ctx.arc(0, 0, p.size, 0, Math.PI * 2)
    ctx.fill()
  } else {
    ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2)
  }
  ctx.restore()
}

// Physics is tuned for 60fps; `k` scales each step by real elapsed time so petals move at the
// same speed on 60Hz, 120Hz and slow/throttled devices.
let lastT = 0
function tick(t) {
  raf = 0
  if (!ctx) return
  const k = lastT ? Math.min(Math.max((t - lastT) / 16.667, 0.25), 3) : 1
  lastT = t
  ctx.clearRect(0, 0, innerWidth, innerHeight)
  // ambient fall: sparse and slightly translucent so petals never bury body text
  if (ambientOn && !document.hidden && t - lastAmbient > AMBIENT_MS) {
    lastAmbient = t
    parts.push(make(Math.random() * innerWidth, -20, { angle: Math.PI / 2, spread: 0.6, power: 1, gravity: 0.012, life: 900, size: 5, alpha: 0.75 }, 'petal'))
  }
  parts = parts.filter((p) => p.life < p.max && p.y < innerHeight + 40)
  for (const p of parts) {
    const drag = Math.pow(p.drag, k)
    p.life += k
    p.vx *= drag
    p.vy = p.vy * drag + p.g * k
    if (p.kind === 'petal') { p.sway += 0.04 * k; p.vy = Math.min(p.vy, 1.6); p.x += Math.sin(p.sway) * 0.8 * k }
    p.x += p.vx * k
    p.y += p.vy * k
    p.rot += p.vr * k
    drawPart(p)
  }
  ctx.globalAlpha = 1
  if (parts.length || ambientOn) raf = requestAnimationFrame(tick)
  else lastT = 0
}
const kick = () => { if (!raf && ctx) { lastT = 0; raf = requestAnimationFrame(tick) } }

export const fx = {
  attach(canvas) {
    cvs = canvas
    ctx = canvas.getContext('2d')
    resize()
    window.addEventListener('resize', resize)
    kick()
    return () => { window.removeEventListener('resize', resize); cancelAnimationFrame(raf); raf = 0; ctx = null; cvs = null }
  },
  burst(x, y, o = {}) {
    if (reduced) return
    const k = o.kind || 'petal'
    const n = Math.min(o.count ?? 40, 160)
    for (let i = 0; i < n; i++) parts.push(make(x, y, o, k))
    kick()
  },
  rain(o = {}) {
    if (reduced) return
    const k = o.kind || 'petal'
    const n = Math.min(o.count ?? 60, 200)
    for (let i = 0; i < n; i++) {
      const p = make(Math.random() * innerWidth, -20 - Math.random() * innerHeight * 0.6, { angle: Math.PI / 2, spread: 0.5, power: 1.5, gravity: 0.03, life: 500, ...o }, k)
      parts.push(p)
    }
    kick()
  },
  ambient(on) {
    ambientOn = !!on && !reduced
    kick()
  },
}
