import { useRef } from 'react'
import { useInView } from '../lib/useInView'

/**
 * Soft blur-in when scrolled into view (once). Keep it on text / small elements only.
 * <Reveal as="h2" delay={0.15} className="...">Title</Reveal>
 */
export default function Reveal({ as: Tag = 'div', delay = 0, className = '', style, children, ...rest }) {
  const ref = useRef(null)
  const inView = useInView(ref, { rootMargin: '0px 0px -8% 0px', once: true })
  return (
    <Tag
      ref={ref}
      className={`reveal ${inView ? 'is-in' : ''} ${className}`}
      style={{ ...style, transitionDelay: `${delay}s` }}
      {...rest}
    >
      {children}
    </Tag>
  )
}
