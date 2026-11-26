import { useEffect, useRef } from 'react'
import { useAssets } from '../lib/assets'
import { subscribeScroll } from '../lib/scroll'

// Hanging marigold strings: x position (%), how much is hidden above the screen (px), idle sway duration (s)
const STRINGS = [
  { x: 3, hide: 30, dur: 5.2 },
  { x: 13, hide: 90, dur: 6.1 },
  { x: 24, hide: 140, dur: 5.6 },
  { x: 76, hide: 140, dur: 5.9 },
  { x: 87, hide: 90, dur: 6.4 },
  { x: 97, hide: 30, dur: 5.4 },
]

// Roses fixed at the corners & edges. pos: CSS placement; w: width; k: art key; speed/amp: scroll parallax
const ROSES = [
  { k: 'rose_cluster', style: { left: -46, bottom: -34 }, w: 160, rot: 0, flip: false, amp: 10, ph: 0, delay: 0.1, sway: 7 },
  { k: 'rose_cluster', style: { right: -46, bottom: -40 }, w: 148, rot: 0, flip: true, amp: 12, ph: 1.4, delay: 0.25, sway: 8 },
  { k: 'rose_red', style: { right: -34, top: '27%' }, w: 76, rot: -20, amp: 22, ph: 0.6, delay: 0.5, sway: 6 },
  { k: 'rose_blush', style: { left: -32, top: '38%' }, w: 72, rot: 15, amp: 26, ph: 2.1, delay: 0.65, sway: 6.5 },
  { k: 'rose_bud', style: { left: -6, top: '49%' }, w: 34, rot: 28, amp: 30, ph: 2.8, delay: 0.8, sway: 4.8 },
  { k: 'leaf_sprig', style: { right: -40, top: '58%' }, w: 96, rot: 150, amp: 20, ph: 3.4, delay: 0.9, sway: 7.5 },
  { k: 'rose_ivory', style: { right: -24, top: '64%' }, w: 56, rot: 40, amp: 24, ph: 4.2, delay: 1.0, sway: 5.5 },
  { k: 'rose_bud', style: { right: -4, top: '20%' }, w: 30, rot: -30, amp: 18, ph: 5, delay: 1.1, sway: 5 },
]

/** Fixed decoration over the page column: swinging marigold strings + blooming, swaying, parallax roses. */
export default function Decor({ active }) {
  const { art } = useAssets()
  const stringRefs = useRef([])
  const roseRefs = useRef([])

  useEffect(() => {
    if (!active) return
    // damped spring for the garland swing, kicked by scroll velocity
    let angle = 0
    let vel = 0
    let lift = 0
    let raf = 0
    let last = 0
    const apply = () => {
      stringRefs.current.forEach((el, i) => {
        if (!el) return
        const a = angle * (0.75 + (i % 3) * 0.18) * (i % 2 ? 1 : -0.9)
        el.style.transform = `translate3d(0, ${(-lift).toFixed(1)}px, 0) rotate(${a.toFixed(2)}deg)`
      })
    }
    const step = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000 || 0.016)
      last = now
      const acc = -38 * angle - 3.2 * vel
      vel += acc * dt
      angle += vel * dt
      apply()
      if (Math.abs(angle) < 0.02 && Math.abs(vel) < 0.02) { angle = 0; vel = 0; apply(); raf = 0; return }
      raf = requestAnimationFrame(step)
    }
    const unsub = subscribeScroll((y, dy) => {
      lift = Math.min(1, y / 500) * 70
      vel += Math.max(-40, Math.min(40, dy * 0.9))
      if (!raf) { last = performance.now(); raf = requestAnimationFrame(step) } else apply()
      // rose parallax: gentle oscillation tied to scroll position
      roseRefs.current.forEach((el, i) => {
        if (!el) return
        const r = ROSES[i]
        const t = y / 520 + r.ph
        el.style.transform = `translate3d(0, ${(Math.sin(t) * r.amp).toFixed(1)}px, 0) rotate(${(Math.cos(t * 0.8) * 6).toFixed(2)}deg) scale(${(1 + Math.sin(t * 1.3) * 0.04).toFixed(3)})`
      })
    })
    return () => { unsub(); if (raf) cancelAnimationFrame(raf) }
  }, [active])

  if (!active) return null

  return (
    <div className="pointer-events-none fixed inset-y-0 left-1/2 z-20 w-full max-w-phone -translate-x-1/2 overflow-hidden" aria-hidden="true">
      {/* toran band */}
      <div className="absolute inset-x-0 -top-3 flex justify-center gap-0" style={{ transition: 'transform .3s' }}>
        {Array.from({ length: 22 }).map((_, i) => (
          <img key={i} src={art('marigold')} alt="" className="anim-bloom h-[24px] w-[24px] shrink-0" style={{ marginTop: i % 2 ? 4 : 0, marginLeft: -3, animationDelay: `${i * 0.03}s` }} />
        ))}
      </div>
      {/* hanging strings */}
      {STRINGS.map((s, i) => (
        <div
          key={i}
          ref={(el) => (stringRefs.current[i] = el)}
          className="absolute top-0 will-transform"
          style={{ left: `${s.x}%`, marginLeft: -12, transformOrigin: '50% 0' }}
        >
          <div className="anim-sway-lg" style={{ animationDuration: `${s.dur}s`, animationDelay: `${-i * 0.7}s` }}>
            <div className="anim-fade-up" style={{ animationDelay: `${0.2 + i * 0.08}s` }}>
              <img src={art('marigold_string')} alt="" className="block w-[24px]" style={{ marginTop: -s.hide }} />
            </div>
          </div>
        </div>
      ))}
      {/* roses at corners and edges */}
      {ROSES.map((r, i) => (
        <div key={i} ref={(el) => (roseRefs.current[i] = el)} className="absolute will-transform" style={{ ...r.style, width: r.w }}>
          <div className="anim-sway" style={{ animationDuration: `${r.sway}s`, animationDelay: `${-i}s`, transformOrigin: '50% 50%' }}>
            <img
              src={art(r.k)}
              alt=""
              className="anim-bloom block w-full"
              style={{ animationDelay: `${r.delay}s`, rotate: `${r.rot}deg`, scale: r.flip ? '-1 1' : undefined }}
            />
          </div>
        </div>
      ))}
    </div>
  )
}
