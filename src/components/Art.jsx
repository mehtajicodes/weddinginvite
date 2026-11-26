import { forwardRef } from 'react'
import { useAssets } from '../lib/assets'

/** Pre-rendered art bitmap. <Art k="rose_red" className="w-24" blur /> */
const Art = forwardRef(function Art({ k, blur = false, className = '', style, alt = '', ...rest }, ref) {
  const { art, artBlur } = useAssets()
  const src = blur ? artBlur(k) : art(k)
  if (!src) return null
  return (
    <img
      ref={ref}
      src={src}
      alt={alt}
      aria-hidden={alt ? undefined : true}
      draggable={false}
      decoding="async"
      className={`select-none ${className}`}
      style={style}
      {...rest}
    />
  )
})

export default Art
