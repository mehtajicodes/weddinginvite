// Lightweight particle system on ONE fixed canvas: falling petals + petal/confetti bursts.
// The rAF loop only runs while particles (or emitters) exist. Frame-rate independent (dt),
// so it stays smooth with iOS Low Power Mode (30fps) and Android battery saver.

const MAX = 190
const CONFETTI = ['#c9a45c', '#ead7a8', '#6e1f2f', '#e79aa6', '#f6e1dc', '#b3202f']

let canvas = null
let ctx = null
let imgs = []
let dpr = 1
let W = 0
let H = 0
let parts = []
let emitters = []
let raf = 0
let last = 0
const pending = []

const rand = (a, b) => a + Math.random() * (b - a)

function resize() {
  if (!canvas) return
  dpr = Math.min(window.devicePixelRatio || 1, 2)
  W = window.innerWidth
  H = window.innerHeight
  canvas.width = Math.round(W * dpr)
  canvas.height = Math.round(H * dpr)
}

function petal(x, y, vx, vy, life = 7) {
  if (parts.length >= MAX || !imgs.length) return
  parts.push({
    k: 0, img: imgs[(Math.random() * imgs.length) | 0], x, y, vx, vy,
    s: rand(14, 26), r: rand(0, 6.28), vr: rand(-2.2, 2.2), fl: rand(0, 6.28), vf: rand(2, 4.5),
    sw: rand(0.8, 1.8), sa: rand(18, 46), g: rand(26, 60), drag: 0.6, age: 0, life,
  })
}
function confetto(x, y, vx, vy) {
  if (parts.length >= MAX) return
  parts.push({
    k: 1, c: CONFETTI[(Math.random() * CONFETTI.length) | 0], x, y, vx, vy,
    w: rand(5, 9), h: rand(8, 13), round: Math.random() < 0.3, r: rand(0, 6.28), vr: rand(-6, 6),
    fl: rand(0, 6.28), vf: rand(6, 12), sw: 0, sa: 0, g: 340, drag: 1.6, age: 0, life: rand(2.4, 3.4),
  })
}

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000 || 0.016)
  last = now
  // emitters (petal showers)
  for (let i = emitters.length - 1; i >= 0; i--) {
    const e = emitters[i]
    e.t += dt
    e.acc += e.rate * dt
    while (e.acc >= 1) {
      e.acc -= 1
      petal(rand(-20, W + 20), rand(-60, -20), rand(-15, 25), rand(30, 80))
    }
    if (e.t >= e.dur) emitters.splice(i, 1)
  }
  ctx.setTransform(1, 0, 0, 1, 0, 0)
  ctx.clearRect(0, 0, canvas.width, canvas.height)
  for (let i = parts.length - 1; i >= 0; i--) {
    const p = parts[i]
    p.age += dt
    const damp = Math.exp(-p.drag * dt)
    p.vx *= damp
    p.vy = p.vy * damp + p.g * dt
    p.x += (p.vx + Math.sin(p.age * p.sw * 3.14) * p.sa) * dt
    p.y += p.vy * dt
    p.r += p.vr * dt
    p.fl += p.vf * dt
    if (p.age > p.life || p.y > H + 50) { parts.splice(i, 1); continue }
    const fade = Math.min(1, (p.life - p.age) / 0.8)
    ctx.globalAlpha = fade
    const c = Math.cos(p.r), s = Math.sin(p.r), f = Math.cos(p.fl)
    ctx.setTransform(c * f * dpr, s * f * dpr, -s * dpr, c * dpr, p.x * dpr, p.y * dpr)
    if (p.k === 0) {
      ctx.drawImage(p.img, -p.s / 2, -p.s / 2, p.s, p.s)
    } else {
      ctx.fillStyle = p.c
      if (p.round) { ctx.beginPath(); ctx.arc(0, 0, p.w / 2, 0, 6.283); ctx.fill() }
      else ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h)
    }
  }
  ctx.globalAlpha = 1
  if (parts.length || emitters.length) raf = requestAnimationFrame(frame)
  else { raf = 0; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, canvas.width, canvas.height) }
}

function kick() {
  if (!raf && ctx) { last = performance.now(); raf = requestAnimationFrame(frame) }
}

export const fx = {
  /** Petals drifting down over the whole screen. */
  petalShower({ duration = 4000, count = 60 } = {}) {
    if (!ctx) { pending.push(() => fx.petalShower({ duration, count })); return }
    emitters.push({ t: 0, dur: duration / 1000, rate: count / (duration / 1000), acc: 0 })
    kick()
  },
  /** Radial burst of petals and/or confetti from viewport point (x, y). */
  burst(x, y, { count = 50, petals = true, confetti = true } = {}) {
    if (!ctx) { pending.push(() => fx.burst(x, y, { count, petals, confetti })); return }
    for (let i = 0; i < count; i++) {
      const a = rand(0, Math.PI * 2)
      const v = rand(160, 420)
      const vx = Math.cos(a) * v
      const vy = Math.sin(a) * v - 140
      if (petals && (!confetti || i % 2)) petal(x, y, vx * 0.7, vy * 0.7, rand(3.5, 5.5))
      else if (confetti) confetto(x, y, vx, vy)
    }
    kick()
  },
  /** Called by <FxCanvas/> once the petal bitmaps are decoded. */
  _attach(c, images) {
    canvas = c
    ctx = c.getContext('2d')
    imgs = images
    resize()
    window.addEventListener('resize', resize, { passive: true })
    pending.splice(0).forEach((fn) => fn())
  },
  _detach() {
    window.removeEventListener('resize', resize)
    if (raf) cancelAnimationFrame(raf)
    raf = 0
    canvas = null
    ctx = null
  },
}
