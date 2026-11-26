// Preloads EVERYTHING behind the loader and renders all SVG art to bitmaps ONCE.
//   • every art piece (src/art/*) → PNG blob URL at device pixel ratio (capped at 2)
//   • scenes + photos → extra pre-blurred bitmap (blur is baked in, never animated)
//   • fonts (document.fonts) and the MP3 (if configured)
// Components read results through useAssets().
import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { ART } from '../art'
import { WEDDING } from '../data/wedding'
import { music } from './music'

const DPR = Math.min(typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1, 2)
const BLUR_PREFIXES = ['scene_', 'photo_', 'rose_']
const MIN_LOADER_MS = 900

const Ctx = createContext(null)

function svgDataUrl(svg) {
  let s = svg.trim()
  if (!/^<svg[^>]*xmlns=/.test(s)) s = s.replace(/^<svg/, '<svg xmlns="http://www.w3.org/2000/svg"')
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s)
}

function loadImg(src) {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.decoding = 'async'
    img.onload = () => resolve(img)
    img.onerror = reject
    img.src = src
  })
}

function canvasToUrl(canvas) {
  return new Promise((resolve) => {
    if (canvas.toBlob) {
      canvas.toBlob((b) => resolve(b ? URL.createObjectURL(b) : canvas.toDataURL('image/png')), 'image/png')
    } else resolve(canvas.toDataURL('image/png'))
  })
}

async function rasterize({ svg, w, h }) {
  const src = svgDataUrl(svg)
  const img = await loadImg(src)
  const c = document.createElement('canvas')
  c.width = Math.round(w * DPR)
  c.height = Math.round(h * DPR)
  const g = c.getContext('2d')
  g.drawImage(img, 0, 0, c.width, c.height)
  return canvasToUrl(c)
}

// Cheap, Safari-safe blur: downscale hard, then upscale in smooth steps.
async function bakeBlur(src, w, h, strength = 0.05) {
  const img = await loadImg(src)
  const iw = w || img.naturalWidth
  const ih = h || img.naturalHeight
  const sw = Math.max(6, Math.round(iw * strength))
  const sh = Math.max(6, Math.round(ih * strength))
  const small = document.createElement('canvas')
  small.width = sw; small.height = sh
  const sg = small.getContext('2d')
  sg.imageSmoothingQuality = 'high'
  sg.drawImage(img, 0, 0, sw, sh)
  const mid = document.createElement('canvas')
  mid.width = sw * 4; mid.height = sh * 4
  const mg = mid.getContext('2d')
  mg.imageSmoothingQuality = 'high'
  mg.drawImage(small, 0, 0, mid.width, mid.height)
  const out = document.createElement('canvas')
  out.width = Math.min(480, Math.round(iw * 0.6)); out.height = Math.round((out.width * ih) / iw)
  const og = out.getContext('2d')
  og.imageSmoothingQuality = 'high'
  og.drawImage(mid, 0, 0, out.width, out.height)
  return canvasToUrl(out)
}

async function loadFonts() {
  if (!document.fonts || !document.fonts.load) return
  const specs = [
    '400 20px "Playfair Display"', '600 20px "Playfair Display"', '700 20px "Playfair Display"',
    'italic 400 20px "Playfair Display"',
    '400 14px Montserrat', '500 14px Montserrat', '600 14px Montserrat',
  ]
  await Promise.race([
    Promise.all(specs.map((s) => document.fonts.load(s).catch(() => {}))).then(() => document.fonts.ready),
    new Promise((r) => setTimeout(r, 5000)),
  ])
}

export function AssetProvider({ children }) {
  const [state, setState] = useState({ ready: false, progress: 0, urls: {}, blurs: {} })

  useEffect(() => {
    let cancelled = false
    const t0 = performance.now()
    const urls = {}
    const blurs = {}
    const keys = Object.keys(ART)
    const photoSrcs = WEDDING.photos.filter((p) => p.src).map((p) => p.src)
    const total = keys.length + 1 /* fonts */ + 1 /* music */ + photoSrcs.length * 2
    let done = 0
    const tick = () => {
      done++
      if (!cancelled) setState((s) => ({ ...s, progress: Math.min(1, done / total) }))
    }

    const artJobs = keys.map(async (k) => {
      const a = ART[k]
      try {
        urls[k] = await rasterize(a)
      } catch {
        urls[k] = svgDataUrl(a.svg) // fall back to the vector itself
      }
      if (BLUR_PREFIXES.some((p) => k.startsWith(p))) {
        try { blurs[k] = await bakeBlur(urls[k], a.w * DPR, a.h * DPR, k.startsWith('scene_') ? 0.11 : k.startsWith('rose_') ? 0.07 : 0.05) } catch { blurs[k] = urls[k] }
      }
      tick()
    })

    const photoJobs = photoSrcs.map(async (src) => {
      try { const img = await loadImg(src); if (img.decode) await img.decode().catch(() => {}) } catch { /* ignore */ }
      tick()
      try { blurs[src] = await bakeBlur(src) } catch { blurs[src] = src }
      tick()
    })

    Promise.all([
      ...artJobs,
      ...photoJobs,
      loadFonts().then(tick),
      music.load().then(tick),
    ]).then(() => {
      const wait = Math.max(0, MIN_LOADER_MS - (performance.now() - t0))
      setTimeout(() => {
        if (cancelled) return
        if (urls.paper_tile) document.documentElement.style.setProperty('--paper', `url(${urls.paper_tile})`)
        setState({ ready: true, progress: 1, urls, blurs })
      }, wait)
    })
    return () => { cancelled = true }
  }, [])

  const value = useMemo(() => {
    const art = (k) => state.urls[k] || ''
    const artBlur = (k) => state.blurs[k] || state.urls[k] || ''
    return {
      ready: state.ready,
      progress: state.progress,
      /** bitmap URL for an art key from src/art */
      art,
      /** pre-blurred bitmap for scene_* / photo_* keys */
      artBlur,
      /** natural size {w,h} of an art key */
      artSize: (k) => (ART[k] ? { w: ART[k].w, h: ART[k].h } : { w: 0, h: 0 }),
      /** URL for a WEDDING.photos entry (real photo `src` or placeholder `art`) */
      photo: (p) => (p.src ? p.src : art(p.art)),
      /** pre-blurred URL for a WEDDING.photos entry */
      photoBlur: (p) => (p.src ? state.blurs[p.src] || p.src : artBlur(p.art)),
    }
  }, [state])

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useAssets() {
  return useContext(Ctx)
}
