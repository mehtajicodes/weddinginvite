import { useId, useRef, useState } from 'react'
import { AnimatePresence, motion, useAnimationControls, useScroll, useTransform } from 'framer-motion'
import { WEDDING } from '../data/wedding.js'
import SectionHead from '../components/SectionHead.jsx'
import Reveal from '../components/Reveal.jsx'
import { Corner, Mandala } from '../components/Ornaments.jsx'
import { fx } from '../lib/fx.js'
import { EASE } from '../lib/motion.js'
import './Rsvp.css'

const STORE = 'rsvp:raman-radhika'
const shortName = (n) => n.split(' — ')[0]
const initials = (n) => n.split(' ').map((w) => w[0]).slice(0, 2).join('')
const ALL = WEDDING.events.map((e) => e.id)
const EMPTY = { name: '', phone: '', attending: true, guests: 2, events: ALL, message: '' }

function load() {
  try {
    const raw = localStorage.getItem(STORE)
    if (!raw) return null
    const d = JSON.parse(raw)
    return d && typeof d === 'object' ? d : null
  } catch {
    return null
  }
}

function buildMessage(f) {
  const { groom, bride, hashtag } = WEDDING
  const evNames = WEDDING.events.filter((e) => f.events.includes(e.id)).map((e) => shortName(e.name))
  const lines = [`🪔 *RSVP — ${groom.name} weds ${bride.name}*`, '', `*Name:* ${f.name.trim()}`]
  if (f.phone.trim()) lines.push(`*Phone:* ${f.phone.trim()}`)
  lines.push(`*Attending:* ${f.attending ? 'Yes, joyfully 🙏' : 'Sorry, can’t make it'}`)
  if (f.attending) lines.push(`*Guests:* ${f.guests}`, `*Functions:* ${evNames.join(', ')}`)
  if (f.message.trim()) lines.push('', `*Message:* ${f.message.trim()}`)
  lines.push('', hashtag)
  return lines.join('\n')
}

/* ── Small pieces ──────────────────────────────────────────────────────────── */

function WhatsAppIcon() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
      <path
        fill="currentColor"
        d="M12 2.2A9.7 9.7 0 0 0 3.7 16.9L2.4 21.6l4.8-1.3A9.7 9.7 0 1 0 12 2.2zm0 17.7a8 8 0 0 1-4.1-1.1l-.3-.2-2.9.8.8-2.8-.2-.3A8 8 0 1 1 12 19.9zm4.4-6c-.2-.1-1.4-.7-1.6-.8-.2-.1-.4-.1-.5.1l-.7.9c-.1.2-.3.2-.5.1a6.6 6.6 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.7-1.8c-.2-.5-.4-.4-.5-.4h-.5c-.2 0-.4.1-.6.3-.2.2-.8.8-.8 2s.8 2.3 1 2.5c.1.2 1.6 2.5 4 3.5 1.5.6 2.1.7 2.8.6.5-.1 1.4-.6 1.6-1.1.2-.5.2-1 .1-1.1l-.5-.2z"
      />
    </svg>
  )
}

/* Circular "kindly respond by" seal with rotating ring text (scroll-linked). */
function DeadlineSeal({ rotate }) {
  const [day, ...rest] = WEDDING.rsvp.deadline.split(' ')
  const month = rest.slice(0, -1).join(' ')
  const year = rest[rest.length - 1]
  return (
    <div className="rsvp__seal" role="img" aria-label={`Kindly respond by ${WEDDING.rsvp.deadline}`}>
      <motion.svg viewBox="0 0 200 200" className="rsvp__seal-ring" style={{ rotate }} aria-hidden="true">
        <defs>
          <path id="rsvp-ring" d="M100 100m-78 0a78 78 0 1 1 156 0a78 78 0 1 1-156 0" />
        </defs>
        <circle cx="100" cy="100" r="96" fill="none" stroke="currentColor" strokeWidth="1" />
        <circle cx="100" cy="100" r="62" fill="none" stroke="currentColor" strokeWidth="1" strokeDasharray="2 5" />
        <text className="rsvp__seal-text">
          <textPath href="#rsvp-ring" startOffset="0" textLength="486" lengthAdjust="spacing">
            {`KINDLY RESPOND BY ✦ ${WEDDING.rsvp.deadline.toUpperCase()} ✦ `}
          </textPath>
        </text>
      </motion.svg>
      <div className="rsvp__seal-core" aria-hidden="true">
        <span className="rsvp__seal-day">{day}</span>
        <span className="rsvp__seal-month">{month}</span>
        <span className="rsvp__seal-year">{year}</span>
      </div>
    </div>
  )
}

function Field({ label, htmlFor, error, hint, children }) {
  return (
    <div className={`rsvp__field ${error ? 'is-error' : ''}`}>
      <label className="rsvp__label" htmlFor={htmlFor}>{label}</label>
      {children}
      <AnimatePresence initial={false}>
        {error && (
          <motion.p
            id={`${htmlFor}-err`}
            className="rsvp__error"
            role="alert"
            initial={{ opacity: 0, height: 0, y: -4 }}
            animate={{ opacity: 1, height: 'auto', y: 0 }}
            exit={{ opacity: 0, height: 0 }}
          >
            {error}
          </motion.p>
        )}
      </AnimatePresence>
      {hint && !error && <p className="rsvp__hint">{hint}</p>}
    </div>
  )
}

/* ── Thank-you state ───────────────────────────────────────────────────────── */
function Thanks({ data, onEdit, onResend }) {
  const first = data.name.trim().split(' ')[0]
  return (
    <motion.div
      key="thanks"
      className="rsvp__thanks"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, y: 20 }}
      transition={{ duration: 0.4 }}
      role="status"
      aria-live="polite"
    >
      <div className="rsvp__thanks-art" aria-hidden="true">
        {/* envelope flying away */}
        <motion.svg
          viewBox="0 0 120 84"
          className="rsvp__fly"
          initial={{ x: 0, y: 0, rotate: 0, scale: 1, opacity: 1 }}
          animate={{ x: [0, -10, 170], y: [0, 10, -200], rotate: [0, -6, 24], scale: [1, 1, 0.4], opacity: [1, 1, 0] }}
          transition={{ duration: 1.5, ease: 'easeIn', times: [0, 0.25, 1] }}
        >
          <rect x="4" y="10" width="112" height="70" rx="6" fill="#fff8ec" stroke="#d4a24c" strokeWidth="2" />
          <path d="M4 14l56 38 56-38" fill="none" stroke="#d4a24c" strokeWidth="2" />
          <circle cx="60" cy="50" r="11" fill="#8e2236" />
          <path d="M55 50h10M60 45v10" stroke="#f3dc9b" strokeWidth="1.6" />
        </motion.svg>
        {/* check drawing */}
        <svg viewBox="0 0 120 120" className="rsvp__check">
          <motion.circle
            cx="60" cy="60" r="52"
            fill="none" stroke="url(#rsvp-checkgrad)" strokeWidth="5" strokeLinecap="round"
            transform="rotate(-90 60 60)"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 1, delay: 0.9, ease: EASE }}
          />
          <motion.path
            d="M38 62l15 15 31-34"
            fill="none" stroke="#6d0f22" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.6, delay: 1.6, ease: 'easeOut' }}
          />
          <defs>
            <linearGradient id="rsvp-checkgrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#f3dc9b" />
              <stop offset=".5" stopColor="#d4a24c" />
              <stop offset="1" stopColor="#9c7330" />
            </linearGradient>
          </defs>
        </svg>
      </div>
      <Reveal stagger={0.12} className="rsvp__thanks-text" initial="hidden" animate="show" whileInView={undefined}>
        <Reveal.Item as="p" variant="up" className="rsvp__thanks-hi" lang="hi">धन्यवाद</Reveal.Item>
        <Reveal.Item as="h3" variant="blur" className="rsvp__thanks-title">
          {data.attending ? `See you in ${WEDDING.city}, ${first}!` : `We’ll miss you, ${first}`}
        </Reveal.Item>
        <Reveal.Item as="p" variant="up" className="rsvp__thanks-body">
          {data.attending
            ? `Your RSVP for ${data.guests} ${data.guests > 1 ? 'guests' : 'guest'} is ready in WhatsApp — just tap send. We can’t wait to celebrate with you.`
            : 'Thank you for letting us know. Your blessings mean the world to us — your message is ready in WhatsApp.'}
        </Reveal.Item>
        <Reveal.Item variant="up" className="rsvp__thanks-actions">
          <button type="button" className="btn" onClick={onResend}><WhatsAppIcon /> Open WhatsApp again</button>
          <button type="button" className="btn btn--ghost" onClick={onEdit}>Edit response</button>
        </Reveal.Item>
      </Reveal>
    </motion.div>
  )
}

/* ── Section ───────────────────────────────────────────────────────────────── */
export default function Rsvp() {
  const { rsvp, events, groom, bride } = WEDDING
  const uid = useId()
  const ref = useRef(null)
  const cardRef = useRef(null)
  const [saved] = useState(load)
  const [form, setForm] = useState(() => ({ ...EMPTY, ...(saved || {}) }))
  const [done, setDone] = useState(!!saved?.sent)
  const [errors, setErrors] = useState({})
  const shakeCtl = useAnimationControls()
  const [dir, setDir] = useState(1)

  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const ringRot = useTransform(scrollYProgress, [0, 1], [-60, 200])
  const bgRot = useTransform(scrollYProgress, [0, 1], [0, 90])
  const bgY = useTransform(scrollYProgress, [0, 1], [-60, 80])

  const id = (k) => `${uid}-${k}`
  const set = (k, v) => {
    setForm((f) => ({ ...f, [k]: v }))
    if (errors[k]) setErrors((e) => ({ ...e, [k]: undefined }))
  }
  const toggleEvent = (id) => {
    const has = form.events.includes(id)
    set('events', has ? form.events.filter((x) => x !== id) : ALL.filter((x) => x === id || form.events.includes(x)))
  }
  const step = (d) => {
    setDir(d)
    set('guests', Math.max(1, Math.min(10, form.guests + d)))
  }

  const validate = (f) => {
    const e = {}
    if (f.name.trim().length < 2) e.name = 'Please tell us your name'
    const digits = f.phone.replace(/\D/g, '')
    if (f.phone.trim() && (digits.length < 10 || digits.length > 13)) e.phone = 'That number looks incomplete — 10 digits please'
    if (f.attending && !f.events.length) e.events = 'Pick at least one function you’ll attend'
    return e
  }

  const openWhatsApp = (f) => {
    const url = `https://wa.me/${rsvp.whatsapp}?text=${encodeURIComponent(buildMessage(f))}`
    window.open(url, '_blank', 'noopener,noreferrer')
  }

  const onSubmit = (ev) => {
    ev.preventDefault()
    const e = validate(form)
    setErrors(e)
    if (Object.keys(e).length) {
      shakeCtl.start({ x: [0, -10, 10, -6, 6, 0], transition: { duration: 0.45 } })
      const target = e.name ? id('name') : e.phone ? id('phone') : `${id('events')}-first`
      document.getElementById(target)?.focus()
      return
    }
    openWhatsApp(form)
    try {
      localStorage.setItem(STORE, JSON.stringify({ ...form, sent: true, at: new Date().toISOString() }))
    } catch { /* storage unavailable — fine */ }
    const r = cardRef.current?.getBoundingClientRect()
    if (r) {
      fx.burst(r.left + r.width / 2, r.top + Math.min(r.height / 3, 220), { kind: 'petal', count: 70, power: 9 })
      setTimeout(() => fx.burst(r.left + r.width / 2, r.top + 120, { kind: 'spark', count: 30, power: 5, colors: ['#f3dc9b', '#ffd166', '#fff'] }), 1500)
    }
    setDone(true)
    setTimeout(() => cardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 80)
  }


  return (
    <section id="rsvp" className="sec rsvp" ref={ref}>
      <div className="rsvp__scallop" aria-hidden="true" />
      <motion.div className="rsvp__bg-mandala" style={{ rotate: bgRot, y: bgY }} aria-hidden="true">
        <Mandala size={720} spin={240} />
      </motion.div>
      <div className="rsvp__glow" aria-hidden="true" />
      <div className="rsvp__petals" aria-hidden="true">
        {Array.from({ length: 8 }).map((_, i) => <i key={i} style={{ '--i': i }} />)}
      </div>

      <div className="sec__inner">
        <SectionHead
          hindi="सादर आमंत्रण · कृपया पधारें"
          kicker="RSVP"
          title="Will you join us?"
          sub={`Kindly let us know by ${rsvp.deadline}`}
        />

        <div className="rsvp__layout">
          <aside className="rsvp__aside">
            <Reveal variant="zoom" className="rsvp__seal-wrap">
              <DeadlineSeal rotate={ringRot} />
            </Reveal>
            <Reveal variant="up" delay={0.1} className="rsvp__aside-copy">
              <p>
                Your presence will make our celebration complete. Tell us who’s coming and which functions you’ll join —
                your reply opens straight in WhatsApp, ready to send.
              </p>
            </Reveal>

            <Reveal stagger={0.12} className="rsvp__contacts">
              <Reveal.Item variant="up" className="rsvp__contacts-title">Questions? Call us</Reveal.Item>
              {rsvp.contacts.map((c) => (
                <Reveal.Item key={c.phone} variant="left">
                  <a className="rsvp__contact" href={`tel:${c.phone.replace(/[^\d+]/g, '')}`} aria-label={`Call ${c.name}, ${c.rel}, ${c.phone}`}>
                    <span className="rsvp__avatar" aria-hidden="true">{initials(c.name)}</span>
                    <span className="rsvp__contact-text">
                      <span className="rsvp__contact-name">{c.name}</span>
                      <span className="rsvp__contact-rel">{c.rel}</span>
                      <span className="rsvp__contact-phone">{c.phone}</span>
                    </span>
                    <span className="rsvp__call" aria-hidden="true">
                      <svg viewBox="0 0 24 24" width="20" height="20">
                        <path fill="currentColor" d="M6.6 10.8a15 15 0 0 0 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1A17 17 0 0 1 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1z" />
                      </svg>
                    </span>
                  </a>
                </Reveal.Item>
              ))}
            </Reveal>
          </aside>

          <Reveal variant="flip" className="rsvp__card-wrap">
            <div className="rsvp__card" ref={cardRef}>
              <Corner size={58} className="rsvp__corner rsvp__corner--tl" />
              <Corner size={58} className="rsvp__corner rsvp__corner--tr" />
              <Corner size={58} className="rsvp__corner rsvp__corner--bl" />
              <Corner size={58} className="rsvp__corner rsvp__corner--br" />
              <motion.div
                className="rsvp__wax"
                aria-hidden="true"
                initial={{ scale: 0, rotate: -40 }}
                whileInView={{ scale: 1, rotate: 0 }}
                viewport={{ once: true }}
                transition={{ type: 'spring', stiffness: 180, damping: 12, delay: 0.5 }}
              >
                <span>{groom.name[0]}{bride.name[0]}</span>
              </motion.div>

              <AnimatePresence mode="wait" initial={false}>
                {done ? (
                  <Thanks
                    key="thanks"
                    data={form}
                    onEdit={() => setDone(false)}
                    onResend={() => openWhatsApp(form)}
                  />
                ) : (
                  <motion.form
                    key="form"
                    className="rsvp__form"
                    onSubmit={onSubmit}
                    noValidate
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0, x: 0 }}
                    exit={{ opacity: 0, y: -30, scale: 0.96 }}
                    transition={{ duration: 0.45, ease: EASE }}
                  >
                    <p className="rsvp__form-title">Your reply</p>

                    <Field label="Your name" htmlFor={id('name')} error={errors.name}>
                      <input
                        id={id('name')}
                        className="rsvp__input"
                        type="text"
                        autoComplete="name"
                        placeholder="e.g. Sunita Verma"
                        value={form.name}
                        onChange={(e) => set('name', e.target.value)}
                        aria-invalid={!!errors.name}
                        aria-describedby={errors.name ? `${id('name')}-err` : undefined}
                        required
                      />
                    </Field>

                    <Field label="Phone (optional)" htmlFor={id('phone')} error={errors.phone}>
                      <input
                        id={id('phone')}
                        className="rsvp__input"
                        type="tel"
                        inputMode="tel"
                        autoComplete="tel"
                        placeholder="+91 98xxx xxxxx"
                        value={form.phone}
                        onChange={(e) => set('phone', e.target.value)}
                        aria-invalid={!!errors.phone}
                        aria-describedby={errors.phone ? `${id('phone')}-err` : undefined}
                      />
                    </Field>

                    <div className="rsvp__field">
                      <span className="rsvp__label" id={id('att')}>Will you attend?</span>
                      <div className={`rsvp__switch ${form.attending ? 'is-yes' : 'is-no'}`} role="radiogroup" aria-labelledby={id('att')}>
                        {[true, false].map((v) => (
                          <button
                            key={String(v)}
                            type="button"
                            role="radio"
                            aria-checked={form.attending === v}
                            className={`rsvp__switch-opt ${form.attending === v ? 'is-on' : ''}`}
                            onClick={() => set('attending', v)}
                          >
                            {form.attending === v && (
                              <motion.span layoutId={`${uid}-thumb`} className="rsvp__switch-thumb" transition={{ type: 'spring', stiffness: 420, damping: 32 }} />
                            )}
                            <span className="rsvp__switch-label">{v ? 'Yes, joyfully 🙏' : 'Sadly, no'}</span>
                          </button>
                        ))}
                      </div>
                    </div>

                    <AnimatePresence initial={false}>
                      {form.attending && (
                        <motion.div
                          key="yes"
                          className="rsvp__yes"
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.4, ease: EASE }}
                        >
                          <div className="rsvp__field">
                            <span className="rsvp__label" id={id('guests')}>Number of guests</span>
                            <div className="rsvp__stepper" role="group" aria-labelledby={id('guests')}>
                              <button type="button" className="rsvp__step" onClick={() => step(-1)} disabled={form.guests <= 1} aria-label="One fewer guest">−</button>
                              <div className="rsvp__count" aria-live="polite">
                                <AnimatePresence mode="popLayout" initial={false} custom={dir}>
                                  <motion.span
                                    key={form.guests}
                                    custom={dir}
                                    initial={{ y: dir * 26, opacity: 0, scale: 0.6 }}
                                    animate={{ y: 0, opacity: 1, scale: 1 }}
                                    exit={{ y: dir * -26, opacity: 0, scale: 0.6 }}
                                    transition={{ type: 'spring', stiffness: 400, damping: 26 }}
                                  >
                                    {form.guests}
                                  </motion.span>
                                </AnimatePresence>
                                <small>{form.guests > 1 ? 'guests' : 'guest'}</small>
                              </div>
                              <button type="button" className="rsvp__step" onClick={() => step(1)} disabled={form.guests >= 10} aria-label="One more guest">+</button>
                            </div>
                          </div>

                          <div className={`rsvp__field ${errors.events ? 'is-error' : ''}`}>
                            <div className="rsvp__label-row">
                              <span className="rsvp__label" id={id('events')}>Which functions?</span>
                              <button
                                type="button"
                                className="rsvp__all"
                                onClick={() => set('events', form.events.length === ALL.length ? [] : ALL)}
                              >
                                {form.events.length === ALL.length ? 'Clear all' : 'Select all'}
                              </button>
                            </div>
                            <div className="rsvp__chips" role="group" aria-labelledby={id('events')}>
                              {events.map((e) => {
                                const on = form.events.includes(e.id)
                                return (
                                  <motion.button
                                    key={e.id}
                                    type="button"
                                    className={`rsvp__chip ${on ? 'is-on' : ''}`}
                                    aria-pressed={on}
                                    onClick={() => toggleEvent(e.id)}
                                    whileTap={{ scale: 0.92 }}
                                    style={{ '--c1': e.colors[0], '--c2': e.colors[1] }}
                                    id={e.id === events[0].id ? id('events') + '-first' : undefined}
                                  >
                                    <span className="rsvp__chip-tick" aria-hidden="true">
                                      <svg viewBox="0 0 16 16">
                                        <motion.path
                                          d="M3 8.5l3 3 7-7"
                                          fill="none"
                                          stroke="currentColor"
                                          strokeWidth="2.2"
                                          strokeLinecap="round"
                                          strokeLinejoin="round"
                                          initial={false}
                                          animate={{ pathLength: on ? 1 : 0 }}
                                          transition={{ duration: 0.3 }}
                                        />
                                      </svg>
                                    </span>
                                    {shortName(e.name)}
                                  </motion.button>
                                )
                              })}
                            </div>
                            <AnimatePresence>
                              {errors.events && (
                                <motion.p className="rsvp__error" role="alert" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}>
                                  {errors.events}
                                </motion.p>
                              )}
                            </AnimatePresence>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    <Field label="A message for the couple" htmlFor={id('msg')}>
                      <textarea
                        id={id('msg')}
                        className="rsvp__input rsvp__textarea"
                        rows={3}
                        placeholder={`Blessings, wishes or a song request for ${groom.name} & ${bride.name}…`}
                        value={form.message}
                        onChange={(e) => set('message', e.target.value)}
                      />
                    </Field>

                    <motion.button type="submit" animate={shakeCtl} className="btn rsvp__submit" whileTap={{ scale: 0.96 }}>
                      <WhatsAppIcon />
                      Send RSVP on WhatsApp
                    </motion.button>
                    <p className="rsvp__fineprint">Opens WhatsApp with your reply ready — nothing is sent until you tap send.</p>
                  </motion.form>
                )}
              </AnimatePresence>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
