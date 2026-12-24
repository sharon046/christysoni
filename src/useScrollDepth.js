import { useEffect } from 'react'

const clamp = value => Math.max(0, Math.min(1, value))

// Measure the layout box so a 3D transform never affects its own progress.
function pageTop(element) {
  let top = element.offsetTop
  for (let parent = element.offsetParent; parent; parent = parent.offsetParent) {
    top += parent.offsetTop + parent.clientTop
  }
  return top
}

export default function useScrollDepth(enabled) {
  useEffect(() => {
    const root = document.documentElement
    const elements = [...document.querySelectorAll('[data-depth]')]
    function clear() {
      root.style.removeProperty('--page-progress')
      for (const { style } of elements) {
        style.removeProperty('--enter')
        style.removeProperty('--exit')
        style.removeProperty('--through')
      }
    }
    if (!enabled) {
      clear()
      return
    }

    let frame = null
    let disposed = false
    let dirty = true
    let viewport, range, boxes

    function update() {
      frame = null
      if (disposed) return
      if (dirty) {
        viewport = Math.max(1, window.innerHeight)
        range = Math.max(1, root.scrollHeight - viewport)
        boxes = elements.map(element => ({
          style: element.style,
          top: pageTop(element),
          height: Math.max(1, element.offsetHeight),
        }))
        dirty = false
      }

      const scroll = window.scrollY
      root.style.setProperty('--page-progress', clamp(scroll / range).toFixed(5))
      for (const box of boxes) {
        const { top, height, style } = box
        const distance = viewport + scroll - top
        const through = clamp(distance / (viewport + height))
        if (box.previous === through) continue
        box.previous = through

        const enter = clamp(distance / (viewport * 0.45))
        style.setProperty('--enter', (enter * enter * (3 - 2 * enter)).toFixed(4))
        style.setProperty('--exit', clamp((scroll - top) / height).toFixed(4))
        style.setProperty('--through', through.toFixed(4))
      }
    }

    function schedule() {
      if (!disposed && frame === null) frame = requestAnimationFrame(update)
    }
    function remeasure() {
      dirty = true
      schedule()
    }

    update()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', remeasure)
    const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(remeasure) : null
    observer?.observe(document.body)
    for (const element of elements) observer?.observe(element)

    return () => {
      disposed = true
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', remeasure)
      observer?.disconnect()
      if (frame !== null) cancelAnimationFrame(frame)
      clear()
    }
  }, [enabled])
}
