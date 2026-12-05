// Screenshot the running dev server like a real phone (or desktop) and report problems.
//
//   node scripts/shot.mjs <id|all|intro> [--desktop] [--out .shots/x] [--url http://localhost:5173] [--slices 4]
//
//   <id>     a section id (e.g. haldi). Loads /?skip=1, scrolls slowly down through the section
//            (so whileInView animations fire), screenshots one PNG per viewport-height slice.
//   all      every <main> section, 1–2 slices each.
//   intro    loads / (envelope NOT skipped), screenshots the envelope, taps it, then captures frames
//            at 0.4s, 1.2s, 2.2s, 3.5s, 5s after the tap.
//
// Prints: saved files, console errors / page errors, horizontal-overflow offenders.
import puppeteer from 'puppeteer-core'
import { mkdirSync, existsSync } from 'node:fs'
import { join } from 'node:path'

const args = process.argv.slice(2)
const flag = (n, d) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : d }
const target = args.find((a) => !a.startsWith('--') && !['--out', '--url', '--slices'].includes(args[args.indexOf(a) - 1])) || 'all'
const desktop = args.includes('--desktop')
const base = flag('--url', 'http://localhost:5173')
const out = flag('--out', join('.shots', `${target}${desktop ? '-desktop' : ''}`))
const maxSlices = Number(flag('--slices', target === 'all' ? 2 : 5))
mkdirSync(out, { recursive: true })

const CHROME = [
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
].find(existsSync)

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, args: ['--autoplay-policy=no-user-gesture-required', '--no-first-run'] })
const page = await browser.newPage()
if (desktop) await page.setViewport({ width: 1366, height: 820, deviceScaleFactor: 1 })
else await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true })

const logs = []
page.on('console', (m) => (m.type() === 'error' || m.type() === 'warning') && logs.push(`[console.${m.type()}] ${m.text()}`))
page.on('pageerror', (e) => logs.push(`[pageerror] ${e.message}`))
page.on('requestfailed', (r) => !/fonts\.g/.test(r.url()) && logs.push(`[requestfailed] ${r.url()} ${r.failure()?.errorText}`))
const saved = []
const snap = async (name) => { const p = join(out, `${name}.png`); await page.screenshot({ path: p }); saved.push(p) }

if (target === 'intro') {
  await page.goto(base + '/', { waitUntil: 'domcontentloaded', timeout: 60000 })
  await sleep(3500)
  await snap('00-envelope')
  const vp = page.viewport()
  if (desktop) await page.mouse.click(vp.width / 2, vp.height / 2)
  else await page.touchscreen.tap(vp.width / 2, vp.height / 2)
  let t0 = 0
  for (const t of [400, 1200, 2200, 3500, 5000, 7000]) { await sleep(t - t0); t0 = t; await snap(`01-after-${t}ms`) }
} else {
  await page.goto(base + '/?skip=1', { waitUntil: 'domcontentloaded', timeout: 60000 })
  await sleep(3000)
  // mount every lazy section first so measured offsets are final, then go back to the top
  await page.evaluate(async () => {
    for (let i = 0; i < 40 && document.querySelector('[data-pending]'); i++) await new Promise((r) => setTimeout(r, 150))
  })
  const ids = target === 'all'
    ? await page.evaluate(() => [...document.querySelectorAll('main > section[id], main section.sec[id]')].map((s) => s.id))
    : [target]
  for (const id of ids) {
    // wait for lazy section to mount
    const ok = await page.waitForSelector(`#${id}`, { timeout: 15000 }).then(() => true).catch(() => false)
    if (!ok) { logs.push(`[shot] section #${id} not found`); continue }
    const measure = () => page.evaluate((id) => { const r = document.getElementById(id).getBoundingClientRect(); return { top: r.top + scrollY, height: r.height } }, id)
    let { top, height } = await measure()
    const vh = page.viewport().height
    // creep down to the section so in-view triggers fire naturally
    const startY = await page.evaluate(() => scrollY)
    for (let y = startY; y < top - vh * 0.2; y += vh * 0.5) { await page.evaluate((y) => scrollTo(0, y), y); await sleep(60); ({ top, height } = await measure()) }
    ;({ top, height } = await measure())
    const slices = Math.max(1, Math.min(maxSlices, Math.ceil(height / vh)))
    for (let s = 0; s < slices; s++) {
      if (s > 0) ({ top } = await measure())
      const y = top + s * vh * 0.92
      await page.evaluate((y) => scrollTo(0, y), Math.max(0, y - (s === 0 ? 0 : 0)))
      await sleep(s === 0 ? 2600 : 1800)
      await snap(`${id}-${String(s + 1).padStart(2, '0')}`)
    }
    logs.push(`[info] #${id}: height ${Math.round(height)}px (${(height / vh).toFixed(1)} screens)`)
  }
}

const overflow = await page.evaluate(() => {
  const W = document.documentElement.clientWidth
  const bad = []
  if (document.documentElement.scrollWidth > W + 1) bad.push(`document scrollWidth ${document.documentElement.scrollWidth} > ${W}`)
  return bad
})
await browser.close()
console.log('saved:\n  ' + saved.join('\n  '))
console.log(overflow.length ? 'OVERFLOW: ' + overflow.join('; ') : 'no horizontal overflow')
console.log(logs.length ? logs.join('\n') : 'no console errors')
