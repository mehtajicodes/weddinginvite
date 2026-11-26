import { useCallback, useEffect, useRef, useState } from 'react'
import { useAssets } from '../lib/assets'
import { WEDDING } from '../data/wedding'
import Loader from './Loader'

// Timeline (ms after the tap)
const T_ZOOM = 1150
const T_REVEAL = 2450
const T_DONE = 3150

/**
 * Opening overlay: loader → 3D velvet book (tap to open) → cover swings → camera zooms into page 1.
 * props: stage ('cover'|'opening'|'revealing'), onOpen (call inside the tap), onReveal, onDone
 */
export default function BookOpening({ stage, onOpen, onReveal, onDone }) {
  const { ready, progress, art, artBlur } = useAssets()
  const [phase, setPhase] = useState('idle') // idle | swing | zoom | fade
  const [showBook, setShowBook] = useState(false)
  const [zoom, setZoom] = useState({ s: 3, x: 0, y: 0 })
  const wrapRef = useRef(null)
  const bookRef = useRef(null)
  const backRef = useRef(null)
  const frontRef = useRef(null)
  const timers = useRef([])

  useEffect(() => {
    if (!ready) return
    const t = setTimeout(() => setShowBook(true), 250)
    return () => clearTimeout(t)
  }, [ready])

  useEffect(() => () => timers.current.forEach(clearTimeout), [])

  // Parallax for the blurred roses: pointer / touch / (Android) device tilt + idle drift.
  useEffect(() => {
    if (!showBook) return
    let raf = 0
    let tx = 0, ty = 0, cx = 0, cy = 0
    const onMove = (e) => {
      const p = e.touches ? e.touches[0] : e
      if (!p) return
      tx = (p.clientX / window.innerWidth) * 2 - 1
      ty = (p.clientY / window.innerHeight) * 2 - 1
    }
    const onTilt = (e) => {
      if (e.gamma == null) return
      tx = Math.max(-1, Math.min(1, e.gamma / 25))
      ty = Math.max(-1, Math.min(1, (e.beta - 45) / 25))
    }
    const canTilt = typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission !== 'function'
    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('touchmove', onMove, { passive: true })
    if (canTilt) window.addEventListener('deviceorientation', onTilt, { passive: true })
    const loop = (now) => {
      const t = now / 1000
      cx += (tx - cx) * 0.06
      cy += (ty - cy) * 0.06
      const dx = Math.sin(t * 0.5) * 0.35
      const dy = Math.cos(t * 0.4) * 0.35
      if (backRef.current) backRef.current.style.transform = `translate3d(${((cx + dx) * 10).toFixed(1)}px, ${((cy + dy) * 8).toFixed(1)}px, 0)`
      if (frontRef.current) frontRef.current.style.transform = `translate3d(${(-(cx + dx) * 26).toFixed(1)}px, ${(-(cy + dy) * 20).toFixed(1)}px, 0)`
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('touchmove', onMove)
      window.removeEventListener('deviceorientation', onTilt)
    }
  }, [showBook])

  const open = useCallback(() => {
    if (!showBook || phase !== 'idle' || stage !== 'cover') return
    onOpen() // starts music + petals inside the user gesture
    // zoom factor so the right-hand page fills the screen
    const el = bookRef.current
    const wrap = wrapRef.current
    if (el && wrap) {
      const r = wrap.getBoundingClientRect()
      setZoom({
        s: Math.max(window.innerWidth / el.offsetWidth, window.innerHeight / el.offsetHeight) * 1.04,
        x: window.innerWidth / 2 - (r.left + r.width / 2),
        y: window.innerHeight / 2 - (r.top + r.height / 2),
      })
    }
    setPhase('swing')
    timers.current.push(
      setTimeout(() => setPhase('zoom'), T_ZOOM),
      setTimeout(() => { setPhase('fade'); onReveal() }, T_REVEAL),
      setTimeout(() => onDone(), T_DONE),
    )
  }, [showBook, phase, stage, onOpen, onReveal, onDone])

  const opened = phase !== 'idle'
  const zoomed = phase === 'zoom' || phase === 'fade'
  const { groom, bride, date } = WEDDING

  return (
    <div
      className="fixed inset-0 z-50 overflow-hidden"
      style={{
        background: 'radial-gradient(120% 90% at 50% 35%, #fdf1ee 0%, #f6e1dc 45%, #ecc5bd 100%)',
        opacity: phase === 'fade' ? 0 : 1,
        transition: 'opacity .7s ease',
        pointerEvents: phase === 'fade' ? 'none' : 'auto',
      }}
      onClick={open}
    >
      <style>{`
        @keyframes bk-float { 0%,100% { transform: translate3d(0,0,0) } 50% { transform: translate3d(0,-8px,0) } }
        @keyframes bk-hint { 0%,100% { opacity: .55 } 50% { opacity: 1 } }
        .bk-tilt { transform: rotateX(12deg) rotateY(-20deg) rotateZ(1.5deg); }
        .bk-flat { transform: rotateX(0) rotateY(0) rotateZ(0); }
      `}</style>

      <Loader progress={progress} hidden={showBook} />

      {ready && (
        <div className="absolute inset-0 transition-opacity duration-700" style={{ opacity: showBook ? 1 : 0 }}>
          {/* soft glow behind the book */}
          <div className="absolute left-1/2 top-[44%] h-[70vmin] w-[70vmin] -translate-x-1/2 -translate-y-1/2 rounded-full"
            style={{ background: 'radial-gradient(circle, rgba(255,250,242,.9) 0%, rgba(255,250,242,0) 65%)' }} />

          {/* blurred roses BEHIND the book */}
          <div ref={backRef} className="pointer-events-none absolute inset-0 will-change-transform">
            <img src={artBlur('rose_blush')} alt="" className="absolute left-[4%] top-[12%] w-[30vw] max-w-[150px] opacity-70" style={{ transform: 'rotate(-20deg)' }} />
            <img src={artBlur('rose_red')} alt="" className="absolute right-[2%] top-[22%] w-[24vw] max-w-[120px] opacity-60" style={{ transform: 'rotate(30deg)' }} />
            <img src={artBlur('rose_ivory')} alt="" className="absolute bottom-[22%] left-[10%] w-[22vw] max-w-[110px] opacity-60" />
            <img src={art('leaf_sprig')} alt="" className="absolute right-[8%] bottom-[30%] w-[26vw] max-w-[130px] opacity-40" style={{ transform: 'rotate(-140deg)' }} />
          </div>

          {/* the book */}
          <div className="absolute inset-0 flex flex-col items-center justify-center" style={{ perspective: '1400px' }}>
            <div
              ref={wrapRef}
              className="relative"
              style={{
                transform: zoomed ? `translate3d(${zoom.x}px, ${zoom.y}px, 0) scale(${zoom.s})` : 'translate3d(0,0,0) scale(1)',
                transition: 'transform 1.25s cubic-bezier(.65,0,.25,1)',
                willChange: opened ? 'transform' : undefined,
              }}
            >
              <div style={{ animation: opened ? 'none' : 'bk-float 5s ease-in-out infinite' }}>
                <button
                  ref={bookRef}
                  type="button"
                  aria-label="Open invitation"
                  className={`preserve-3d relative block ${opened ? 'bk-flat' : 'bk-tilt'}`}
                  style={{
                    width: 'min(64vw, 280px, calc(var(--svh) * 50 * 0.714))',
                    aspectRatio: '300 / 420',
                    transition: 'transform 1.1s cubic-bezier(.6,.05,.25,1)',
                    outline: 'none',
                  }}
                  onClick={(e) => { e.stopPropagation(); open() }}
                >
                  {/* page block thickness */}
                  {[6, 4.5, 3, 1.5].map((o) => (
                    <div key={o} className="absolute inset-0 rounded-r-[6px]"
                      style={{ transform: `translate3d(${o}px, ${o}px, ${-o}px)`, background: o === 6 ? '#4a1220' : '#f4ead8', boxShadow: o === 6 ? '0 24px 40px -12px rgba(74,18,32,.55)' : 'inset -1px 0 0 rgba(150,120,80,.35)' }} />
                  ))}
                  {/* first page (revealed when the cover swings) */}
                  <div className="absolute inset-0 overflow-hidden rounded-r-[4px]" style={{ transform: 'translateZ(0.5px)' }}>
                    <img src={art('book_page')} alt="" className="absolute inset-0 h-full w-full" />
                    <MiniPage art={art} />
                  </div>
                  {/* cover */}
                  <div
                    className="preserve-3d absolute inset-0"
                    style={{
                      transformOrigin: 'left center',
                      transform: `translateZ(1.5px) rotateY(${opened ? -168 : 0}deg)`,
                      transition: 'transform 1.4s cubic-bezier(.6,.05,.25,1)',
                    }}
                  >
                    <div className="backface-hidden absolute inset-0 overflow-hidden rounded-[6px]" style={{ boxShadow: 'inset 0 0 0 1px rgba(0,0,0,.2)' }}>
                      <img src={art('book_cover')} alt="" className="absolute inset-0 h-full w-full" />
                      <div className="absolute inset-x-0 top-[61%] flex flex-col items-center text-center">
                        <span className="font-sans font-semibold uppercase text-gold-light/90" style={{ fontSize: 'clamp(8px, 2.4vw, 10px)', letterSpacing: '0.35em' }}>Shubh Vivah</span>
                        <span className="gold-text mt-1 font-display italic leading-tight" style={{ fontSize: 'clamp(18px, 6.4vw, 27px)' }}>
                          {groom.name} &amp; {bride.name}
                        </span>
                        <span className="mt-1 font-sans text-gold-light/80" style={{ fontSize: 'clamp(8px, 2.4vw, 10px)', letterSpacing: '0.3em' }}>
                          {date.day} · {date.month.toUpperCase()} · {date.year}
                        </span>
                      </div>
                    </div>
                    <div className="backface-hidden absolute inset-0 rounded-[6px]"
                      style={{ transform: 'rotateY(180deg)', background: 'linear-gradient(135deg,#5e1828,#3e0c18)', boxShadow: 'inset 0 0 0 10px #6e1f2f, inset 0 0 0 11px rgba(201,164,92,.7)' }} />
                  </div>
                </button>
              </div>
            </div>

            <p
              className="mt-10 font-sans text-[11px] font-semibold uppercase tracking-[0.32em] text-wine"
              style={{ opacity: opened ? 0 : 1, transition: 'opacity .4s', animation: opened ? 'none' : 'bk-hint 2.2s ease-in-out infinite' }}
            >
              <span className="relative mr-3 inline-block h-2 w-2 align-middle">
                <span className="anim-pulse-ring absolute inset-0 rounded-full bg-gold" />
                <span className="absolute inset-0 rounded-full bg-gold" />
              </span>
              Tap the book to open
            </p>
          </div>

          {/* blurred roses IN FRONT (fly away during the zoom) */}
          <div ref={frontRef} className="pointer-events-none absolute inset-0 will-change-transform">
            <div className="absolute inset-0" style={{ transition: 'transform 1.2s cubic-bezier(.5,0,.3,1), opacity 1s', transform: zoomed ? 'scale(1.7)' : 'scale(1)', opacity: zoomed ? 0 : 1 }}>
              <img src={artBlur('rose_red')} alt="" className="absolute -left-[14vw] -bottom-[6vh] w-[52vw] max-w-[260px]" style={{ transform: 'rotate(15deg)' }} />
              <img src={artBlur('rose_blush')} alt="" className="absolute -right-[16vw] -top-[4vh] w-[48vw] max-w-[240px]" style={{ transform: 'rotate(-30deg)' }} />
              <img src={artBlur('rose_ivory')} alt="" className="absolute -right-[10vw] bottom-[6vh] w-[30vw] max-w-[150px] opacity-90" />
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

/** Miniature of the first page, so the zoom flows straight into the real one. */
function MiniPage({ art }) {
  const { groom, bride } = WEDDING
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center px-[12%] text-center">
      <img src={art('ganesh_medallion')} alt="" className="w-[26%]" />
      <p className="mt-[6%] font-sans font-semibold uppercase text-gold-deep" style={{ fontSize: 'clamp(5px, 1.6vw, 7px)', letterSpacing: '0.25em' }}>
        Together with their families
      </p>
      <p className="mt-[4%] font-display leading-none text-wine" style={{ fontSize: 'clamp(16px, 6vw, 26px)' }}>{groom.name}</p>
      <p className="gold-text my-[2%] font-display italic" style={{ fontSize: 'clamp(10px, 3.6vw, 15px)' }}>&amp;</p>
      <p className="font-display leading-none text-wine" style={{ fontSize: 'clamp(16px, 6vw, 26px)' }}>{bride.name}</p>
    </div>
  )
}
