/* Shared framer-motion variants. Use with <motion.x variants={...} initial="hidden" whileInView="show" viewport={VIEWPORT}> */
export const EASE = [0.22, 1, 0.36, 1]
export const VIEWPORT = { once: true, amount: 0.25 }

// `show` only resets the properties its `hidden` state changes, so a plain fade never leaves a
// stray `filter` (which would create a containing block / extra layer) on every revealed element;
// the blur variant drops its filter entirely once it has finished.
const REST = { opacity: 1, x: 0, y: 0, scale: 1, rotate: 0, rotateX: 0, rotateY: 0, filter: 'blur(0px)' }
const base = (hidden) => ({
  hidden,
  show: (i = 0) => ({
    ...Object.fromEntries(Object.keys(hidden).map((k) => [k, REST[k]])),
    ...('filter' in hidden ? { transitionEnd: { filter: 'none' } } : null),
    transition: { duration: 0.9, ease: EASE, delay: typeof i === 'number' ? i * 0.12 : 0 },
  }),
})

export const fadeUp = base({ opacity: 0, y: 40 })
export const fadeDown = base({ opacity: 0, y: -40 })
export const fadeLeft = base({ opacity: 0, x: -60 })
export const fadeRight = base({ opacity: 0, x: 60 })
export const zoomIn = base({ opacity: 0, scale: 0.8 })
export const blurIn = base({ opacity: 0, filter: 'blur(12px)', scale: 1.04 })
export const flipIn = base({ opacity: 0, rotateX: -70, y: 30 })
export const swingIn = base({ opacity: 0, rotate: -8, y: 30 })

export const VARIANTS = { up: fadeUp, down: fadeDown, left: fadeLeft, right: fadeRight, zoom: zoomIn, blur: blurIn, flip: flipIn, swing: swingIn }

/* Parent that staggers its children (children use any variant above, without `custom`). */
export const stagger = (gap = 0.12, delay = 0) => ({
  hidden: {},
  show: { transition: { staggerChildren: gap, delayChildren: delay } },
})
