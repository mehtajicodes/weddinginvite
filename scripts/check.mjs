// Fast syntax check for one or more source files: `node scripts/check.mjs src/sections/Hero.jsx`
// Uses esbuild (bundled with Vite). Prints "OK <file>" or the error and exits non-zero.
import { transformSync } from 'esbuild'
import { readFileSync } from 'node:fs'

const files = process.argv.slice(2)
let failed = false
for (const f of files) {
  try {
    transformSync(readFileSync(f, 'utf8'), { loader: f.endsWith('.jsx') ? 'jsx' : 'js', jsx: 'automatic', format: 'esm' })
    console.log('OK', f)
  } catch (e) {
    failed = true
    console.error('FAIL', f, '\n', e.message)
  }
}
process.exit(failed ? 1 : 0)
