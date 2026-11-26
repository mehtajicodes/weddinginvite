import { useEffect, useRef, useState } from 'react'
import { useAssets } from '../lib/assets'
import { useInView } from '../lib/useInView'
import { WEDDING } from '../data/wedding'
import { MAP_ROUTE, MAP_START, MAP_PIN } from '../art/map'
import Section from '../components/Section'
import Reveal from '../components/Reveal'

async function copyText(text) {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text)
      return true
    }
  } catch { /* fall through */ }
  try {
    const ta = document.createElement('textarea')
    ta.value = text
    ta.setAttribute('readonly', '')
    ta.style.position = 'fixed'
    ta.style.opacity = '0'
    document.body.appendChild(ta)
    ta.select()
    const ok = document.execCommand('copy')
    document.body.removeChild(ta)
    return ok
  } catch {
    return false
  }
}

/** Illustrated map with an animated route & pin, plus directions / copy buttons. */
export default function Location() {
  const { art } = useAssets()
  const { venue } = WEDDING
  const mapRef = useRef(null)
  const svgRef = useRef(null)
  const inView = useInView(mapRef, { rootMargin: '40px 0px' })
  const [toast, setToast] = useState('')
  const full = `${venue.name}, ${venue.address}`
  const directions = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(full)}`

  // pause / resume the SMIL car animation with visibility
  useEffect(() => {
    const s = svgRef.current
    if (!s || !s.pauseAnimations) return
    inView ? s.unpauseAnimations() : s.pauseAnimations()
  }, [inView])

  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(''), 2000)
    return () => clearTimeout(t)
  }, [toast])

  const onCopy = async () => setToast((await copyText(full)) ? 'Address copied ✓' : 'Copy failed — press and hold the address')

  return (
    <Section id="location" className="px-5 pb-14 pt-14">
      <style>{`
        @keyframes loc-draw { 0% { stroke-dashoffset: 1 } 55%, 88% { stroke-dashoffset: 0; opacity: 1 } 100% { stroke-dashoffset: 0; opacity: 0 } }
        @keyframes loc-drop { 0% { transform: translate3d(-50%, -160%, 0); opacity: 0 } 60% { transform: translate3d(-50%, -96%, 0); opacity: 1 } 80% { transform: translate3d(-50%, -104%, 0) } 100% { transform: translate3d(-50%, -100%, 0); opacity: 1 } }
      `}</style>
      <Reveal as="p" className="eyebrow">Find your way</Reveal>
      <Reveal as="h2" delay={0.1} className="section-title mt-2">Location</Reveal>
      <Reveal as="p" delay={0.18} className="mt-3 text-center font-display text-[19px] text-wine">{venue.name}</Reveal>
      <Reveal as="p" delay={0.24} className="small-text mx-auto mt-1 max-w-[19rem] select-text text-center">{venue.address}</Reveal>

      <Reveal delay={0.3} className="mt-6">
        <a
          ref={mapRef}
          href={venue.mapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Open ${venue.name} in Google Maps`}
          className="relative block overflow-hidden rounded-[24px] shadow-[0_18px_40px_-20px_rgba(74,18,32,.6)] ring-1 ring-gold/70 active:scale-[.99]"
          style={{ aspectRatio: '600 / 400' }}
        >
          <img src={art('map_card')} alt="" className="absolute inset-0 h-full w-full" />
          <svg ref={svgRef} viewBox="0 0 600 400" className="absolute inset-0 h-full w-full" aria-hidden="true">
            <path d={MAP_ROUTE} fill="none" stroke="#6e1f2f" strokeOpacity=".18" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
            <path
              d={MAP_ROUTE}
              pathLength="1"
              fill="none"
              stroke="#6e1f2f"
              strokeWidth="5"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray="1"
              style={{ animation: inView ? 'loc-draw 6s ease-in-out infinite' : 'none' }}
            />
            <path d={MAP_ROUTE} fill="none" stroke="#f4e3b5" strokeWidth="1.6" strokeDasharray="2 9" strokeLinecap="round" />
            <circle cx={MAP_START.x} cy={MAP_START.y} r="9" fill="#fffaf2" stroke="#6e1f2f" strokeWidth="3" />
            <g>
              <circle r="9" fill="#c9a45c" stroke="#fffaf2" strokeWidth="3" />
              <animateMotion dur="6s" repeatCount="indefinite" path={MAP_ROUTE} keyPoints="0;1;1" keyTimes="0;0.55;1" calcMode="linear" />
            </g>
          </svg>
          {/* pin */}
          <div className="pointer-events-none absolute" style={{ left: `${(MAP_PIN.x / 600) * 100}%`, top: `${(MAP_PIN.y / 400) * 100}%` }}>
            <span className="anim-pulse-ring absolute -left-3 -top-3 h-6 w-6 rounded-full bg-gold/60" />
            <div className="absolute left-0 top-0" style={{ animation: inView ? 'loc-drop 1s cubic-bezier(.3,.7,.3,1) both' : 'none', transform: 'translate3d(-50%,-100%,0)' }}>
              <svg width="34" height="44" viewBox="0 0 34 44">
                <path d="M17 43s14-14.6 14-25A14 14 0 003 18c0 10.4 14 25 14 25z" fill="#6e1f2f" stroke="#fffaf2" strokeWidth="2" />
                <circle cx="17" cy="17" r="5.5" fill="#f4e3b5" />
              </svg>
            </div>
            <span className="absolute -top-[64px] left-0 -translate-x-1/2 whitespace-nowrap rounded-full bg-ivory px-2.5 py-1 font-sans text-[10px] font-semibold uppercase tracking-[0.15em] text-wine shadow ring-1 ring-gold/60">
              Venue
            </span>
          </div>
          <span className="absolute bottom-2.5 left-1/2 -translate-x-1/2 rounded-full bg-ivory/90 px-3 py-1 font-sans text-[10px] font-semibold uppercase tracking-[0.18em] text-wine ring-1 ring-gold/50">
            Tap to open map
          </span>
        </a>
      </Reveal>

      <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
        <a className="btn-gold" href={directions} target="_blank" rel="noopener noreferrer">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 11l18-8-8 18-2-8z" /></svg>
          Get directions
        </a>
        <button type="button" className="btn-outline" onClick={onCopy}>
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="9" y="9" width="12" height="12" rx="2" /><path d="M5 15V5a2 2 0 012-2h10" /></svg>
          Copy address
        </button>
      </div>
      <p className="mt-3 h-5 text-center font-sans text-[12px] font-medium text-wine transition-opacity" style={{ opacity: toast ? 1 : 0 }} aria-live="polite">
        {toast}
      </p>
    </Section>
  )
}
