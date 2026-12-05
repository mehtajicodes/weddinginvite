import { useEffect, useRef } from 'react'
import { fx } from '../lib/fx.js'

export default function FxCanvas() {
  const ref = useRef(null)
  useEffect(() => fx.attach(ref.current), [])
  return <canvas ref={ref} className="fx-canvas" aria-hidden="true" />
}
