import Reveal from './Reveal.jsx'
import { Divider } from './Ornaments.jsx'

/* Standard animated section heading. Theme with CSS vars on an ancestor:
   --sh-accent (kicker/hindi/divider), --sh-title, --sh-sub. */
export default function SectionHead({ hindi, kicker, title, sub, className = '' }) {
  return (
    <Reveal stagger={0.12} className={`sec-head ${className}`}>
      {hindi && <Reveal.Item variant="down" className="sec-head__hindi" lang="hi">{hindi}</Reveal.Item>}
      {kicker && <Reveal.Item variant="up" className="sec-head__kicker">{kicker}</Reveal.Item>}
      {title && <Reveal.Item as="h2" variant="blur" className="sec-head__title">{title}</Reveal.Item>}
      {sub && <Reveal.Item as="p" variant="up" className="sec-head__sub">{sub}</Reveal.Item>}
      <Reveal.Item variant="zoom"><Divider /></Reveal.Item>
    </Reveal>
  )
}
