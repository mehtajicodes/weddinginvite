import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useAssets } from '../lib/assets'
import { WEDDING } from '../data/wedding'
import Section from '../components/Section'

// Choreography (seconds after `start`)
const LETTER = 0.085
function timeline() {
  const t = {}
  let c = 0.25
  t.medallion = c; c += 0.45
  t.together = c; c += 0.45
  t.groom = c; c += WEDDING.groom.name.length * LETTER + 0.25
  t.sonOf = c; c += 0.35
  t.amp = c; c += 0.35
  t.bride = c; c += WEDDING.bride.name.length * LETTER + 0.25
  t.daughterOf = c; c += 0.4
  t.invite = c; c += 0.5
  t.arrow = c
  return t
}
const T = timeline()

function Typed({ text, start, go }) {
  return (
    <span aria-label={text} className="inline-block whitespace-nowrap">
      {[...text].map((ch, i) => (
        <span
          key={i}
          aria-hidden="true"
          className="hero-letter inline-block"
          style={{ transitionDelay: go ? `${(start + i * LETTER).toFixed(2)}s` : '0s' }}
        >
          {ch === ' ' ? ' ' : ch}
        </span>
      ))}
    </span>
  )
}

function Fade({ at, go, className = '', children, as: Tag = 'div' }) {
  return (
    <Tag className={`hero-fade ${className}`} style={{ transitionDelay: go ? `${at.toFixed(2)}s` : '0s' }}>
      {children}
    </Tag>
  )
}

/** First page: exactly one screen high, content scaled to fit so nothing is ever cut. */
export default function Hero({ start }) {
  const { art, photoBlur } = useAssets()
  const boxRef = useRef(null)
  const contentRef = useRef(null)
  const [scale, setScale] = useState(1)
  const { groom, bride, inviteLine } = WEDDING

  useLayoutEffect(() => {
    const fit = () => {
      const box = boxRef.current
      const content = contentRef.current
      if (!box || !content) return
      const avail = box.clientHeight
      const need = content.offsetHeight
      setScale(need > avail ? Math.max(0.55, avail / need) : 1)
    }
    fit()
    window.addEventListener('resize', fit)
    window.addEventListener('orientationchange', fit)
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit)
    return () => {
      window.removeEventListener('resize', fit)
      window.removeEventListener('orientationchange', fit)
    }
  }, [])

  const go = !!start
  const scrollNext = () => document.getElementById('save-the-date')?.scrollIntoView({ behavior: 'smooth', block: 'start' })

  return (
    <Section id="home" className="h-screen-s flex items-center justify-center overflow-hidden">
      <style>{`
        .hero-letter { opacity: 0; transform: translate3d(0, .25em, 0); filter: blur(6px);
          transition: opacity .55s ease, transform .55s cubic-bezier(.2,.7,.2,1), filter .55s ease; }
        .hero-go .hero-letter { opacity: 1; transform: none; filter: blur(0); }
        .hero-fade { opacity: 0; transform: translate3d(0, 10px, 0); filter: blur(5px);
          transition: opacity .9s ease, transform .9s cubic-bezier(.2,.7,.2,1), filter .9s ease; }
        .hero-go .hero-fade { opacity: 1; transform: none; filter: blur(0); }
      `}</style>

      {/* Arch with the blurred, slowly zooming photo */}
      <div
        className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
        style={{ width: 'min(88%, 420px, calc(var(--svh) * 88 * 0.62))', height: 'min(calc(var(--svh) * 88), calc(min(88vw, 420px) * 1.78))' }}
      >
        <div
          className="absolute overflow-hidden"
          style={{ inset: '5.5% 5.5% 2.6% 5.5%', borderRadius: '50% 50% 0 0 / 24% 24% 0 0' }}
        >
          <img
            src={photoBlur(WEDDING.photos[0])}
            alt=""
            className="anim-slow-zoom absolute inset-0 h-full w-full object-cover will-transform"
          />
          <div
            className="absolute inset-0"
            style={{ background: 'linear-gradient(180deg, rgba(251,246,238,.62) 0%, rgba(251,246,238,.72) 40%, rgba(251,246,238,.8) 75%, rgba(251,246,238,.92) 100%)' }}
          />
        </div>
        <img src={art('arch_frame')} alt="" className="pointer-events-none absolute inset-0 h-full w-full" />

        {/* content area inside the arch */}
        <div ref={boxRef} className="absolute flex items-center justify-center" style={{ inset: '13% 8% 5% 8%' }}>
          <div
            ref={contentRef}
            className={`flex w-full flex-col items-center text-center ${go ? 'hero-go' : ''}`}
            style={{ transform: `scale(${scale})`, transformOrigin: 'center center' }}
          >
            <Fade at={T.medallion} go={go}>
              <img src={art('ganesh_medallion')} alt="Shri Ganesh" className="anim-breathe mx-auto h-auto w-[clamp(64px,22vw,92px)]" />
            </Fade>
            <Fade at={T.together} go={go} className="eyebrow mt-4 whitespace-nowrap !tracking-[0.2em]" as="p">
              Together with their families
            </Fade>
            <h1 className="mt-3 font-display font-semibold leading-[1.05] text-wine" style={{ fontSize: 'clamp(38px, 12.5vw, 56px)' }}>
              <Typed text={groom.name} start={T.groom} go={go} />
            </h1>
            <Fade at={T.sonOf} go={go} className="small-text mt-1.5 max-w-[19rem] leading-snug" as="p">
              <span className="text-[11px] uppercase tracking-[0.18em] text-gold-deep">Son of</span><br />{groom.parents}
            </Fade>
            <Fade at={T.amp} go={go} className="gold-text my-1.5 font-display italic leading-none" as="p">
              <span style={{ fontSize: 'clamp(30px, 9vw, 40px)' }}>&amp;</span>
            </Fade>
            <h1 className="font-display font-semibold leading-[1.05] text-wine" style={{ fontSize: 'clamp(38px, 12.5vw, 56px)' }}>
              <Typed text={bride.name} start={T.bride} go={go} />
            </h1>
            <Fade at={T.daughterOf} go={go} className="small-text mt-1.5 max-w-[19rem] leading-snug" as="p">
              <span className="text-[11px] uppercase tracking-[0.18em] text-gold-deep">Daughter of</span><br />{bride.parents}
            </Fade>
            <Fade at={T.invite} go={go} className="mt-4 max-w-[16rem] font-display italic leading-snug text-ink" as="p">
              <span style={{ fontSize: 'clamp(15px, 4.4vw, 18px)' }}>{inviteLine}</span>
            </Fade>
            <Fade at={T.arrow} go={go} className="mt-5">
              <button type="button" onClick={scrollNext} className="flex flex-col items-center gap-1 px-4 py-1 text-gold-deep" aria-label="Scroll down">
                <span className="font-sans text-[10px] font-semibold uppercase tracking-[0.3em]">Scroll</span>
                <svg className="anim-bounce-down" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M6 9l6 6 6-6" />
                  <path d="M6 4l6 6 6-6" opacity=".45" />
                </svg>
              </button>
            </Fade>
          </div>
        </div>
      </div>
    </Section>
  )
}
