import { useEffect, useRef, useState } from 'react'

/**
 * Fires once when an element first reaches the viewport.
 *
 * The function demos animate on arrival rather than on mount — an ingestion
 * sequence that played while the reader was still in the hero has simply not
 * happened as far as they are concerned. Latching on means scrolling back does
 * not replay it, which reads as a loop rather than as an event.
 */
export function useInView<T extends HTMLElement>(threshold = 0.35): [React.RefObject<T>, boolean] {
  const ref = useRef<T>(null)
  const [seen, setSeen] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return

    // Reduced motion: skip the reveal and show the settled state immediately.
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setSeen(true)
      return
    }

    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setSeen(true)
          io.disconnect()
        }
      },
      { threshold },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [threshold])

  return [ref, seen]
}
