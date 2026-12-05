import { WEDDING } from '../data/wedding.js'

const stamp = (iso) => new Date(iso).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')

/* Google Calendar "add event" link for an event from WEDDING.events */
export function googleCalLink(ev) {
  const p = new URLSearchParams({
    action: 'TEMPLATE',
    text: `${ev.name} — ${WEDDING.groom.name} weds ${WEDDING.bride.name}`,
    dates: `${stamp(ev.start)}/${stamp(ev.end)}`,
    details: `${ev.tagline}\nDress code: ${ev.dress}\n${WEDDING.hashtag}`,
    location: `${ev.venue}, ${ev.address}`,
  })
  return `https://calendar.google.com/calendar/render?${p}`
}

/* Download a .ics file (works with Apple/Outlook calendars). Pass one event or an array. */
export function downloadIcs(events) {
  const list = Array.isArray(events) ? events : [events]
  const esc = (s) => String(s).replace(/([,;\\])/g, '\\$1').replace(/\n/g, '\\n')
  const body = list
    .map((ev) => [
      'BEGIN:VEVENT',
      `UID:${ev.id}-${stamp(ev.start)}@ramanwedsradhika`,
      `DTSTAMP:${stamp(new Date().toISOString())}`,
      `DTSTART:${stamp(ev.start)}`,
      `DTEND:${stamp(ev.end)}`,
      `SUMMARY:${esc(`${ev.name} — ${WEDDING.groom.name} weds ${WEDDING.bride.name}`)}`,
      `LOCATION:${esc(`${ev.venue}, ${ev.address}`)}`,
      `DESCRIPTION:${esc(`${ev.tagline}\nDress code: ${ev.dress}`)}`,
      'END:VEVENT',
    ].join('\r\n'))
    .join('\r\n')
  const ics = `BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//RamanWedsRadhika//Invite//EN\r\n${body}\r\nEND:VCALENDAR`
  const url = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }))
  const a = Object.assign(document.createElement('a'), { href: url, download: list.length > 1 ? 'raman-radhika-wedding.ics' : `${list[0].id}.ics` })
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export const eventById = (id) => WEDDING.events.find((e) => e.id === id)
