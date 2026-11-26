import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'

/**
 * Swipeable, looping 3D card carousel. Big centre card, neighbours turned, smaller and blurred.
 * Blur is never animated: each card renders a static pre-blurred copy and we only cross-fade opacity.
 *
 * props: items, renderItem(item, i, isActive), widthRatio (of stage width), maxWidth, aspect (h / w),
 *        dots, ariaLabel, onChange(index)
 */
export default function Carousel3D({ items, renderItem, widthRatio = 0.74, maxWidth = 320, aspect = 1.4, dots = false, ariaLabel = 'Carousel', onChange }) {
  const n = items.length
  const [active, setActive] = useState(0)
  const [cw, setCw] = useState(280)
  const stageRef = useRef(null)
  const cardRefs = useRef([])
  const sharpRefs = useRef([])
  const blurRefs = useRef([])
  const prevD = useRef([])
  const drag = useRef(null)
  const suppressClick = useRef(false)

  // card width from stage width
  useLayoutEffect(() => {
    const el = stageRef.current
    if (!el) return
    const measure = () => setCw(Math.min(maxWidth, Math.round(el.clientWidth * widthRatio)))
    measure()
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measure) : null
    ro ? ro.observe(el) : window.addEventListener('resize', measure)
    return () => (ro ? ro.disconnect() : window.removeEventListener('resize', measure))
  }, [maxWidth, widthRatio])

  const ch = Math.round(cw * aspect)
  const spacing = cw * 0.7

  const signedDist = useCallback((i, a) => {
    let d = (i - a) % n
    if (d > n / 2) d -= n
    if (d < -n / 2) d += n
    return d
  }, [n])

  /** Position every card for a given active index and live drag fraction. */
  const layout = useCallback((a, frac, animate) => {
    for (let i = 0; i < n; i++) {
      const el = cardRefs.current[i]
      if (!el) continue
      const d = signedDist(i, a) + frac
      const ad = Math.abs(d)
      const jump = prevD.current[i] !== undefined && Math.abs(prevD.current[i] - d) > 1.5
      prevD.current[i] = d
      el.style.transition = animate && !jump
        ? 'transform .55s cubic-bezier(.2,.8,.2,1), opacity .45s ease'
        : 'none'
      const x = d * spacing
      const rot = Math.max(-50, Math.min(50, -d * 32))
      const scale = 1 - Math.min(ad, 2) * 0.16
      el.style.transform = `translate3d(${x.toFixed(1)}px, 0, ${(-ad * 90).toFixed(1)}px) rotateY(${rot.toFixed(1)}deg) scale(${scale.toFixed(3)})`
      el.style.opacity = ad > 1.6 ? '0' : String(Math.min(1, 1.6 - ad * 0.45))
      el.style.zIndex = String(100 - Math.round(ad * 10))
      el.style.pointerEvents = ad > 1.4 ? 'none' : 'auto'
      const blur = Math.min(1, ad * 1.4)
      if (sharpRefs.current[i]) {
        sharpRefs.current[i].style.transition = el.style.transition === 'none' ? 'none' : 'opacity .45s ease'
        sharpRefs.current[i].style.opacity = String(1 - blur)
      }
      if (blurRefs.current[i]) {
        blurRefs.current[i].style.transition = sharpRefs.current[i]?.style.transition || ''
        blurRefs.current[i].style.opacity = String(blur)
      }
    }
  }, [n, signedDist, spacing])

  useLayoutEffect(() => { layout(active, 0, true) }, [active, layout])
  useEffect(() => { onChange && onChange(active) }, [active, onChange])

  const go = useCallback((delta) => setActive((a) => (a + delta + n) % n), [n])

  // pointer handling with axis lock (vertical movement scrolls the page)
  const onDown = (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return
    drag.current = { x: e.clientX, y: e.clientY, t: performance.now(), id: e.pointerId, axis: null, dx: 0 }
    suppressClick.current = false
  }
  const onMove = (e) => {
    const d = drag.current
    if (!d || d.id !== e.pointerId) return
    const dx = e.clientX - d.x
    const dy = e.clientY - d.y
    if (!d.axis) {
      if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return
      d.axis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y'
      if (d.axis === 'x') stageRef.current?.setPointerCapture?.(e.pointerId)
    }
    if (d.axis !== 'x') return
    d.dx = dx
    suppressClick.current = true
    const frac = Math.max(-1, Math.min(1, dx / spacing))
    layout(active, frac, false)
  }
  const onUp = () => {
    const d = drag.current
    drag.current = null
    if (!d || d.axis !== 'x') return
    const v = d.dx / Math.max(1, performance.now() - d.t) // px per ms
    const frac = d.dx / spacing
    if (frac < -0.18 || v < -0.45) go(1)
    else if (frac > 0.18 || v > 0.45) go(-1)
    else layout(active, 0, true)
  }

  const onKey = (e) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); go(1) }
    if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1) }
  }

  return (
    <div className="relative select-none" role="region" aria-roledescription="carousel" aria-label={ariaLabel}>
      <div
        ref={stageRef}
        tabIndex={0}
        onKeyDown={onKey}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        className="relative w-full outline-none"
        style={{ height: ch + 24, perspective: '1100px', touchAction: 'pan-y' }}
      >
        {items.map((item, i) => (
          <div
            key={i}
            ref={(el) => (cardRefs.current[i] = el)}
            className="preserve-3d absolute left-1/2 top-3 will-transform"
            style={{ width: cw, height: ch, marginLeft: -cw / 2 }}
            aria-hidden={i !== active}
            onClick={() => {
              if (suppressClick.current) return
              const d = signedDist(i, active)
              if (d !== 0) go(d > 0 ? 1 : -1)
            }}
          >
            <div ref={(el) => (sharpRefs.current[i] = el)} className="backface-hidden absolute inset-0">
              {renderItem(item, i, i === active)}
            </div>
            <div ref={(el) => (blurRefs.current[i] = el)} className="backface-hidden pointer-events-none absolute inset-0" style={{ opacity: 0 }}>
              <div className="absolute inset-0" style={{ filter: 'blur(3px)' }}>{renderItem(item, i, false)}</div>
              <div className="absolute inset-0 rounded-[26px]" style={{ background: 'rgba(251,246,238,.28)' }} />
            </div>
          </div>
        ))}
      </div>

      <div className="mt-3 flex items-center justify-center gap-4">
        <button type="button" onClick={() => go(-1)} aria-label="Previous" className="grid h-10 w-10 place-items-center rounded-full border border-gold/60 bg-ivory/80 text-wine active:scale-95">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M15 6l-6 6 6 6" /></svg>
        </button>
        {dots ? (
          <div className="flex items-center gap-1.5">
            {items.map((_, i) => (
              <button key={i} type="button" aria-label={`Go to ${i + 1}`} onClick={() => setActive(i)} className="grid h-6 place-items-center">
                <span className="block h-[6px] rounded-full transition-all duration-300"
                  style={{ width: i === active ? 20 : 6, background: i === active ? '#c9a45c' : 'rgba(110,31,47,.25)' }} />
              </button>
            ))}
          </div>
        ) : (
          <span className="font-sans text-[10px] font-semibold uppercase tracking-[0.3em] text-ink-soft">Swipe</span>
        )}
        <button type="button" onClick={() => go(1)} aria-label="Next" className="grid h-10 w-10 place-items-center rounded-full border border-gold/60 bg-ivory/80 text-wine active:scale-95">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M9 6l6 6-6 6" /></svg>
        </button>
      </div>
    </div>
  )
}
