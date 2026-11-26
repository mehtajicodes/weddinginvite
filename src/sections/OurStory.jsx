import { useAssets } from '../lib/assets'
import { WEDDING } from '../data/wedding'
import Section from '../components/Section'
import Reveal from '../components/Reveal'
import Carousel3D from '../components/Carousel3D'

function PhotoCard({ p, i, active, photo }) {
  const n = WEDDING.photos.length
  return (
    <figure className="relative flex h-full w-full flex-col overflow-hidden rounded-[22px] bg-ivory p-3 pb-0 shadow-[0_18px_40px_-18px_rgba(74,18,32,.55)] ring-1 ring-gold/60">
      <div className="relative flex-1 overflow-hidden rounded-[14px]">
        <img
          src={photo(p)}
          alt={p.caption}
          draggable={false}
          className="absolute inset-0 h-full w-full object-cover"
          style={{ animation: active ? 'story-kb 9s ease-in-out infinite alternate' : 'none' }}
        />
        <div className="pointer-events-none absolute inset-[6px] rounded-[10px] border border-gold-light/70" />
      </div>
      <figcaption className="flex min-h-[76px] flex-col items-center justify-center px-2 py-2 text-center">
        <span className="font-display text-[15px] italic leading-snug text-wine">{p.caption}</span>
        <span className="mt-1 font-sans text-[10px] font-semibold tracking-[0.25em] text-gold-deep">
          {String(i + 1).padStart(2, '0')} / {String(n).padStart(2, '0')}
        </span>
      </figcaption>
    </figure>
  )
}

export default function OurStory() {
  const { photo } = useAssets()
  return (
    <Section id="our-story" className="pb-12 pt-14">
      <style>{`@keyframes story-kb { from { transform: scale(1) } to { transform: scale(1.09) translate3d(-2%, -1%, 0) } }`}</style>
      <div className="px-5">
        <Reveal as="p" className="eyebrow">How it all began</Reveal>
        <Reveal as="h2" delay={0.1} className="section-title mt-2">Our Story</Reveal>
        <Reveal as="p" delay={0.2} className="mx-auto mt-2 max-w-[18rem] text-center font-display text-[16px] italic leading-snug text-ink-soft">
          From a chance meeting in the rain to forever — a few moments we hold close.
        </Reveal>
      </div>
      <div className="mt-6">
        <Carousel3D
          items={WEDDING.photos}
          ariaLabel="Our story photos"
          widthRatio={0.7}
          maxWidth={300}
          aspect={1.5}
          dots
          renderItem={(p, i, active) => <PhotoCard p={p} i={i} active={active} photo={photo} />}
        />
      </div>
    </Section>
  )
}
