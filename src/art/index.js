// Registry of every SVG art piece. Each module default-exports { key: { svg, w, h } }.
// All entries are rasterized to bitmaps once by src/lib/assets.jsx.
import flowers from './flowers'
import ornaments from './ornaments'
import scenes from './scenes'
import photos from './photos'
import map from './map'

export const ART = { ...flowers, ...ornaments, ...scenes, ...photos, ...map }
