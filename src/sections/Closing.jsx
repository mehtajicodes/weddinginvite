import { useAssets } from '../lib/assets'
import { WEDDING } from '../data/wedding'
import Section from '../components/Section'
import Reveal from '../components/Reveal'

export default function Closing() {
  const { art } = useAssets()
  const { closing, groom, bride, date } = WEDDING
  return (
    <Section id="closing" className="relative overflow-hidden px-6 pt-16 text-center" style={{ paddingBottom: 'calc(190px + env(safe-area-inset-bottom))' }}>
      <div className="pointer-events-none absolute left-1/2 top-24 h-72 w-72 -translate-x-1/2 rounded-full" style={{ background: 'radial-gradient(circle, rgba(234,215,168,.45), rgba(234,215,168,0) 70%)' }} />
      <Reveal className="relative">
        <img src={art('ganesh_medallion')} alt="Shri Ganesh" className="anim-breathe mx-auto w-[96px]" />
      </Reveal>
      <Reveal as="p" delay={0.1} className="eyebrow relative mt-5">With the blessings of Ganesh ji</Reveal>
      <Reveal as="h2" delay={0.18} className="relative mx-auto mt-3 max-w-[20rem] font-display leading-tight text-wine" style={{ fontSize: 'clamp(28px, 8.6vw, 36px)' }}>
        {closing.headline}
      </Reveal>
      <Reveal delay={0.26} className="relative"><img src={art('divider')} alt="" className="mx-auto mt-5 w-[180px]" /></Reveal>
      <Reveal as="p" delay={0.32} className="relative mt-5 font-display text-[18px] italic text-ink-soft">{closing.signoff}</Reveal>
      <Reveal as="p" delay={0.38} className="relative mt-1 font-display text-[21px] italic text-wine">{closing.families}</Reveal>
      <Reveal as="p" delay={0.46} className="relative mt-8 font-sans text-[12px] font-semibold uppercase tracking-[0.32em] text-gold-deep">
        {groom.name} &amp; {bride.name}
      </Reveal>
      <Reveal as="p" delay={0.5} className="relative mt-1 font-sans text-[12px] tracking-[0.2em] text-ink-soft">{date.pretty}</Reveal>

      {/* roses blooming along the bottom */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[170px]">
        <img src={art('rose_cluster')} alt="" className="anim-bloom absolute -left-6 bottom-[-18px] w-[190px]" style={{ animationDelay: '.2s' }} />
        <img src={art('rose_cluster')} alt="" className="anim-bloom absolute -right-6 bottom-[-18px] w-[190px]" style={{ animationDelay: '.4s', scale: '-1 1' }} />
        <img src={art('rose_red')} alt="" className="anim-bloom absolute bottom-[-30px] left-1/2 w-[96px] -translate-x-1/2" style={{ animationDelay: '.6s' }} />
      </div>
    </Section>
  )
}
