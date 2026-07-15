import { useEffect, useRef, useState } from 'react'

export interface Size {
  w: number
  h: number
}

/**
 * Observes an element's rendered size. The canvases need real pixel dimensions
 * to size their backing stores correctly, and CSS-only sizing would leave them
 * blurry on high-DPR displays.
 */
export function useElementSize<T extends HTMLElement>(): [React.RefObject<T>, Size] {
  const ref = useRef<T>(null)
  const [size, setSize] = useState<Size>({ w: 0, h: 0 })

  useEffect(() => {
    const el = ref.current
    if (!el) return

    const ro = new ResizeObserver((entries) => {
      const box = entries[0]?.contentRect
      if (!box) return
      setSize((prev) =>
        Math.abs(prev.w - box.width) < 0.5 && Math.abs(prev.h - box.height) < 0.5
          ? prev
          : { w: box.width, h: box.height },
      )
    })

    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  return [ref, size]
}
