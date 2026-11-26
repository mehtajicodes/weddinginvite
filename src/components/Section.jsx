import { useRef } from 'react'
import { useInView } from '../lib/useInView'

/**
 * Page section. No borders / hard lines — sections flow into each other.
 * CSS animations inside are paused while the section is off-screen (class `anim-paused`).
 * `children` may be a function receiving `inView` for JS-driven effects.
 */
export default function Section({ id, className = '', children, as: Tag = 'section', ...rest }) {
  const ref = useRef(null)
  const inView = useInView(ref, { rootMargin: '150px 0px' })
  return (
    <Tag ref={ref} id={id} className={`relative ${inView ? '' : 'anim-paused'} ${className}`} {...rest}>
      {typeof children === 'function' ? children(inView) : children}
    </Tag>
  )
}
