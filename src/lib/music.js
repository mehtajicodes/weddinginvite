// Background music: soft fade-in (Web Audio gain, because iOS ignores audio.volume),
// looping, pause when the tab is hidden, and a tiny pub/sub for the play/pause button.
import { WEDDING } from '../data/wedding'

const TARGET = 0.35 // "softly"
let audio = null
let ctx = null
let gain = null
let wantPlaying = false
const subs = new Set()
const emit = () => subs.forEach((f) => f(music.playing))

function ensureGraph() {
  if (ctx || !audio) return
  const AC = window.AudioContext || window.webkitAudioContext
  if (!AC) return
  try {
    ctx = new AC()
    const src = ctx.createMediaElementSource(audio)
    gain = ctx.createGain()
    gain.gain.value = 0
    src.connect(gain).connect(ctx.destination)
  } catch {
    ctx = null
    gain = null
  }
}

function ramp(to, ms) {
  if (gain && ctx) {
    const t = ctx.currentTime
    gain.gain.cancelScheduledValues(t)
    gain.gain.setValueAtTime(gain.gain.value, t)
    gain.gain.linearRampToValueAtTime(to, t + ms / 1000)
  } else if (audio) {
    const from = audio.volume
    const start = performance.now()
    const step = (now) => {
      const k = Math.min(1, (now - start) / ms)
      try { audio.volume = from + (to - from) * k } catch { /* iOS: read-only */ }
      if (k < 1) requestAnimationFrame(step)
    }
    requestAnimationFrame(step)
  }
}

export const music = {
  /** true when an MP3 is configured (otherwise the UI shows the YouTube "Our song" button). */
  get available() { return !!WEDDING.music.mp3 },
  get playing() { return !!audio && !audio.paused },

  /** Preload the MP3. Resolves when playable, on error, or after a timeout (iOS won't buffer before a tap). */
  load() {
    const src = WEDDING.music.mp3
    if (!src) return Promise.resolve()
    if (audio) return Promise.resolve()
    audio = new Audio()
    audio.loop = true
    audio.preload = 'auto'
    audio.playsInline = true
    audio.src = src
    audio.addEventListener('play', emit)
    audio.addEventListener('pause', emit)
    return new Promise((resolve) => {
      const done = () => resolve()
      audio.addEventListener('canplaythrough', done, { once: true })
      audio.addEventListener('error', done, { once: true })
      setTimeout(done, 4000)
      try { audio.load() } catch { done() }
    })
  },

  /** Call inside the "open the book" tap so mobile browsers allow playback. */
  fadeIn(ms = 2800) {
    if (!audio) return
    wantPlaying = true
    ensureGraph()
    if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {})
    if (!gain) { try { audio.volume = 0 } catch { /* noop */ } }
    const p = audio.play()
    if (p && p.catch) p.catch(() => { wantPlaying = false; emit() })
    ramp(TARGET, ms)
  },

  play() { this.fadeIn(900) },

  pause() {
    if (!audio) return
    wantPlaying = false
    ramp(0, 350)
    setTimeout(() => { if (!wantPlaying) audio.pause() }, 380)
  },

  toggle() { this.playing ? this.pause() : this.play() },

  subscribe(fn) { subs.add(fn); return () => subs.delete(fn) },
}

document.addEventListener('visibilitychange', () => {
  if (!audio) return
  if (document.hidden) { if (!audio.paused) audio.pause() }
  else if (wantPlaying) { audio.play().catch(() => {}) }
})
