import { useEffect, useState } from 'react'

export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v))
export const mix = (a, b, t) => a + (b - a) * t
export const ease = (a, b, v) => {
  const t = clamp((v - a) / (b - a))
  return t * t * (3 - 2 * t)
}

// Values shared between the page and the WebGL field, written once per frame.
export const stage = {
  born: 0,          // when the animated scene started
  hero: 0,          // 0–1 through the pinned hero
  deck: 0,          // which project is in front, as a float
  sphere: { ry: 0, rx: 0 },
}

// One requestAnimationFrame loop drives everything that follows the scroll.
const listeners = new Set()
const touch = window.matchMedia('(pointer: coarse)')
let raf = 0, last = 0, y = 0

function tick(now) {
  raf = requestAnimationFrame(tick)
  const dt = Math.min(50, now - last)
  last = now
  const gap = window.scrollY - y
  // Touch scrolling already has inertia. A wheel moves in steps, so ease it.
  y = touch.matches || Math.abs(gap) < .4 || Math.abs(gap) > window.innerHeight * 2.5
    ? window.scrollY : y + gap * (1 - Math.exp(-dt / 85))
  for (const listener of listeners) listener({ y, now, dt, vw: window.innerWidth, vh: window.innerHeight })
}

export function onFrame(listener) {
  listeners.add(listener)
  if (!raf) {
    y = window.scrollY
    last = performance.now()
    raf = requestAnimationFrame(tick)
  }
  return () => {
    listeners.delete(listener)
    if (!listeners.size) {
      cancelAnimationFrame(raf)
      raf = 0
    }
  }
}

// Layout position, unaffected by transforms, so an effect never feeds itself.
function pageTop(el) {
  let top = 0
  for (; el; el = el.offsetParent) top += el.offsetTop
  return top
}

// Keeps an element's page position current without reading layout every frame.
export function track(el) {
  const box = { top: 0, height: 1 }
  const measure = () => {
    box.top = pageTop(el)
    box.height = Math.max(1, el.offsetHeight)
  }
  measure()
  const observer = new ResizeObserver(measure)
  observer.observe(document.body)
  observer.observe(el)
  return { box, stop: () => observer.disconnect() }
}

// Calls draw(el, distance scrolled past the top, height, frame) while el is near the screen.
export function useScrollEffect(ref, draw, active) {
  useEffect(() => {
    if (!active) return
    const el = ref.current
    const { box, stop } = track(el)
    let settled = false
    const off = onFrame(frame => {
      const past = frame.y - box.top
      const near = past > -frame.vh * 1.3 && past < box.height + frame.vh * .3
      if (!near && settled) return
      settled = !near
      draw(el, past, box.height, frame)
    })
    return () => { off(); stop() }
  }, [active])
}

export function useMedia(query) {
  const [matches, set] = useState(() => window.matchMedia(query).matches)
  useEffect(() => {
    const media = window.matchMedia(query)
    const update = () => set(media.matches)
    update()
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [query])
  return matches
}
