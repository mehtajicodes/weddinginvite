// One shared, passive, rAF-throttled scroll listener for every parallax/swing effect.
import { useEffect, useRef } from 'react'

const subs = new Set()
let lastY = 0
let ticking = false

function flush() {
  ticking = false
  const y = window.scrollY || 0
  const dy = y - lastY
  lastY = y
  subs.forEach((fn) => fn(y, dy))
}

if (typeof window !== 'undefined') {
  const onScroll = () => {
    if (!ticking) {
      ticking = true
      requestAnimationFrame(flush)
    }
  }
  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('resize', onScroll, { passive: true })
}

/** Subscribe to scroll: fn(scrollY, deltaY) runs inside requestAnimationFrame. Returns unsubscribe. */
export function subscribeScroll(fn) {
  subs.add(fn)
  fn(window.scrollY || 0, 0)
  return () => subs.delete(fn)
}

/** React hook wrapper around subscribeScroll. The latest fn is always used. */
export function useScroll(fn) {
  const ref = useRef(fn)
  ref.current = fn
  useEffect(() => subscribeScroll((y, dy) => ref.current(y, dy)), [])
}

/**
 * Parallax: moves an element by scrollY * speed (px) using transform only.
 * opts: { speed = 0.15, rotate = 0 (deg per 1000px), base = '' (extra transform appended) }
 */
export function useParallax(ref, { speed = 0.15, rotate = 0, base = '' } = {}) {
  useScroll((y) => {
    const el = ref.current
    if (!el) return
    const r = rotate ? ` rotate(${((y * rotate) / 1000).toFixed(2)}deg)` : ''
    el.style.transform = `translate3d(0, ${(y * speed).toFixed(1)}px, 0)${r}${base ? ' ' + base : ''}`
  })
}
