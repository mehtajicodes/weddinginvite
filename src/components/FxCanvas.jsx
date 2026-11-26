import { useEffect, useRef } from 'react'
import { useAssets } from '../lib/assets'
import { fx } from '../lib/fx'

/** The single full-screen canvas used for petals & confetti. */
export default function FxCanvas() {
  const ref = useRef(null)
  const { ready, art } = useAssets()

  useEffect(() => {
    if (!ready || !ref.current) return
    let alive = true
    const keys = ['petal_red', 'petal_blush', 'petal_ivory', 'petal_red']
    Promise.all(
      keys.map(
        (k) =>
          new Promise((res) => {
            const im = new Image()
            im.onload = () => res(im)
            im.onerror = () => res(null)
            im.src = art(k)
          }),
      ),
    ).then((images) => {
      if (alive && ref.current) fx._attach(ref.current, images.filter(Boolean))
    })
    return () => {
      alive = false
      fx._detach()
    }
  }, [ready, art])

  return <canvas ref={ref} aria-hidden="true" className="pointer-events-none fixed inset-0 z-[60] h-full w-full" />
}
