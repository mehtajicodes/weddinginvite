import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { viteSingleFile } from 'vite-plugin-singlefile'

// Builds to ONE self-contained file: dist/index.html (JS, CSS, fonts, images and music inlined).
export default defineConfig({
  plugins: [react(), viteSingleFile()],
  build: {
    target: 'es2019',
    assetsInlineLimit: 100_000_000,
    cssCodeSplit: false,
    chunkSizeWarningLimit: 6000,
  },
})
