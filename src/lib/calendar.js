import { WEDDING } from '../data/wedding'

const pad = (n) => String(n).padStart(2, '0')
const utc = (d) =>
  `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}T${pad(d.getUTCHours())}${pad(d.getUTCMinutes())}${pad(d.getUTCSeconds())}Z`
const esc = (s) => String(s).replace(/\\/g, '\\\\').replace(/([,;])/g, '\\$1').replace(/\n/g, '\\n')

function event() {
  const start = new Date(WEDDING.date.iso)
  const end = new Date(start.getTime() + 5 * 3600 * 1000)
  const { groom, bride, venue } = WEDDING
  return {
    start,
    end,
    title: `${groom.name} & ${bride.name} — Wedding`,
    location: `${venue.name}, ${venue.address}`,
    details: `Pheras at ${WEDDING.date.pheras}. Directions: ${venue.mapsUrl}`,
  }
}

/** Google Calendar "add event" link (works on every phone, opens in a new tab). */
export function googleCalendarUrl() {
  const e = event()
  const q = new URLSearchParams({
    action: 'TEMPLATE',
    text: e.title,
    dates: `${utc(e.start)}/${utc(e.end)}`,
    details: e.details,
    location: e.location,
  })
  return `https://calendar.google.com/calendar/render?${q.toString()}`
}

/** .ics file as a data: URL (Apple Calendar / Outlook). */
export function icsDataUrl() {
  const e = event()
  const lines = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Wedding Invite//EN', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${utc(e.start)}-wedding@invite`,
    `DTSTAMP:${utc(new Date())}`,
    `DTSTART:${utc(e.start)}`,
    `DTEND:${utc(e.end)}`,
    `SUMMARY:${esc(e.title)}`,
    `LOCATION:${esc(e.location)}`,
    `DESCRIPTION:${esc(e.details)}`,
    'BEGIN:VALARM', 'TRIGGER:-P1D', 'ACTION:DISPLAY', `DESCRIPTION:${esc(e.title)}`, 'END:VALARM',
    'END:VEVENT', 'END:VCALENDAR',
  ]
  return 'data:text/calendar;charset=utf-8,' + encodeURIComponent(lines.join('\r\n'))
}
