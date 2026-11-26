import { useRef } from 'react'
import { useAssets } from '../lib/assets'
import { useInView } from '../lib/useInView'
import { WEDDING } from '../data/wedding'
import Section from '../components/Section'
import Reveal from '../components/Reveal'

const SPARKS = [
  { l: '12%', t: '14%', s: 16, d: 0 }, { l: '84%', t: '22%', s: 20, d: 0.7 }, { l: '22%', t: '48%', s: 12, d: 1.3 },
  { l: '78%', t: '56%', s: 14, d: 0.4 }, { l: '50%', t: '8%', s: 18, d: 1.8 }, { l: '9%', t: '78%', s: 14, d: 1 },
  { l: '90%', t: '84%', s: 16, d: 2.2 }, { l: '62%', t: '92%', s: 12, d: 0.2 }, { l: '36%', t: '30%', s: 10, d: 2.6 },
  { l: '68%', t: '36%', s: 11, d: 1.5 },
]

const PATHS = {
  cal: <path d="M4 6h16v14H4zM8 3v4M16 3v4M4 10h16" />,
  clock: <><circle cx="12" cy="12" r="8.5" /><path d="M12 7.5V12l3 2" /></>,
  pin: <><path d="M12 21s-6.5-6-6.5-11a6.5 6.5 0 0113 0c0 5-6.5 11-6.5 11z" /><circle cx="12" cy="10" r="2.3" /></>,
}

function Line({ icon, children }) {
  return (
    <p className="flex items-center justify-center gap-2 font-sans text-[13.5px] text-gold-light">
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#c9a45c" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{PATHS[icon]}</svg>
      {children}
    </p>
  )
}

/** Deep wine card with gold text, twinkling sparkles and flowers blooming in two corners. */
export default function Reception() {
  const { art } = useAssets()
  const cardRef = useRef(null)
  const bloom = useInView(cardRef, { once: true, rootMargin: '0px 0px -15% 0px' })
  const r = WEDDING.reception

  const flower = (key, pos, delay, flip = false, rot = 0) => (
    <div className="pointer-events-none absolute z-10" style={pos}>
      <div className="anim-sway" style={{ animationDuration: '7s', animationDelay: `${-delay * 3}s` }}>
        <img
          src={art(key)}
          alt=""
          className="block w-full"
          style={{
            transform: bloom
              ? `scale(${flip ? -1 : 1}, ${flip ? -1 : 1}) rotate(${rot}deg)`
              : `scale(${flip ? -0.2 : 0.2}, ${flip ? -0.2 : 0.2}) rotate(${rot - 35}deg)`,
            opacity: bloom ? 1 : 0,
            transition: `transform 1.5s cubic-bezier(.2,.8,.2,1) ${delay}s, opacity 1s ease ${delay}s`,
          }}
        />
      </div>
    </div>
  )

  return (
    <Section id="reception" className="px-6 pb-16 pt-16">
      <div ref={cardRef} className="relative mx-auto max-w-[400px]">
        {flower('rose_cluster', { top: -62, right: -50, width: 170 }, 0.1, true)}
        {flower('rose_bud', { top: -44, right: 104, width: 32 }, 0.5, false, -25)}
        {flower('rose_cluster', { bottom: -52, left: -50, width: 176 }, 0.3)}
        {flower('rose_bud', { bottom: 96, left: -16, width: 30 }, 0.75, false, -30)}

        <div
          className="relative overflow-hidden rounded-[30px] px-7 pb-12 pt-14 text-center"
          style={{
            background: 'radial-gradient(120% 70% at 30% 10%, rgba(255,160,180,.16), transparent 60%), linear-gradient(160deg, #4a1220 0%, #6e1f2f 45%, #5a1726 100%)',
            boxShadow: '0 30px 60px -28px rgba(74,18,32,.8)',
          }}
        >
          <div className="pointer-events-none absolute inset-[10px] rounded-[22px] border border-gold/70" />
          <div className="pointer-events-none absolute inset-[15px] rounded-[18px] border border-gold/35" />
          {SPARKS.map((s, i) => (
            <img key={i} src={art('sparkle')} alt="" className="anim-twinkle pointer-events-none absolute" style={{ left: s.l, top: s.t, width: s.s, animationDelay: `${s.d}s` }} />
          ))}
          <Reveal as="p" className="font-sans text-[10px] font-semibold uppercase tracking-[0.2em] text-gold-light/90">You are cordially invited to the</Reveal>
          <Reveal as="h2" delay={0.12} className="gold-text gold-text-shimmer mt-3 font-display font-semibold leading-tight" style={{ fontSize: 'clamp(32px, 10vw, 42px)' }}>
            {r.name}
          </Reveal>
          <Reveal delay={0.2}><img src={art('divider')} alt="" className="mx-auto mt-3 w-[170px]" /></Reveal>
          <Reveal as="p" delay={0.25} className="mt-3 font-display text-[17px] italic text-ivory/90">
            celebrating {WEDDING.groom.name} &amp; {WEDDING.bride.name}
          </Reveal>
          <Reveal delay={0.32} className="mt-6 flex flex-col gap-2.5">
            <Line icon="cal">{r.date}</Line>
            <Line icon="clock">{r.time}</Line>
            <Line icon="pin">{r.place}</Line>
          </Reveal>
          <Reveal delay={0.4} className="mx-auto mt-6 inline-flex flex-wrap items-center justify-center gap-2 rounded-full border border-gold/50 bg-black/10 px-4 py-2">
            <span className="font-sans text-[10px] font-semibold uppercase tracking-[0.22em] text-gold">Dress code</span>
            <span className="font-sans text-[12.5px] text-ivory/90">{r.dress}</span>
          </Reveal>
        </div>
      </div>
    </Section>
  )
}
