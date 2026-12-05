import { Fragment, lazy, useEffect, useRef } from 'react'
import { MotionConfig } from 'framer-motion'
import { InviteProvider, useInvite } from './lib/invite.jsx'
import FxCanvas from './components/FxCanvas.jsx'
import SectionBoundary from './components/SectionBoundary.jsx'
import Seam from './components/Seam.jsx'

/* Page order. Each section is its own file in src/sections/ with its own CSS. */
const SECTIONS = [
  ['hero', lazy(() => import('./sections/Hero.jsx'))],
  ['invitation', lazy(() => import('./sections/Invitation.jsx'))],
  ['couple', lazy(() => import('./sections/Couple.jsx'))],
  ['family', lazy(() => import('./sections/Family.jsx'))],
  ['countdown', lazy(() => import('./sections/Countdown.jsx'))],
  ['itinerary', lazy(() => import('./sections/Itinerary.jsx'))],
  ['devdarshan', lazy(() => import('./sections/DevDarshan.jsx'))],
  ['haldi', lazy(() => import('./sections/Haldi.jsx'))],
  ['mehendi', lazy(() => import('./sections/Mehendi.jsx'))],
  ['sangeet', lazy(() => import('./sections/Sangeet.jsx'))],
  ['ring', lazy(() => import('./sections/Ring.jsx'))],
  ['baraat', lazy(() => import('./sections/Baraat.jsx'))],
  ['phere', lazy(() => import('./sections/Phere.jsx'))],
  ['reception', lazy(() => import('./sections/Reception.jsx'))],
  ['venue', lazy(() => import('./sections/Venue.jsx'))],
  ['rsvp', lazy(() => import('./sections/Rsvp.jsx'))],
  ['closing', lazy(() => import('./sections/Closing.jsx'))],
]

/* Sections whose top edge meets a clashing background get a gold ornamental seam above them. */
const SEAM_BEFORE = new Set(['invitation', 'sangeet', 'phere', 'reception', 'venue'])

const Envelope = lazy(() => import('./sections/Envelope.jsx'))
const Chrome = lazy(() => import('./components/Chrome.jsx')) // music button, section dock, scroll progress

/* Marks sections that are well outside the viewport with .is-offscreen, which pauses all of
   their CSS loops (rule in base.css). Lazy sections are picked up as they mount. */
function usePauseOffscreen(ref) {
  useEffect(() => {
    const main = ref.current
    if (!main || !('IntersectionObserver' in window)) return
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.target.classList.toggle('is-offscreen', !e.isIntersecting)),
      { rootMargin: '25% 0px' },
    )
    const seen = new WeakSet()
    const scan = () => main.querySelectorAll(':scope > .sec').forEach((el) => { if (!seen.has(el)) { seen.add(el); io.observe(el) } })
    scan()
    const mo = new MutationObserver(scan)
    mo.observe(main, { childList: true })
    return () => { io.disconnect(); mo.disconnect() }
  }, [ref])
}

/* While the envelope is still sealed, the page behind it is inert (no Tab / screen-reader access).
   React 18 has no `inert` prop type, so pass it as an empty-string attribute. */
function InviteMain() {
  const { opened } = useInvite()
  const ref = useRef(null)
  usePauseOffscreen(ref)
  return (
    <main id="invite" ref={ref} inert={opened ? undefined : ''}>
      {SECTIONS.map(([id, Sec]) => (
        <Fragment key={id}>
          {SEAM_BEFORE.has(id) && <Seam />}
          <SectionBoundary id={id}><Sec /></SectionBoundary>
        </Fragment>
      ))}
    </main>
  )
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <InviteProvider>
        <SectionBoundary id="envelope"><Envelope /></SectionBoundary>
        <InviteMain />
        <SectionBoundary id="chrome"><Chrome /></SectionBoundary>
        <FxCanvas />
      </InviteProvider>
    </MotionConfig>
  )
}
