/* Itinerary event icons — one simple SVG per event id (48×48, currentColor). */
const S = { fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round' }
const soft = { fill: 'currentColor', fillOpacity: 0.22, stroke: 'none' }

const ICONS = {
  // temple bell
  devdarshan: (
    <>
      <path d="M24 3v6" />
      <circle cx="24" cy="10.5" r="2" />
      <path d="M13 35c0-13 4.5-22 11-22s11 9 11 22z" {...soft} />
      <path d="M13 35c0-13 4.5-22 11-22s11 9 11 22" />
      <path d="M9.5 35h29" />
      <path d="M17 26h14" opacity=".6" />
      <circle cx="24" cy="40" r="2.6" fill="currentColor" />
      <path d="M6 16c-2 3-2 6 0 9M42 16c2 3 2 6 0 9" opacity=".6" />
    </>
  ),
  // haldi bowl with paste and a mango leaf
  haldi: (
    <>
      <path d="M7 25h34c0 9-7.6 15-17 15S7 34 7 25z" {...soft} />
      <path d="M7 25h34c0 9-7.6 15-17 15S7 34 7 25z" />
      <path d="M11.5 25c3-6 8-8 12.5-8s9.5 2 12.5 8" />
      <path d="M18 40.5h12" />
      <path d="M33 12c4-6 10-6 12-5-1 5-6 9-12 9z" {...soft} />
      <path d="M33 12c4-6 10-6 12-5-1 5-6 9-12 9zM33 16l8-7" />
      <circle cx="17" cy="20" r="1.3" fill="currentColor" />
      <circle cx="26" cy="19" r="1.3" fill="currentColor" />
    </>
  ),
  // henna hand
  mehendi: (
    <>
      <path d="M16 44c-3-4-4-9-4-14v-6c0-1.7 1.3-3 3-3s3 1.3 3 3v4V12c0-1.7 1.3-3 3-3s3 1.3 3 3v12V9c0-1.7 1.3-3 3-3s3 1.3 3 3v15V11c0-1.7 1.3-3 3-3s3 1.3 3 3v13-8c0-1.7 1.3-3 3-3s3 1.3 3 3v16c0 6-2 10-5 13z" {...soft} />
      <path d="M16 44c-3-4-4-9-4-14v-6c0-1.7 1.3-3 3-3s3 1.3 3 3v4V12c0-1.7 1.3-3 3-3s3 1.3 3 3v12V9c0-1.7 1.3-3 3-3s3 1.3 3 3v15V11c0-1.7 1.3-3 3-3s3 1.3 3 3v13-8c0-1.7 1.3-3 3-3s3 1.3 3 3v16c0 6-2 10-5 13" />
      <circle cx="27" cy="33" r="3" />
      {[0, 60, 120, 180, 240, 300].map((a) => <circle key={a} cx="27" cy="27" r=".9" fill="currentColor" transform={`rotate(${a} 27 33)`} />)}
    </>
  ),
  // dhol + music note
  sangeet: (
    <>
      <path d="M9 15q15-4 30 0v18q-15 4-30 0z" {...soft} />
      <ellipse cx="9" cy="24" rx="4" ry="9" />
      <ellipse cx="39" cy="24" rx="4" ry="9" />
      <path d="M9 15q15-4 30 0M9 33q15 4 30 0" />
      <path d="M12 16l4 17 4-17 4 17 4-17 4 17 4-17" opacity=".75" strokeWidth="1.4" />
      <path d="M41 9l-7 4M6 40l7-5" />
      <path d="M38 41V35l5-1.5v6" strokeWidth="1.6" />
      <circle cx="36.6" cy="41" r="1.6" fill="currentColor" />
    </>
  ),
  // two rings + diamond
  ring: (
    <>
      <circle cx="18" cy="30" r="10" />
      <circle cx="30" cy="30" r="10" />
      <path d="M25 13.5h10l3 3.5-8 6.5-8-6.5z" {...soft} />
      <path d="M25 13.5h10l3 3.5-8 6.5-8-6.5zM22 17h16M28 13.5l2 10 2-10" />
      <path d="M8 9v5M5.5 11.5h5M42 5v4M40 7h4" opacity=".75" />
    </>
  ),
  // decorated ghodi (horse head) with plume
  baraat: (
    <>
      <path d="M13 44l2.5-13c-2.8-4-3-10 1-15l5-7 2 4c5-1.5 10.5 1 13 7l4.5 10c1 2.4-1.6 4.5-4 3l-5.5-3.5c-2 3.2-2.6 8-1.6 14.5z" {...soft} />
      <path d="M13 44l2.5-13c-2.8-4-3-10 1-15l5-7 2 4c5-1.5 10.5 1 13 7l4.5 10c1 2.4-1.6 4.5-4 3l-5.5-3.5c-2 3.2-2.6 8-1.6 14.5" />
      <path d="M21.5 9c-2-5 2-8 5-7-1 2-1 4 .5 6" />
      <circle cx="28" cy="18.5" r="1.5" fill="currentColor" />
      <path d="M23.5 13.5c4 4 9 7 16 7.5M19 24c4 1 7 3 9 6" opacity=".75" strokeWidth="1.5" />
    </>
  ),
  // sacred fire in the havan kund
  phere: (
    <>
      <path d="M24 5c6 7 8.5 13 6 21-1-3-3-4.5-4-7-1 3-3.5 4.5-4 7.5-1.5-2-2.5-3.5-2.5-5.5C17 26 14 22 16 16c1 2 2.5 3 3.5 3.5C19 14 20.5 9 24 5z" {...soft} />
      <path d="M24 5c6 7 8.5 13 6 21-1-3-3-4.5-4-7-1 3-3.5 4.5-4 7.5-1.5-2-2.5-3.5-2.5-5.5C17 26 14 22 16 16c1 2 2.5 3 3.5 3.5C19 14 20.5 9 24 5z" />
      <path d="M8 30h32l-3 5H11zM11 35h26l-3 7H14z" />
      <path d="M17 38.5h14" opacity=".6" />
    </>
  ),
  // chandelier
  reception: (
    <>
      <path d="M24 2v8" />
      <circle cx="24" cy="13" r="3" {...soft} />
      <circle cx="24" cy="13" r="3" />
      <path d="M7 22c5 8 29 8 34 0M12 21c3 4 21 4 24 0" />
      {[7, 17, 31, 41].map((x, i) => (
        <g key={x}>
          <path d={`M${x} ${i % 3 ? 26 : 22}v-6`} />
          <path d={`M${x} ${i % 3 ? 17 : 13}c-1.6 1.6-1.6 3 0 3.6 1.6-.6 1.6-2 0-3.6z`} fill="currentColor" />
        </g>
      ))}
      {[14, 24, 34].map((x, i) => <path key={x} d={`M${x} ${i === 1 ? 28 : 26}v6m0 0l-1.6 2.4L${x} 37l1.6-2.6z`} />)}
    </>
  ),
}

const FALLBACK = <circle cx="24" cy="24" r="12" />

export default function EventIcon({ id }) {
  return (
    <svg viewBox="0 0 48 48" {...S} aria-hidden="true">
      {ICONS[id] || FALLBACK}
    </svg>
  )
}
