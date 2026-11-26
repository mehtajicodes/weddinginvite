import { useEffect, useState } from 'react'

/**
 * true while `ref` is (near) the viewport. Used to start reveals and to pause off-screen animations.
 * opts: { rootMargin = '120px 0px', threshold = 0, once = false }
 */
export function useInView(ref, { rootMargin = '120px 0px', threshold = 0, once = false } = {}) {
  const [inView, setInView] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (!('IntersectionObserver' in window)) { setInView(true); return }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true)
          if (once) io.disconnect()
        } else if (!once) {
          setInView(false)
        }
      },
      { rootMargin, threshold },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [ref, rootMargin, threshold, once])
  return inView
}
