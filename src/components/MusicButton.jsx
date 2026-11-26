import { useEffect, useState } from 'react'
import { music } from '../lib/music'
import { WEDDING } from '../data/wedding'

/** Small floating music control: play/pause for the MP3, or an "Our song" link to YouTube. */
export default function MusicButton() {
  const [playing, setPlaying] = useState(music.playing)
  useEffect(() => music.subscribe(setPlaying), [])

  return (
    <div className="pointer-events-none fixed bottom-0 left-1/2 z-40 w-full max-w-phone -translate-x-1/2">
      <style>{`
        @keyframes mb-eq { 0%,100% { transform: scaleY(.35) } 50% { transform: scaleY(1) } }
        @keyframes mb-in { from { opacity: 0; transform: translate3d(0,14px,0) } to { opacity: 1; transform: none } }
      `}</style>
      <div className="absolute right-4" style={{ bottom: 'calc(16px + env(safe-area-inset-bottom))', animation: 'mb-in .6s ease .8s both' }}>
        {music.available ? (
          <button
            type="button"
            onClick={() => music.toggle()}
            aria-label={playing ? 'Pause music' : 'Play music'}
            className="pointer-events-auto grid h-11 w-11 place-items-center rounded-full bg-ivory/90 text-wine shadow-[0_8px_20px_-8px_rgba(74,18,32,.55)] ring-1 ring-gold/70 backdrop-blur-sm active:scale-95"
          >
            {playing ? (
              <span className="flex h-4 items-end gap-[3px]">
                {[0, 0.25, 0.5, 0.15].map((d, i) => (
                  <span key={i} className="block h-full w-[3px] origin-bottom rounded-full bg-wine" style={{ animation: `mb-eq .9s ease-in-out ${d}s infinite` }} />
                ))}
              </span>
            ) : (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z" /></svg>
            )}
          </button>
        ) : (
          <a
            href={WEDDING.music.youtube}
            target="_blank"
            rel="noopener noreferrer"
            className="pointer-events-auto flex h-9 items-center gap-1.5 rounded-full bg-ivory/90 pl-2.5 pr-3.5 font-sans text-[10px] font-semibold uppercase tracking-[0.12em] text-wine shadow-[0_8px_20px_-8px_rgba(74,18,32,.55)] ring-1 ring-gold/70 active:scale-95"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M9 18V5l12-2v13" /><circle cx="6" cy="18" r="3" /><circle cx="18" cy="16" r="3" /></svg>
            {WEDDING.music.label}
          </a>
        )}
      </div>
    </div>
  )
}
