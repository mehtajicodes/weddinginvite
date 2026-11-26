// Screenshot the BUILT single-file invite like a phone (390x844 @2x, touch).
//   node scripts/shot.mjs <html file> <outDir> [sectionId,sectionId,...|all] [--hold]
// Saves: 01-cover.png, 02-hero.png, then one PNG per section id. Prints console errors.
import puppeteer from 'puppeteer-core'
import { pathToFileURL } from 'node:url'
import { resolve, join } from 'node:path'
import { mkdirSync } from 'node:fs'

const [html = 'dist/index.html', outDir = '.shots', ids = 'all'] = process.argv.slice(2)
mkdirSync(outDir, { recursive: true })
const browser = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--autoplay-policy=no-user-gesture-required'] })
const page = await browser.newPage()
await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true })
const logs = []
page.on('console', (m) => (m.type() === 'error' || m.type() === 'warning') && logs.push(`[${m.type()}] ${m.text()}`))
page.on('pageerror', (e) => logs.push('[pageerror] ' + e.message))
await page.goto(pathToFileURL(resolve(html)).href, { waitUntil: 'load' })
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
await page.waitForFunction(() => /tap the book/i.test(document.body.innerText), { timeout: 20000 }).catch(() => logs.push('[shot] "Tap the book" text never appeared'))
await sleep(800)
await page.screenshot({ path: join(outDir, '01-cover.png') })
await page.touchscreen.tap(195, 430)
await sleep(1200)
await page.screenshot({ path: join(outDir, '01b-opening.png') })
await sleep(4500)
await page.screenshot({ path: join(outDir, '02-hero.png') })
const all = await page.evaluate(() => [...document.querySelectorAll('main section[id]')].map((s) => s.id))
const list = ids === 'all' ? all : ids.split(',')
let n = 3
for (const id of list) {
  const ok = await page.evaluate((id) => { const el = document.getElementById(id); if (!el) return false; window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - 40); return true }, id)
  if (!ok) { logs.push(`[shot] no section #${id}`); continue }
  await sleep(2200)
  await page.screenshot({ path: join(outDir, `${String(n++).padStart(2, '0')}-${id}.png`) })
  const h = await page.evaluate((id) => document.getElementById(id).offsetHeight, id)
  if (h > 900) { await page.evaluate(() => window.scrollBy(0, 700)); await sleep(1500); await page.screenshot({ path: join(outDir, `${String(n++).padStart(2, '0')}-${id}-b.png`) }) }
}
await browser.close()
console.log('sections found:', all.join(', '))
console.log(logs.length ? logs.join('\n') : 'no console errors')
