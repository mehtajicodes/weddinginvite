/** Small, elegant pre-loader (pure CSS — shown before any art is ready). */
export default function Loader({ progress = 0, hidden = false }) {
  const pct = Math.round(progress * 100)
  return (
    <div
      className="absolute inset-0 flex flex-col items-center justify-center transition-opacity duration-700"
      style={{ opacity: hidden ? 0 : 1, pointerEvents: hidden ? 'none' : 'auto' }}
      role="status"
      aria-live="polite"
    >
      <style>{`
        @keyframes ld-spin { to { transform: rotate(360deg) } }
        @keyframes ld-pulse { 0%,100% { transform: scale(.82); opacity: .55 } 50% { transform: scale(1); opacity: 1 } }
      `}</style>
      <div className="relative h-16 w-16">
        <div
          className="absolute inset-0 rounded-full"
          style={{
            border: '1.5px solid rgba(201,164,92,.25)',
            borderTopColor: '#c9a45c',
            animation: 'ld-spin 1.1s linear infinite',
          }}
        />
        <div className="absolute inset-[14px]" style={{ animation: 'ld-pulse 1.8s ease-in-out infinite' }}>
          {[0, 60, 120].map((r) => (
            <span
              key={r}
              className="absolute left-1/2 top-1/2 block h-[30px] w-[14px] rounded-[50%]"
              style={{
                transform: `translate(-50%,-50%) rotate(${r}deg)`,
                border: '1.2px solid #b8914a',
                background: 'rgba(234,215,168,.25)',
              }}
            />
          ))}
        </div>
      </div>
      <p className="mt-6 font-sans text-[11px] font-semibold uppercase tracking-[0.3em] text-wine/80">
        Preparing your invitation
      </p>
      <div className="mt-3 h-[2px] w-40 overflow-hidden rounded-full bg-gold/20">
        <div
          className="h-full w-full origin-left rounded-full bg-gradient-to-r from-gold-deep via-gold-light to-gold transition-transform duration-300"
          style={{ transform: `scaleX(${Math.max(0.04, progress)})` }}
        />
      </div>
      <p className="mt-2 font-sans text-[11px] tabular-nums text-ink-soft">{pct}%</p>
    </div>
  )
}
