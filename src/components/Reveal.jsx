import { motion } from 'framer-motion'
import { VARIANTS, VIEWPORT, stagger } from '../lib/motion.js'

/* Scroll-reveal wrapper.
   <Reveal variant="up|down|left|right|zoom|blur|flip|swing" delay={0.2} as="div">…</Reveal>
   <Reveal stagger={0.1}> children that are <Reveal.Item variant="up"> animate one after another. */
export default function Reveal({ as = 'div', variant = 'up', delay = 0, stagger: gap, amount, className, style, children, ...rest }) {
  const Comp = motion[as] || motion.div
  const viewport = amount != null ? { ...VIEWPORT, amount } : VIEWPORT
  if (gap != null) {
    return (
      <Comp className={className} style={style} variants={stagger(gap, delay)} initial="hidden" whileInView="show" viewport={viewport} {...rest}>
        {children}
      </Comp>
    )
  }
  const v = VARIANTS[variant] || VARIANTS.up
  return (
    <Comp
      className={className}
      style={{ ...(variant === 'flip' ? { transformPerspective: 900 } : null), ...style }}
      variants={v}
      initial="hidden"
      whileInView="show"
      viewport={viewport}
      custom={delay / 0.12}
      {...rest}
    >
      {children}
    </Comp>
  )
}

function Item({ as = 'div', variant = 'up', className, style, children, ...rest }) {
  const Comp = motion[as] || motion.div
  const v = VARIANTS[variant] || VARIANTS.up
  return (
    <Comp className={className} style={style} variants={{ hidden: v.hidden, show: v.show(0) }} {...rest}>
      {children}
    </Comp>
  )
}
Reveal.Item = Item
