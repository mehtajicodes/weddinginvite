import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useDragControls, useScroll, useSpring } from 'framer-motion'
import { useInvite } from '../lib/invite.jsx'
import { fx } from '../lib/fx.js'
import './Chrome.css'

/* ─────────────────────────────────────────────────────────────────────────────
   GLOBAL CHROME — scroll progress bar, synthesised music player, section dock.
   The audio engine is mounted from the start (so the envelope tap can start it);
   the visible UI only appears once the invitation is opened.
   ───────────────────────────────────────────────────────────────────────────── */

const SECTIONS = [
  ['hero', 'Home'],
  ['invitation', 'Invitation'],
  ['couple', 'The Couple'],
  ['family', 'Family'],
  ['countdown', 'Save the Date'],
  ['itinerary', 'Festivities'],
  ['devdarshan', 'Dev Darshan'],
  ['haldi', 'Haldi'],
  ['mehendi', 'Mehendi'],
  ['sangeet', 'Sangeet'],
  ['ring', 'Ring Ceremony'],
  ['baraat', 'Baraat'],
  ['phere', 'Mangal Phere'],
  ['reception', 'Reception'],
  ['venue', 'Venue'],
  ['rsvp', 'RSVP'],
  ['closing', 'Blessings'],
]
const LABEL = Object.fromEntries(SECTIONS)

/* ── Music: Raag Bhupali-flavoured loop, fully synthesised ───────────────────
   tanpura drone (Pa–Sa–Sa–sa) + bansuri-like melody with meend (glides)
   + soft tabla pulse, through a generated reverb and a feedback delay.        */
const SA = 146.83 // D3
const BEAT = 0.68 // seconds
// Bhupali swaras as ratios of Sa:  S R G P D  (komal-free pentatonic)
const SW = { S: 1, R: 9 / 8, G: 5 / 4, P: 3 / 2, D: 5 / 3 }
const note = (sw, oct = 0) => SA * 4 * SW[sw] * 2 ** oct // melody sits two octaves above the drone Sa
// phrases: [swara, octave, beats]; '-' = rest
const PHRASES = [
  [['G', 0, 1], ['R', 0, 0.5], ['S', 0, 0.5], ['D', -1, 1], ['S', 0, 1.5], ['-', 0, 1.5]],
  [['S', 0, 0.5], ['R', 0, 0.5], ['G', 0, 1], ['P', 0, 1], ['G', 0, 0.5], ['R', 0, 0.5], ['G', 0, 2], ['-', 0, 2]],
  [['G', 0, 0.5], ['P', 0, 0.5], ['D', 0, 1], ['S', 1, 1.5], ['D', 0, 0.5], ['P', 0, 1], ['G', 0, 1.5], ['-', 0, 2]],
  [['P', 0, 1], ['G', 0, 0.5], ['R', 0, 0.5], ['S', 0, 1], ['R', 0, 0.5], ['D', -1, 0.5], ['S', 0, 2.5], ['-', 0, 2.5]],
  [['D', 0, 0.5], ['S', 1, 0.5], ['R', 1, 1], ['S', 1, 0.5], ['D', 0, 0.5], ['P', 0, 1.5], ['-', 0, 1], ['G', 0, 1], ['R', 0, 0.5], ['S', 0, 2], ['-', 0, 2.5]],
]
// tabla theka (8 beats, keherwa-ish): [beat, kind]  b = bayan (bass), d = dayan (tonal), k = closed tap
const THEKA = [[0, 'b'], [0, 'd'], [1, 'k'], [2, 'd'], [3, 'k'], [4, 'k'], [4.5, 'd'], [5, 'k'], [6, 'b'], [6, 'd'], [7, 'k']]

function createEngine() {
  const AC = window.AudioContext || window.webkitAudioContext
  if (!AC) return null
  const ctx = new AC()
  const master = ctx.createGain()
  master.gain.value = 0
  const comp = ctx.createDynamicsCompressor()
  comp.threshold.value = -18
  comp.ratio.value = 3
  master.connect(comp).connect(ctx.destination)

  // reverb (generated impulse)
  const verb = ctx.createConvolver()
  const len = ctx.sampleRate * 3.2
  const ir = ctx.createBuffer(2, len, ctx.sampleRate)
  for (let c = 0; c < 2; c++) {
    const d = ir.getChannelData(c)
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 2.6
  }
  verb.buffer = ir
  const verbIn = ctx.createGain()
  verbIn.gain.value = 0.5
  verbIn.connect(verb).connect(master)

  // feedback delay for the flute
  const delay = ctx.createDelay(2)
  delay.delayTime.value = BEAT * 0.75
  const fb = ctx.createGain()
  fb.gain.value = 0.28
  const dLp = ctx.createBiquadFilter()
  dLp.type = 'lowpass'
  dLp.frequency.value = 2200
  delay.connect(dLp).connect(fb).connect(delay)
  const delayOut = ctx.createGain()
  delayOut.gain.value = 0.35
  dLp.connect(delayOut).connect(master)
  delayOut.connect(verbIn)

  // shared noise buffer
  const noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate)
  const nd = noise.getChannelData(0)
  for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1

  // each play() gets its own session bus, so notes already scheduled ahead can be
  // silenced and disconnected cleanly on stop()
  let S = null
  const newSession = () => {
    const dry = ctx.createGain()
    const wet = ctx.createGain()
    const dly = ctx.createGain()
    dry.connect(master)
    wet.connect(verbIn)
    dly.connect(delay)
    return { dry, wet, dly }
  }
  const out = (node, dry = 1, wet = 0.4) => {
    const g = ctx.createGain()
    g.gain.value = dry
    node.connect(g).connect(S.dry)
    const w = ctx.createGain()
    w.gain.value = wet
    node.connect(w).connect(S.wet)
  }

  // tanpura pluck: rich saw partials, closing lowpass, long decay + slight "jawari" buzz
  function pluck(freq, t, vol = 0.07) {
    const g = ctx.createGain()
    g.gain.setValueAtTime(0, t)
    g.gain.linearRampToValueAtTime(vol, t + 0.03)
    g.gain.exponentialRampToValueAtTime(vol * 0.35, t + 1.6)
    g.gain.exponentialRampToValueAtTime(0.0001, t + 4.6)
    const lp = ctx.createBiquadFilter()
    lp.type = 'lowpass'
    lp.Q.value = 3
    lp.frequency.setValueAtTime(2600, t)
    lp.frequency.exponentialRampToValueAtTime(700, t + 3)
    ;[0, 4, -3].forEach((det) => {
      const o = ctx.createOscillator()
      o.type = 'sawtooth'
      o.frequency.value = freq
      o.detune.value = det
      o.connect(lp)
      o.start(t)
      o.stop(t + 4.7)
    })
    lp.connect(g)
    out(g, 0.8, 0.6)
  }

  // bansuri voice: sine + soft triangle, delayed vibrato, breath noise, meend between notes
  function phrase(notes, t0) {
    const o = ctx.createOscillator()
    const o2 = ctx.createOscillator()
    o.type = 'sine'
    o2.type = 'triangle'
    const vib = ctx.createOscillator()
    const vibG = ctx.createGain()
    vib.frequency.value = 5.2
    vibG.gain.value = 0
    vib.connect(vibG)
    vibG.connect(o.frequency)
    vibG.connect(o2.frequency)
    const g = ctx.createGain()
    g.gain.value = 0
    const t2 = ctx.createGain()
    t2.gain.value = 0.18
    o.connect(g)
    o2.connect(t2).connect(g)
    const lp = ctx.createBiquadFilter()
    lp.type = 'lowpass'
    lp.frequency.value = 3200
    g.connect(lp)
    // breath
    const n = ctx.createBufferSource()
    n.buffer = noise
    n.loop = true
    const bp = ctx.createBiquadFilter()
    bp.type = 'bandpass'
    bp.Q.value = 1.2
    const nG = ctx.createGain()
    nG.gain.value = 0
    n.connect(bp).connect(nG).connect(lp)
    out(lp, 0.9, 0.7)
    lp.connect(S.dly)

    let t = t0
    let first = true
    for (const [sw, oc, beats] of notes) {
      const dur = beats * BEAT
      if (sw === '-') {
        g.gain.setTargetAtTime(0, t, 0.12)
        nG.gain.setTargetAtTime(0, t, 0.1)
        vibG.gain.setTargetAtTime(0, t, 0.1)
        t += dur
        first = true
        continue
      }
      const f = note(sw, oc)
      if (first) {
        o.frequency.setValueAtTime(f * 0.985, t)
        o2.frequency.setValueAtTime(f * 2 * 0.985, t)
        o.frequency.setTargetAtTime(f, t, 0.05)
        o2.frequency.setTargetAtTime(f * 2, t, 0.05)
        g.gain.setTargetAtTime(0.09, t, 0.06)
      } else {
        // meend: glide into the new swara
        o.frequency.setTargetAtTime(f, t, 0.045)
        o2.frequency.setTargetAtTime(f * 2, t, 0.045)
        g.gain.setTargetAtTime(0.075, t, 0.02)
        g.gain.setTargetAtTime(0.09, t + 0.05, 0.08)
      }
      bp.frequency.setValueAtTime(f * 2, t)
      nG.gain.setTargetAtTime(first ? 0.02 : 0.008, t, 0.03)
      nG.gain.setTargetAtTime(0.005, t + 0.12, 0.1)
      vibG.gain.setValueAtTime(0, t)
      if (dur > 0.5) vibG.gain.setTargetAtTime(f * 0.006, t + 0.25, 0.2)
      first = false
      t += dur
    }
    g.gain.setTargetAtTime(0, t, 0.15)
    nG.gain.setTargetAtTime(0, t, 0.1)
    ;[o, o2, vib, n].forEach((s) => { s.start(t0); s.stop(t + 1.2) })
    return t
  }

  function tabla(kind, t) {
    if (kind === 'b') {
      const o = ctx.createOscillator()
      const g = ctx.createGain()
      o.type = 'sine'
      o.frequency.setValueAtTime(110, t)
      o.frequency.exponentialRampToValueAtTime(62, t + 0.35)
      g.gain.setValueAtTime(0.0001, t)
      g.gain.exponentialRampToValueAtTime(0.22, t + 0.01)
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.55)
      o.connect(g)
      out(g, 1, 0.15)
      o.start(t)
      o.stop(t + 0.6)
    } else if (kind === 'd') {
      const o = ctx.createOscillator()
      const g = ctx.createGain()
      o.type = 'sine'
      o.frequency.value = SA * 2
      g.gain.setValueAtTime(0.0001, t)
      g.gain.exponentialRampToValueAtTime(0.09, t + 0.005)
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.42)
      o.connect(g)
      out(g, 1, 0.25)
      o.start(t)
      o.stop(t + 0.45)
      const o3 = ctx.createOscillator()
      const g3 = ctx.createGain()
      o3.frequency.value = SA * 2 * 2.76
      g3.gain.setValueAtTime(0.03, t)
      g3.gain.exponentialRampToValueAtTime(0.0001, t + 0.12)
      o3.connect(g3)
      out(g3, 1, 0.2)
      o3.start(t)
      o3.stop(t + 0.15)
    } else {
      const n = ctx.createBufferSource()
      n.buffer = noise
      const bp = ctx.createBiquadFilter()
      bp.type = 'bandpass'
      bp.frequency.value = 1800
      bp.Q.value = 2
      const g = ctx.createGain()
      g.gain.setValueAtTime(0.05, t)
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.07)
      n.connect(bp).connect(g)
      out(g, 1, 0.1)
      n.start(t, Math.random() * 0.5)
      n.stop(t + 0.08)
    }
  }

  // continuous soft pad under the drone so it never feels empty
  let pad = null
  function startPad(t) {
    const g = ctx.createGain()
    g.gain.setValueAtTime(0, t)
    g.gain.linearRampToValueAtTime(0.03, t + 4)
    const lp = ctx.createBiquadFilter()
    lp.type = 'lowpass'
    lp.frequency.value = 600
    const oscs = [SA, SA * 1.5, SA * 2].map((f, i) => {
      const o = ctx.createOscillator()
      o.type = i === 1 ? 'sine' : 'triangle'
      o.frequency.value = f
      o.detune.value = i * 3 - 3
      o.connect(lp)
      o.start(t)
      return o
    })
    lp.connect(g)
    out(g, 1, 0.5)
    pad = { g, oscs }
  }
  function stopPad(t) {
    if (!pad) return
    pad.g.gain.setTargetAtTime(0, t, 0.4)
    pad.oscs.forEach((o) => o.stop(t + 2.5))
    pad = null
  }

  // look-ahead scheduler
  let timer = 0
  let next = { pluck: 0, bar: 0, melody: 0 }
  let pIdx = 0
  let tIdx = 0
  let cycle = 0
  const TANPURA = [SA * 0.75, SA, SA, SA / 2]
  function schedule() {
    if (!S) return
    const horizon = ctx.currentTime + 0.6
    while (next.pluck < horizon) {
      pluck(TANPURA[pIdx % 4], next.pluck, pIdx % 4 === 3 ? 0.08 : 0.06)
      next.pluck += pIdx % 4 === 3 ? BEAT * 2 : BEAT * 1.5
      pIdx++
    }
    for (;;) {
      const [b, k] = THEKA[tIdx]
      const at = next.bar + b * BEAT
      if (at > horizon) break
      tabla(k, at)
      tIdx++
      if (tIdx === THEKA.length) { tIdx = 0; next.bar += 8 * BEAT }
    }
    if (next.melody < horizon) {
      const ph = PHRASES[cycle % PHRASES.length]
      next.melody = phrase(ph, next.melody)
      cycle++
      // let the drone breathe alone every few phrases
      if (cycle % 5 === 0) next.melody += BEAT * 6
    }
  }

  let playing = false
  let suspendT = 0
  return {
    ctx,
    async play() {
      if (playing) return
      playing = true
      clearTimeout(suspendT)
      if (ctx.state !== 'running') await ctx.resume().catch(() => {})
      // stop() (or close) may have been called while we were waiting for resume()
      if (!playing || ctx.state === 'closed') return
      const t = ctx.currentTime + 0.08
      master.gain.cancelScheduledValues(t)
      master.gain.setValueAtTime(master.gain.value, t)
      master.gain.linearRampToValueAtTime(0.55, t + 3)
      S = newSession()
      next = { pluck: t, bar: t + BEAT * 8, melody: t + BEAT * 4 }
      pIdx = 0
      tIdx = 0
      startPad(t)
      schedule()
      timer = setInterval(schedule, 150)
    },
    stop() {
      if (!playing) return
      playing = false
      clearInterval(timer)
      const t = ctx.currentTime
      master.gain.cancelScheduledValues(t)
      master.gain.setValueAtTime(master.gain.value, t)
      master.gain.linearRampToValueAtTime(0, t + 1.2)
      stopPad(t)
      const old = S
      S = null
      if (old) {
        Object.values(old).forEach((g) => g.gain.setTargetAtTime(0, t, 0.3))
        setTimeout(() => Object.values(old).forEach((g) => g.disconnect()), 1600)
      }
      clearTimeout(suspendT)
      suspendT = setTimeout(() => { if (!playing && ctx.state === 'running') ctx.suspend().catch(() => {}) }, 1500)
    },
    close() {
      playing = false
      clearInterval(timer)
      clearTimeout(suspendT)
      ctx.close().catch(() => {})
    },
    get playing() { return playing },
  }
}

function useMusic(musicOn) {
  const eng = useRef(null)
  const want = useRef(musicOn)
  want.current = musicOn

  useEffect(() => {
    if (musicOn && !eng.current) eng.current = createEngine()
    const e = eng.current
    if (!e) return
    if (musicOn && !document.hidden) e.play()
    else e.stop()
  }, [musicOn])

  useEffect(() => {
    const vis = () => {
      const e = eng.current
      if (!e) return
      if (document.hidden) e.stop()
      else if (want.current) e.play()
    }
    document.addEventListener('visibilitychange', vis)
    return () => document.removeEventListener('visibilitychange', vis)
  }, [])

  useEffect(() => () => { eng.current?.close(); eng.current = null }, [])
}

/* ── Active section tracking ──────────────────────────────────────────────── */
function useActiveSection(enabled) {
  const [active, setActive] = useState('hero')
  useEffect(() => {
    if (!enabled) return
    const seen = new Set()
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(e.target.id)
      },
      { rootMargin: '-45% 0px -54% 0px' },
    )
    const scan = () => {
      for (const [id] of SECTIONS) {
        const el = document.getElementById(id)
        if (el && !seen.has(el)) { seen.add(el); io.observe(el) }
      }
    }
    scan()
    const main = document.getElementById('invite')
    const mo = new MutationObserver(scan)
    if (main) mo.observe(main, { childList: true, subtree: true })
    return () => { io.disconnect(); mo.disconnect() }
  }, [enabled])
  return active
}

/* Tuck the dock away while the guest is reading downwards; bring it back when they
   scroll up, pause, or reach the very top / bottom. */
function useDockHidden() {
  const [hidden, setHidden] = useState(false)
  useEffect(() => {
    let last = window.scrollY
    let raf = 0
    let idle = 0
    const check = () => {
      raf = 0
      const y = window.scrollY
      const dy = y - last
      last = y
      const atEdge = y < 80 || window.innerHeight + y > document.documentElement.scrollHeight - 80
      if (atEdge || dy < -6) setHidden(false)
      else if (dy > 6) setHidden(true)
      clearTimeout(idle)
      idle = setTimeout(() => setHidden(false), 1400)
    }
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(check) }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => { window.removeEventListener('scroll', onScroll); cancelAnimationFrame(raf); clearTimeout(idle) }
  }, [])
  return hidden
}

/* ── UI pieces ────────────────────────────────────────────────────────────── */
function Progress() {
  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 28, restDelta: 0.001 })
  return (
    <div className="chrome__progress" aria-hidden="true">
      <motion.div className="chrome__progress-bar" style={{ scaleX }} />
    </div>
  )
}

function MusicButton({ on, toggle }) {
  return (
    <motion.button
      type="button"
      className={`chrome__music${on ? ' is-on' : ''}`}
      onClick={toggle}
      aria-pressed={on}
      aria-label={on ? 'Pause music' : 'Play music'}
      initial={{ opacity: 0, scale: 0.4, rotate: -90 }}
      animate={{ opacity: 1, scale: 1, rotate: 0 }}
      transition={{ type: 'spring', stiffness: 200, damping: 16, delay: 0.6 }}
      whileTap={{ scale: 0.9 }}
    >
      <span className="chrome__music-ring" aria-hidden="true" />
      <motion.svg
        className="chrome__disc"
        viewBox="0 0 100 100"
        aria-hidden="true"
        animate={{ rotate: on ? 360 : 0 }}
        transition={on ? { duration: 9, repeat: Infinity, ease: 'linear' } : { duration: 0.8, ease: 'easeOut' }}
      >
        <circle cx="50" cy="50" r="48" fill="#3f0712" />
        <circle cx="50" cy="50" r="44" fill="none" stroke="#d4a24c" strokeOpacity=".35" strokeWidth=".6" />
        <circle cx="50" cy="50" r="38" fill="none" stroke="#d4a24c" strokeOpacity=".25" strokeWidth=".6" />
        <circle cx="50" cy="50" r="32" fill="none" stroke="#d4a24c" strokeOpacity=".2" strokeWidth=".6" />
        {Array.from({ length: 12 }).map((_, i) => (
          <path key={i} d="M50 9c4 6 4 12 0 17-4-5-4-11 0-17z" fill="#d4a24c" fillOpacity=".55" transform={`rotate(${i * 30} 50 50)`} />
        ))}
        <circle cx="50" cy="50" r="17" fill="url(#chrome-label)" />
        <circle cx="50" cy="50" r="3" fill="#3f0712" />
        <defs>
          <radialGradient id="chrome-label" cx="40%" cy="35%" r="70%">
            <stop offset="0" stopColor="#f8e7b4" />
            <stop offset=".6" stopColor="#d4a24c" />
            <stop offset="1" stopColor="#9c7330" />
          </radialGradient>
        </defs>
      </motion.svg>
      <span className={`chrome__eq${on ? ' is-on' : ''}`} aria-hidden="true">
        <i /><i /><i /><i />
      </span>
      {!on && (
        <svg className="chrome__muted" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M9 18V6l10-2v12" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="7" cy="18" r="2.4" fill="currentColor" />
          <circle cx="17" cy="16" r="2.4" fill="currentColor" />
        </svg>
      )}
    </motion.button>
  )
}

function Dock({ active }) {
  const [open, setOpen] = useState(false)
  const viaKeyboard = useRef(false)
  const sheetRef = useRef(null)
  const pillRef = useRef(null)
  const drag = useDragControls()
  const hidden = useDockHidden()
  const tucked = open || hidden
  const idx = Math.max(0, SECTIONS.findIndex(([id]) => id === active))

  const go = useCallback((id) => {
    setOpen(false)
    const el = document.getElementById(id)
    if (el) requestAnimationFrame(() => el.scrollIntoView({ behavior: 'smooth', block: 'start' }))
  }, [])

  useEffect(() => {
    if (!open) return
    const onKey = (e) => {
      if (e.key === 'Escape') { setOpen(false); pillRef.current?.focus(); return }
      // keep keyboard focus inside the modal sheet
      if (e.key === 'Tab' && sheetRef.current) {
        const f = [...sheetRef.current.querySelectorAll('button')]
        if (!f.length) return
        const first = f[0]
        const last = f[f.length - 1]
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus() }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus() }
        else if (!sheetRef.current.contains(document.activeElement)) { e.preventDefault(); first.focus() }
      }
    }
    window.addEventListener('keydown', onKey)
    const t = setTimeout(() => {
      const s = sheetRef.current
      if (!s) return
      const target = (viaKeyboard.current && s.querySelector('.is-current')) || s.querySelector('.chrome__list button')
      // keyboard users land on the current item; pointer users get focus without a visible ring
      target?.focus({ preventScroll: true, focusVisible: viaKeyboard.current })
    }, 120)
    return () => { window.removeEventListener('keydown', onKey); clearTimeout(t) }
  }, [open])

  return (
    <>
      <motion.button
        ref={pillRef}
        type="button"
        className="chrome__pill"
        onClick={(e) => { viaKeyboard.current = e.detail === 0; setOpen(true) }}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={`Sections menu, current: ${LABEL[active] || 'Home'}`}
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: tucked ? 0 : 1, y: tucked ? 24 : 0 }}
        transition={{ duration: tucked ? 0.3 : 0.5, ease: [0.22, 1, 0.36, 1] }}
        style={{ pointerEvents: tucked ? 'none' : 'auto' }}
        tabIndex={open ? -1 : 0}
        whileTap={{ scale: 0.95 }}
      >
        <span className="chrome__pill-dots" aria-hidden="true">
          <svg viewBox="0 0 20 20"><path d="M3 5h14M3 10h14M3 15h9" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>
        </span>
        <span className="chrome__pill-label">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
              key={active}
              initial={{ y: 14, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -14, opacity: 0 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            >
              {LABEL[active] || 'Home'}
            </motion.span>
          </AnimatePresence>
        </span>
        <span className="chrome__pill-count" aria-hidden="true">
          {String(idx + 1).padStart(2, '0')}<small>/{SECTIONS.length}</small>
        </span>
      </motion.button>

      <AnimatePresence>
        {open && (
          <>
            <motion.div
              key="scrim"
              className="chrome__scrim"
              onClick={() => setOpen(false)}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
            />
            <motion.nav
              key="sheet"
              ref={sheetRef}
              className="chrome__sheet"
              role="dialog"
              aria-modal="true"
              aria-label="Jump to a section"
              initial={{ y: '105%' }}
              animate={{ y: 0 }}
              exit={{ y: '105%' }}
              transition={{ type: 'spring', stiffness: 260, damping: 30 }}
              drag="y"
              dragControls={drag}
              dragListener={false}
              dragConstraints={{ top: 0, bottom: 0 }}
              dragElastic={{ top: 0, bottom: 0.6 }}
              onDragEnd={(_, i) => { if (i.offset.y > 90 || i.velocity.y > 500) setOpen(false) }}
            >
              {/* drag handle: only the top of the sheet starts a drag, so the list can still scroll */}
              <div className="chrome__drag" onPointerDown={(e) => drag.start(e)} aria-hidden="true">
                <span className="chrome__grab" />
              </div>
              <header className="chrome__sheet-head" onPointerDown={(e) => drag.start(e)}>
                <span className="chrome__sheet-hindi" lang="hi">॥ शुभ विवाह ॥</span>
                <span className="chrome__sheet-title">Celebrations</span>
              </header>
              <motion.ul
                className="chrome__list"
                initial="hidden"
                animate="show"
                variants={{ hidden: {}, show: { transition: { staggerChildren: 0.025, delayChildren: 0.08 } } }}
              >
                {SECTIONS.map(([id, label], i) => (
                  <motion.li key={id} variants={{ hidden: { opacity: 0, y: 14 }, show: { opacity: 1, y: 0 } }}>
                    <button
                      type="button"
                      className={id === active ? 'is-current' : ''}
                      aria-current={id === active ? 'true' : undefined}
                      onClick={() => go(id)}
                    >
                      <span className="chrome__num">{String(i + 1).padStart(2, '0')}</span>
                      <span className="chrome__lbl">{label}</span>
                    </button>
                  </motion.li>
                ))}
              </motion.ul>
              <button type="button" className="chrome__close" onClick={() => { setOpen(false); pillRef.current?.focus() }}>
                Close
              </button>
            </motion.nav>
          </>
        )}
      </AnimatePresence>
    </>
  )
}

export default function Chrome() {
  const { opened, musicOn, setMusicOn } = useInvite()
  useMusic(musicOn)
  const active = useActiveSection(opened)

  useEffect(() => {
    if (!opened) return
    const t = setTimeout(() => fx.ambient(true), 1200)
    return () => { clearTimeout(t); fx.ambient(false) }
  }, [opened])

  if (!opened) return null
  return (
    <div className="chrome">
      <Progress />
      <Dock active={active} />
      <MusicButton on={musicOn} toggle={() => setMusicOn(!musicOn)} />
    </div>
  )
}
