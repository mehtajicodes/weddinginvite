import { useAssets } from '../lib/assets'
import { WEDDING } from '../data/wedding'
import Section from '../components/Section'
import Reveal from '../components/Reveal'
import Carousel3D from '../components/Carousel3D'

const ICON_ANIM = {
  matapujan: 'fest-glow 2.6s ease-in-out infinite',
  haldi: 'fest-float 3s ease-in-out infinite',
  mehendi: 'fest-wave 2.4s ease-in-out infinite',
  sangeet: 'fest-beat .9s ease-in-out infinite',
  pheras: 'fest-flicker 1.2s ease-in-out infinite',
}

const Ico = {
  cal: <path d="M4 6h16v14H4zM8 3v4M16 3v4M4 10h16" />,
  clock: <><circle cx="12" cy="12" r="8.5" /><path d="M12 7.5V12l3 2" /></>,
  pin: <><path d="M12 21s-6.5-6-6.5-11a6.5 6.5 0 0113 0c0 5-6.5 11-6.5 11z" /><circle cx="12" cy="10" r="2.3" /></>,
}
function Row({ icon, children }) {
  return (
    <div className="flex items-start gap-2.5 text-left">
      <svg className="mt-[2px] shrink-0 text-gold-deep" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{Ico[icon]}</svg>
      <span className="font-sans text-[13px] leading-snug text-ink">{children}</span>
    </div>
  )
}

function FestCard({ fn, active, art, artBlur }) {
  return (
    <article className="relative h-full w-full overflow-hidden rounded-[26px] border border-gold/70 bg-ivory shadow-[0_18px_40px_-18px_rgba(74,18,32,.55)]">
      <img src={artBlur(fn.scene)} alt="" className="absolute inset-0 h-full w-full scale-110 object-cover" />
      <div className="absolute inset-0" style={{ background: 'linear-gradient(180deg, rgba(251,246,238,.05) 0%, rgba(251,246,238,.25) 30%, rgba(251,246,238,.82) 55%, rgba(251,246,238,.95) 100%)' }} />
      <div className="absolute inset-[7px] rounded-[20px] border border-gold/40" />
      <div className="relative flex h-full flex-col items-center px-5 pb-5 pt-6 text-center">
        <div className="relative grid h-[66px] w-[66px] place-items-center rounded-full bg-ivory/95 shadow-[0_6px_16px_-6px_rgba(74,18,32,.45)] ring-1 ring-gold/80">
          <span className="absolute inset-[4px] rounded-full border border-gold/40" />
          <img src={art(fn.icon)} alt="" className="w-[46px]" style={{ animation: active ? ICON_ANIM[fn.id] : 'none' }} />
        </div>
        <h3 className="mt-3 font-display text-[27px] leading-tight text-wine">{fn.name}</h3>
        <img src={art('divider')} alt="" className="mt-1.5 w-[150px]" />
        <div className="mt-auto flex w-full flex-col gap-2.5 rounded-2xl bg-white/55 px-4 py-3.5 ring-1 ring-gold/30">
          <Row icon="cal">{fn.date}</Row>
          <Row icon="clock">{fn.time}</Row>
          <Row icon="pin">{fn.place}</Row>
          <div className="mt-1 flex items-center justify-between gap-2 border-t border-gold/30 pt-2.5">
            <span className="whitespace-nowrap font-sans text-[10px] font-semibold uppercase tracking-[0.12em] text-gold-deep">Dress code</span>
            <span className="flex items-center gap-2">
              <span className="whitespace-nowrap font-sans text-[12px] font-medium text-ink">{fn.dress}</span>
              <span className="relative inline-flex">
                {fn.swatch.map((c, i) => (
                  <span key={i} className="block h-[18px] w-[18px] rounded-full ring-2 ring-white" style={{ background: c, marginLeft: i ? -6 : 0 }} />
                ))}
              </span>
            </span>
          </div>
          <p className="-mt-1 text-right font-sans text-[11px] text-ink-soft">{fn.colorName}</p>
        </div>
      </div>
    </article>
  )
}

export default function Festivities() {
  const { art, artBlur } = useAssets()
  return (
    <Section id="festivities" className="pb-12 pt-14">
      <style>{`
        @keyframes fest-float { 0%,100% { transform: translate3d(0,0,0) } 50% { transform: translate3d(0,-4px,0) } }
        @keyframes fest-wave { 0%,100% { transform: rotate(-8deg) } 50% { transform: rotate(8deg) } }
        @keyframes fest-beat { 0%,100% { transform: scale(1) } 30% { transform: scale(1.12) } 60% { transform: scale(.97) } }
        @keyframes fest-flicker { 0%,100% { transform: scale(1, 1) } 25% { transform: scale(1.04, 1.08) } 50% { transform: scale(.98, .96) } 75% { transform: scale(1.03, 1.05) } }
        @keyframes fest-glow { 0%,100% { transform: scale(1); opacity: .9 } 50% { transform: scale(1.06); opacity: 1 } }
      `}</style>
      <div className="px-5">
        <Reveal as="p" className="eyebrow">Join us for the</Reveal>
        <Reveal as="h2" delay={0.1} className="section-title mt-2">Wedding Festivities</Reveal>
        <Reveal as="p" delay={0.2} className="small-text mx-auto mt-2 max-w-[18rem] text-center">Five days of colour, music and blessings — swipe through each celebration.</Reveal>
      </div>
      <div className="mt-6">
        <Carousel3D
          items={WEDDING.functions}
          ariaLabel="Wedding festivities"
          widthRatio={0.76}
          maxWidth={320}
          aspect={1.42}
          renderItem={(fn, i, active) => <FestCard fn={fn} active={active} art={art} artBlur={artBlur} />}
        />
      </div>
    </Section>
  )
}
