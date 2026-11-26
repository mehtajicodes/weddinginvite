import { useCallback, useEffect, useState } from 'react'
import { AssetProvider, useAssets } from './lib/assets'
import { music } from './lib/music'
import { fx } from './lib/fx'
import BookOpening from './sections/BookOpening'
import Hero from './sections/Hero'
import SaveTheDate from './sections/SaveTheDate'
import Festivities from './sections/Festivities'
import OurStory from './sections/OurStory'
import Reception from './sections/Reception'
import Location from './sections/Location'
import Closing from './sections/Closing'
import Decor from './components/Decor'
import FxCanvas from './components/FxCanvas'
import MusicButton from './components/MusicButton'

// Stages: 'cover' (loader → book, tap to open) → 'opening' (cover swings, camera zooms)
//         → 'revealing' (page underneath is live, book overlay fading) → 'open' (overlay gone)
function Invite() {
  const { ready } = useAssets()
  const [stage, setStage] = useState('cover')

  // Lock scrolling until the book has been opened.
  useEffect(() => {
    const lock = stage === 'cover' || stage === 'opening'
    document.documentElement.style.overflow = lock ? 'hidden' : ''
    document.body.style.overflow = lock ? 'hidden' : ''
    if (lock) window.scrollTo(0, 0)
  }, [stage])

  const onOpen = useCallback(() => {
    if (stage !== 'cover') return
    setStage('opening')
    music.fadeIn() // must run inside the tap for mobile autoplay rules
    fx.petalShower({ duration: 4200, count: 70 })
  }, [stage])
  const onReveal = useCallback(() => setStage('revealing'), [])
  const onDone = useCallback(() => setStage('open'), [])

  const live = stage === 'revealing' || stage === 'open'

  return (
    <>
      {ready && (
        <main className="page-paper relative mx-auto w-full max-w-phone overflow-x-clip shadow-[0_0_60px_rgba(110,31,47,0.12)]">
          <Decor active={live} />
          <Hero start={live} />
          <SaveTheDate />
          <Festivities />
          <OurStory />
          <Reception />
          <Location />
          <Closing />
        </main>
      )}
      {stage !== 'open' && (
        <BookOpening stage={stage} onOpen={onOpen} onReveal={onReveal} onDone={onDone} />
      )}
      <FxCanvas />
      {live && <MusicButton />}
    </>
  )
}

export default function App() {
  return (
    <AssetProvider>
      <Invite />
    </AssetProvider>
  )
}
