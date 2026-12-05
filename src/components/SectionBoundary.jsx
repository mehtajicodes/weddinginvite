import { Component, Suspense } from 'react'

/* Isolates each section: a crash or failed chunk in one section never blanks the whole invite. */
class Boundary extends Component {
  state = { err: null }
  static getDerivedStateFromError(err) { return { err } }
  componentDidCatch(err) { console.error(`[section:${this.props.id}]`, err) }
  render() { return this.state.err ? null : this.props.children }
}

export default function SectionBoundary({ id, children }) {
  return (
    <Boundary id={id}>
      <Suspense fallback={<div className="sec-lazy" data-pending={id} />}>{children}</Suspense>
    </Boundary>
  )
}
