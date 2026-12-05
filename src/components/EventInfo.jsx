import Reveal from './Reveal.jsx'
import { googleCalLink } from '../lib/calendar.js'

const I = {
  date: <path d="M7 3v3M17 3v3M4 8h16M5 5h14a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z" />,
  time: <path d="M12 7v5l3 2M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z" />,
  venue: <path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21zM12 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z" />,
  dress: <path d="M9 3l3 3 3-3 4 3-2 4-2-1v12H9V9l-2 1-2-4z" />,
}
const Icon = ({ k }) => (
  <svg className="event-info__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{I[k]}</svg>
)

/* Shared details card for a function. Theme it from the section's CSS:
   .haldi .event-info { --ei-bg; --ei-ink; --ei-accent; --ei-line } */
export default function EventInfo({ ev, className = '' }) {
  return (
    <Reveal variant="up" className={`event-info ${className}`}>
      <Reveal as="ul" stagger={0.1} className="event-info__rows">
        <Reveal.Item as="li" variant="left" className="event-info__row">
          <Icon k="date" />
          <div><div className="event-info__label">Date</div><div className="event-info__value">{ev.dateText}</div></div>
        </Reveal.Item>
        <Reveal.Item as="li" variant="left" className="event-info__row">
          <Icon k="time" />
          <div><div className="event-info__label">Time</div><div className="event-info__value">{ev.time}</div></div>
        </Reveal.Item>
        <Reveal.Item as="li" variant="left" className="event-info__row">
          <Icon k="venue" />
          <div><div className="event-info__label">Venue</div><div className="event-info__value">{ev.venue}<small>{ev.address}</small></div></div>
        </Reveal.Item>
        <Reveal.Item as="li" variant="left" className="event-info__row">
          <Icon k="dress" />
          <div>
            <div className="event-info__label">Dress code
              <span className="event-info__swatches" aria-hidden="true">{ev.colors?.map((c) => <i key={c} style={{ background: c }} />)}</span>
            </div>
            <div className="event-info__value">{ev.dress}</div>
          </div>
        </Reveal.Item>
      </Reveal>
      <div className="event-info__actions">
        <a className="btn" href={googleCalLink(ev)} target="_blank" rel="noreferrer">Add to calendar</a>
        <a className="btn btn--ghost" href={ev.maps} target="_blank" rel="noreferrer">Directions</a>
      </div>
    </Reveal>
  )
}
