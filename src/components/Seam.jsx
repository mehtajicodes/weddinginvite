import { motion } from 'framer-motion'

/* Ornamental seam placed between two sections whose backgrounds change abruptly:
   a gold hairline with a soft fold-shadow and a small lotus knot that blooms in as
   it scrolls into view. Zero height, so it never changes the page layout. */
export default function Seam() {
  return (
    <div className="seam" aria-hidden="true">
      <span className="seam__shade" />
      <motion.span
        className="seam__line"
        initial={{ scaleX: 0, opacity: 0 }}
        whileInView={{ scaleX: 1, opacity: 1 }}
        viewport={{ once: true, margin: '0px 0px -12% 0px' }}
        transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
      />
      <motion.svg
        className="seam__knot"
        viewBox="0 0 96 40"
        initial={{ scale: 0.3, rotate: -45, opacity: 0 }}
        whileInView={{ scale: 1, rotate: 0, opacity: 1 }}
        viewport={{ once: true, margin: '0px 0px -12% 0px' }}
        transition={{ type: 'spring', stiffness: 160, damping: 14, delay: 0.25 }}
      >
        <path d="M4 20h22M70 20h22" stroke="#d4a24c" strokeWidth="1.2" strokeLinecap="round" />
        <circle cx="4" cy="20" r="2" fill="#f3dc9b" />
        <circle cx="92" cy="20" r="2" fill="#f3dc9b" />
        <path d="M26 20c6-6 11-6 14 0-3 6-8 6-14 0zM70 20c-6-6-11-6-14 0 3 6 8 6 14 0z" fill="#9c7330" stroke="#f3dc9b" strokeWidth=".8" />
        <circle cx="48" cy="20" r="14" fill="#3f0712" stroke="#d4a24c" strokeWidth="1.4" />
        <circle cx="48" cy="20" r="10.5" fill="none" stroke="#f3dc9b" strokeWidth=".6" strokeDasharray="1.5 2" />
        {[0, 60, 120, 180, 240, 300].map((r) => (
          <path key={r} d="M48 11c2.6 3 2.6 6 0 9-2.6-3-2.6-6 0-9z" fill="#f7b32b" transform={`rotate(${r} 48 20)`} />
        ))}
        <circle cx="48" cy="20" r="2.4" fill="#fff1c2" />
      </motion.svg>
    </div>
  )
}
