import { createContext, useCallback, useContext, useEffect, useState } from 'react'

/* Invite-wide state: has the envelope been opened? Sections whose intro
   animation should wait for the envelope (e.g. the Hero) read `opened`.
   `?skip=1` in the URL starts with the envelope already open (used by screenshots). */
const InviteCtx = createContext({ opened: true, open: () => {}, musicOn: false, setMusicOn: () => {} })

export function InviteProvider({ children }) {
  const skip = typeof window !== 'undefined' && new URLSearchParams(window.location.search).has('skip')
  const [opened, setOpened] = useState(skip)
  const [musicOn, setMusicOn] = useState(false)

  useEffect(() => {
    document.body.classList.toggle('is-locked', !opened)
  }, [opened])

  const open = useCallback(() => {
    setOpened(true)
    window.scrollTo(0, 0)
    window.dispatchEvent(new CustomEvent('invite:open'))
  }, [])

  return <InviteCtx.Provider value={{ opened, open, musicOn, setMusicOn }}>{children}</InviteCtx.Provider>
}

export const useInvite = () => useContext(InviteCtx)
