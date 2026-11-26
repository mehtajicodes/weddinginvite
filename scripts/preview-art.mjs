// Render every SVG in an art module to a PNG contact sheet so you can LOOK at it.
//   node scripts/preview-art.mjs src/art/flowers.js C:/path/out.png [key1,key2]
import puppeteer from 'puppeteer-core'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'

const [mod, out = 'art-preview.png', only] = process.argv.slice(2)
const art = (await import(pathToFileURL(resolve(mod)).href + '?t=' + Date.now())).default
const keys = Object.keys(art).filter((k) => !only || only.split(',').includes(k))
const esc = (s) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s.includes('xmlns=') ? s : s.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"'))
const html = `<!doctype html><body style="margin:0;padding:16px;background:#f3e6df;font:12px sans-serif;display:flex;flex-wrap:wrap;gap:16px">
${keys.map((k) => `<figure style="margin:0;text-align:center"><div style="background:repeating-conic-gradient(#fff 0 25%,#eee 0 50%) 0 0/16px 16px;display:inline-block"><img src="${esc(art[k].svg)}" style="display:block;width:${Math.min(360, art[k].w)}px;height:auto"></div><figcaption>${k} (${art[k].w}x${art[k].h})</figcaption></figure>`).join('')}</body>`
const browser = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true })
const page = await browser.newPage()
await page.setViewport({ width: 1200, height: 800 })
const errors = []
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
await page.setContent(html, { waitUntil: 'load' })
const broken = await page.evaluate(() => [...document.images].filter((i) => !i.naturalWidth).map((i) => i.nextSibling?.textContent || i.parentElement.parentElement.textContent))
await page.screenshot({ path: out, fullPage: true })
await browser.close()
console.log('wrote', out, '| keys:', keys.join(', '))
if (broken.length) { console.log('BROKEN (failed to render):', broken.join(' | ')); process.exit(1) }
