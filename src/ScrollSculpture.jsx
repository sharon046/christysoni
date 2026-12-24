import { useEffect, useRef } from 'react'
import { useScroll, useSpring } from 'framer-motion'

const { sin, cos, PI } = Math
const tau = PI * 2
const mix = (a, b, t) => a + (b - a) * t
const smooth = t => t * t * (3 - 2 * t)

// All surfaces share a parameter grid, so a vertex keeps its identity as
// scrolling pulls one surface apart and reassembles the next.
const surfaces = {
  ribbon(u, v) {
    const r = .84 + .21 * cos(v + 2 * u)
    return [r * cos(u) * 1.35, r * sin(u) * .8, .45 * sin(3 * u) + .26 * sin(v)]
  },
  blossom(u, v) {
    const r = .62 + .3 * cos(5 * u + v * .45) + .11 * sin(v)
    return [r * cos(u), r * sin(u), .28 * sin(v) + .2 * cos(5 * u)]
  },
  helix(u, v) {
    const angle = u * 2.4 + (v >= PI ? PI : 0)
    const r = .38 + .13 * cos(2 * v)
    return [r * cos(angle), (u / PI - 1) * 1.12, r * sin(angle) + .13 * sin(2 * v)]
  },
  sphere(u, v) {
    const a = v / 2
    return [cos(u) * sin(a), cos(a), sin(u) * sin(a)]
  },
  knot(u, v) {
    const r = .65 + .28 * cos(u * 3) + .125 * cos(v)
    return [r * cos(2 * u), r * sin(2 * u), .34 * sin(u * 3) + .15 * sin(v)]
  },
  diamond(u, v) {
    const y = v / PI - 1
    const r = (1 - Math.abs(y)) * .92
    const facet = Math.cos(PI / 5) / Math.cos(u % (tau / 5) - PI / 5)
    return [r * facet * cos(u), y * 1.2, r * facet * sin(u)]
  },
  infinity(u, v) {
    const r = .87 + .14 * cos(v)
    return [r * sin(u) * 1.3, r * sin(u * 2) * .53, .38 * cos(u) + .14 * sin(v)]
  },
}

function mesh(columns, rows) {
  return Object.fromEntries(Object.entries(surfaces).map(([name, point]) => {
    const points = new Float32Array(rows * columns * 3)
    for (let i = 0; i < columns * rows; i++) {
      const u = tau * (i % columns) / (columns - 1)
      const v = tau * Math.floor(i / columns) / rows
      points.set(point(u, v), i * 3)
    }
    return [name, points]
  }))
}

export default function ScrollSculpture({ light }) {
  const canvas = useRef(null)
  const { scrollY } = useScroll()
  const progress = useSpring(scrollY, { stiffness: 155, damping: 26, mass: .75 })

  useEffect(() => {
    const node = canvas.current
    const ctx = node.getContext('2d')
    const sections = ['home', 'about', 'experience', 'projects', 'skills', 'recognition', 'contact']
      .map(id => document.getElementById(id))
    let width, height, keyframes, columns, rows, shapes, projected, frame
    let last = 0
    const colors = light ? ['#825b25', '#b59052', '#583613'] : ['#e4b971', '#cc9c60', '#fff2c4']

    function layout() {
      width = node.clientWidth
      height = node.clientHeight
      const small = width <= 840
      const dpr = Math.min(window.devicePixelRatio, 1.75)
      node.width = Math.round(width * dpr)
      node.height = Math.round(height * dpr)
      ctx.scale(dpr, dpr)
      columns = small ? 60 : 90
      rows = small ? 20 : 32
      shapes = mesh(columns, rows)
      projected = new Float32Array(columns * rows * 3)
      const [home, about, work, projects, skills, awards, contact] = sections.map(el => el.offsetTop)
      const end = document.documentElement.scrollHeight - height
      const wide = Math.min(width / 1450, 1)
      const focus = small ? .205 : .29
      const spread = small ? 1 : wide
      // Scroll offset, geometry, screen position, radius and light intensity.
      keyframes = [
        [home, 'ribbon', small ? .5 : .735, .48, small ? .49 : .43, .33],
        [about - .56 * height, 'blossom', small ? .75 : .83, .62, .21, .46],
        [about + .2 * height, 'blossom', .08, .5, .32, .31],
        [work - .13 * height, 'helix', small ? .92 : .79, focus, small ? .14 : .129, .69],
        [work + .27 * height, 'helix', .14, .49, .29, small ? .14 : .34],
        [projects - .51 * height, 'sphere', .85, .74, .23, .43],
        [projects - .09 * height, 'sphere', small ? .84 : .77, focus, small ? .105 : .125, .8],
        [projects + .32 * height, 'knot', .18, .56, .32, .28],
        [skills - .13 * height, 'knot', small ? .84 : .77, focus, small ? .115 : .135, .78],
        [skills + .36 * height, 'infinity', .53, .4, .31, .17],
        [awards - .3 * height, 'diamond', .51, .35, .18, .42],
        [contact - .46 * height, 'diamond', .09, .51, .28, .25],
        [end, 'infinity', .5, .49, .56, .22],
      ].filter(([p], i, all) => i === 0 || i === all.length - 1 || (p > 0 && p < end - 40))
        .sort((a, b) => a[0] - b[0])
      for (const key of keyframes) key[4] *= Math.min(height, width * .93) * (small ? 1 : .85 + spread * .15)
    }

    function paint(now) {
      frame = requestAnimationFrame(paint)
      if (now - last < 1000 / 33) return
      last = now
      const scroll = Math.max(0, progress.get())
      let n = 1
      while (n < keyframes.length - 1 && scroll > keyframes[n][0]) n++
      const a = keyframes[n - 1], b = keyframes[n]
      const t = smooth(Math.min(1, Math.max(0, (scroll - a[0]) / Math.max(1, b[0] - a[0]))))
      const position = i => mix(a[i], b[i], t)
      const from = shapes[a[1]], to = shapes[b[1]]
      const time = now / 1000
      const rad = position(4)
      const cx = width * position(2), cy = height * position(3) + 7 * sin(time * .85)
      const angle = time * .24 + scroll * .0035
      const rotation = .4 * sin(angle * .68) + .16
      const tilt = .54 * sin(angle * 1.14)
      const c = cos(angle), s = sin(angle), ct = cos(tilt), st = sin(tilt)
      const cr = cos(rotation), sr = sin(rotation)
      const burst = from === to ? 0 : sin(t * PI)
      ctx.clearRect(0, 0, width, height)
      const opacity = position(5) * (light ? .78 : 1)
      for (let i = 0; i < from.length; i += 3) {
        const x = mix(from[i], to[i], t) + burst * .33 * sin(i * 34.37)
        const y = mix(from[i+1], to[i+1], t) + burst * .33 * cos(i * 23.19)
        const z = mix(from[i+2], to[i+2], t) + burst * .56 * sin(i * 17.21)
        const xx = x * c + z * s, zz = z * c - x * s
        const yy = y * ct - zz * st, depth = zz * ct + y * st
        const zoom = 3.8 / (3.8 - depth)
        projected[i] = cx + (xx * cr - yy * sr) * zoom * rad
        projected[i+1] = cy + (xx * sr + yy * cr) * zoom * rad
        projected[i+2] = zoom
      }
      // Fade the connecting strands as the points scatter.
      ctx.strokeStyle = colors[0]
      ctx.globalAlpha = opacity * .48 * (1 - burst) ** 3
      ctx.lineWidth = .7
      ctx.beginPath()
      for (let i = 0; i < projected.length; i += 3) {
        const col = (i / 3) % columns
        const x = projected[i], y = projected[i+1]
        if (col === 0) ctx.moveTo(x, y)
        else ctx.lineTo(x, y)
        if (i >= columns * 3 && col % 5 === 0) {
          ctx.lineTo(projected[i-columns*3], projected[i-columns*3+1])
          ctx.moveTo(x, y)
        }
      }
      ctx.stroke()
      for (let i = 0; i < projected.length; i += 3) {
        const x = projected[i], y = projected[i+1], z = projected[i+2]
        const bright = i % 39 === 0
        const r = (bright ? 2.3 : 1.16) * z
        ctx.globalAlpha = Math.min(1, opacity * z * z * (bright ? 1.7 : .94))
        ctx.fillStyle = bright ? colors[2] : colors[z < 1 ? 1 : 0]
        ctx.fillRect(x - r / 2, y - r / 2, r, r)
      }
    }

    const resize = new ResizeObserver(layout)
    resize.observe(document.body)
    resize.observe(node)
    layout()
    frame = requestAnimationFrame(paint)
    return () => {
      cancelAnimationFrame(frame)
      resize.disconnect()
    }
  }, [progress, light])

  return <canvas aria-hidden="true" className="scroll-sculpture" ref={canvas}/>
}
