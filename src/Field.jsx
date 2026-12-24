import { useEffect, useRef } from 'react'
import { clamp, ease, mix, onFrame, stage, track } from './motion.js'
import { clusters, landscape, network, portrait, sphere, tunnel } from './shapes.js'
import portraitSmall from './assets/portrait-small.webp'

// All movement happens in the vertex shader. The page sends a few numbers each frame.
const vertex = `
precision highp float;
attribute vec4 a, b;
attribute vec3 rgb;
attribute vec2 seed;
uniform vec4 placeA, placeB;  // centre x, centre y, scale, opacity
uniform vec4 turnA, turnB;    // y rotation, x rotation, tunnel offset, path progress
uniform vec2 view, mouse, photo;
uniform float t, time, intro, reveal, dpr, size, lift;
uniform vec3 low, mid, high;
varying vec4 color;

vec3 put(vec4 p, vec4 place, vec4 turn) {
  vec3 q = p.xyz;
  if (turn.z > -1.) q.z = mod(q.z + turn.z, 6.) - 4.4;
  float c = cos(turn.x), s = sin(turn.x);
  q = vec3(q.x * c + q.z * s, q.y, q.z * c - q.x * s);
  c = cos(turn.y); s = sin(turn.y);
  q = vec3(q.x, q.y * c - q.z * s, q.z * c + q.y * s);
  return q * place.z + vec3(place.xy, 0.);
}
vec3 heat(float v) { return v < .5 ? mix(low, mid, v * 2.) : mix(mid, high, v * 2. - 1.); }
vec4 tint(vec4 p, float opacity, float path, float isPhoto) {
  float v = p.w > 1. ? 1. : p.w;
  if (p.w > 1. && isPhoto < .5) opacity *= step(p.w - 1., path) * 2.;
  if (isPhoto > .5) {
    if (p.w > 0.) return vec4(max(rgb, low * lift), reveal);
    float signal = p.w > -1.001 ? .55 : pow(max(0., sin((-p.w - 1.) * 3.1416 - time * 1.1 + p.x * 5.)), 10.);
    return vec4(mix(mid, high, signal), .34 + signal * .66);
  }
  return vec4(heat(v), opacity);
}
void main() {
  // Each point leaves at its own moment, so shapes dissolve instead of sliding.
  float m = smoothstep(seed.x * .45, seed.x * .45 + .55, t);
  vec3 p = mix(put(a, placeA, turnA), put(b, placeB, turnB), m);
  float loose = sin(m * 3.14159);
  float w = seed.y * 6.283;
  p += vec3(sin(w * 3. + time * .5), cos(w * 5. + time * .4), sin(w * 7.)) * loose * view.y * .2;
  p += vec3(cos(w * 9.), sin(w * 4.), seed.x * 1.4 - .4) * view.y * pow(1. - smoothstep(seed.x * .5, seed.x * .5 + .5, intro), 2.);
  p.xy += vec2(sin(time * .6 + w), cos(time * .5 + w * 2.)) * 1.3;

  float near = 1100. / max(60., 1100. - p.z);
  vec2 at = p.xy * near;
  vec2 away = at - mouse;
  at += normalize(away + .001) * 46. * exp(-dot(away, away) / 9000.) * seed.y;

  vec4 ca = tint(a, placeA.w, turnA.w, photo.x), cb = tint(b, placeB.w, turnB.w, photo.y);
  color = mix(ca, cb, m);
  // An activation sweeping through whichever shape is on screen.
  float pulse = pow(max(0., sin(mix(a.x, b.x, m) * 2.6 - time * 1.5)), 14.) * (1. - max(photo.x * (1. - m), photo.y * m));
  color.rgb = mix(color.rgb, high, pulse * .7);
  color.a *= smoothstep(960., 620., p.z) * smoothstep(-3400., -500., p.z) * (.55 + .45 * seed.y) * (1. + pulse);
  gl_Position = vec4(at / view * 2., 0., 1.);
  gl_PointSize = min(9., size * (.8 + 1.5 * seed.y * seed.y * seed.y + pulse * .7) * clamp(near, .55, 3.)) * dpr;
}`
const fragment = `
precision mediump float;
varying vec4 color;
uniform float glow;
void main() {
  float alpha = clamp(color.a, 0., 1.) * smoothstep(.5, .28, length(gl_PointCoord - .5));
  gl_FragColor = vec4(color.rgb * alpha, alpha * glow);
}`

const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255)
const themes = {
  dark: { hero: hex('#74305f'), page: hex('#1c1219'), ramp: ['#a04d88', '#f193aa', '#fbf3fa'].map(hex), glow: .45, lift: 1 },
  light: { hero: hex('#ecd9e7'), page: hex('#ffffff'), ramp: ['#d3a0c2', '#a12f6c', '#4d1a3e'].map(hex), glow: 1, lift: 0 },
}
const scenes = ['home', 'about', 'experience', 'projects', 'skills', 'contact']

function program(gl) {
  const p = gl.createProgram()
  for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]]) {
    const shader = gl.createShader(type)
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(p, shader)
  }
  gl.linkProgram(p)
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) || 'Shader failed to link')
  return p
}

export default function Field({ light, desk, onFail }) {
  const ref = useRef(null)
  const theme = useRef(null)
  theme.current = light ? themes.light : themes.dark

  useEffect(() => {
    const canvas = ref.current
    const gl = canvas.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'high-performance' })
    if (!gl) return onFail()
    let prog
    try { prog = program(gl) } catch (error) {
      console.error(error)
      return onFail()
    }
    gl.useProgram(prog)
    gl.enable(gl.BLEND)
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)

    const uniforms = {}
    for (const name of ['placeA', 'placeB', 'turnA', 'turnB', 'view', 'mouse', 'photo', 't', 'time', 'intro',
      'reveal', 'dpr', 'size', 'lift', 'low', 'mid', 'high', 'glow']) uniforms[name] = gl.getUniformLocation(prog, name)
    const attribute = Object.fromEntries(['a', 'b', 'rgb', 'seed'].map(n => [n, gl.getAttribLocation(prog, n)]))
    for (const location of Object.values(attribute)) gl.enableVertexAttribArray(location)

    const count = desk ? 21000 : 8500
    const upload = data => {
      const buffer = gl.createBuffer()
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
      gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW)
      return buffer
    }
    const point = (name, buffer, width) => {
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
      gl.vertexAttribPointer(attribute[name], width, gl.FLOAT, false, 0, 0)
    }
    const shapes = [clusters, clusters, landscape, tunnel, sphere, network].map(make => upload(make(count)))
    point('seed', upload(Float32Array.from({ length: count * 2 }, Math.random)), 2)
    point('rgb', upload(new Float32Array(count * 3).fill(1)), 3)

    let ready = false, gone = false
    const image = new Image()
    image.onload = () => {
      if (gone) return
      const { points, rgb } = portrait(count, image)
      shapes[0] = upload(points)
      point('rgb', upload(rgb), 3)
      ready = true
      stage.born = performance.now()
    }
    image.src = portraitSmall

    const photoBox = document.querySelector('.hero-photo')
    const sphereBox = document.querySelector('.skill-space')
    const boxes = scenes.map(id => track(document.getElementById(id)))
    const foot = track(document.querySelector('.contact-foot'))
    let width = 0, height = 0, dpr = 1, spot = null
    function layout() {
      width = canvas.clientWidth
      height = canvas.clientHeight
      dpr = Math.min(window.devicePixelRatio || 1, desk ? 1.75 : 1.5)
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      gl.viewport(0, 0, canvas.width, canvas.height)
      // offset* ignores transforms. The hero stage is pinned, so this is a screen position.
      spot = [
        photoBox.offsetLeft + photoBox.offsetWidth / 2 - width / 2,
        height / 2 - photoBox.offsetTop - photoBox.offsetHeight / 2,
        photoBox.offsetHeight,
      ]
    }
    const observer = new ResizeObserver(layout)
    observer.observe(canvas)
    observer.observe(photoBox)
    layout()

    const pointer = { x: 9999, y: 9999 }
    const move = e => {
      if (e.pointerType !== 'mouse') return
      pointer.x = e.clientX - width / 2
      pointer.y = height / 2 - e.clientY
    }
    const leave = () => { pointer.x = pointer.y = 9999 }
    window.addEventListener('pointermove', move, { passive: true })
    document.documentElement.addEventListener('pointerleave', leave)
    const lost = e => { e.preventDefault(); onFail() }
    canvas.addEventListener('webglcontextlost', lost)

    // Position and rotation of each scene: [x, y, scale, opacity], [ry, rx, tunnel, path].
    function pose(i, y, vh, time) {
      const box = boxes[i].box
      const through = clamp((y - box.top + vh * .3) / Math.max(1, box.height - vh * .3))
      const sway = Math.sin(time * .25)
      switch (i) {
        case 0: return [[...spot, 1], [0, 0, -9, 1]]
        case 1: return desk
          ? [[-width * .2, 0, width * .36, .6], [time * .08 + through * 1.4, .2, -9, 1]]
          : [[0, height * .12, width * .62, .45], [time * .08 + through * 1.6, .2, -9, 1]]
        case 2: return desk
          ? [[-width * .3, -height * .13, width * .185, .95 - ease(.72, .88, through) * .75], [-.5 + sway * .16 + through * .9, .52, -9, through * 1.15]]
          : [[0, height * .2, width * .5, .5], [-.5 + sway * .16 + through * 1.2, .6, -9, through * 1.3]]
        case 3: return [[0, 0, Math.max(width, height) * (desk ? .52 : .6), desk ? .85 : .55],
          [0, 0, desk ? stage.deck * 1.5 + time * .06 : through * 4 + time * .06, 1]]
        case 4: {
          if (desk && sphereBox) {
            const top = boxes[4].box.top + sphereBox.offsetTop - y
            return [[sphereBox.offsetLeft + sphereBox.offsetWidth / 2 - width / 2,
              height / 2 - top - sphereBox.offsetHeight / 2, sphereBox.offsetHeight * .43, .6],
            [stage.sphere.ry, stage.sphere.rx, -9, 1]]
          }
          return [[width * .2, height * .22, width * .5, .5], [time * .15 + through * 2, .3, -9, 1]]
        }
        default: return desk
          ? [[width * .28, -height * .1, width * .185, .9], [.5 + sway * .35, .15, -9, 1]]
          : [[0, height / 2 - (foot.box.top + 100 - y), Math.min(width * .36, 125), .85], [.5 + sway * .4, .2, -9, 1]]
      }
    }

    const off = onFrame(({ y, now, vh }) => {
      const colors = theme.current
      const time = now / 1000 % 5000
      let i = 0, t = 0
      for (let n = 1; n < scenes.length; n++) {
        const top = boxes[n].box.top
        const from = n === 1 ? vh * .12 : top - vh * .95
        const to = n === 1 ? top - vh * .35 : top - vh * .15
        if (y >= from) { i = n - 1; t = clamp((y - from) / (to - from)) }
      }
      const [placeA, turnA] = pose(i, y, vh, time)
      const [placeB, turnB] = pose(i + 1, y, vh, time)
      // The page takes the hero colour at both ends and goes dark in between.
      const plum = i === 0 ? 1 - ease(.25, .9, t) : i === scenes.length - 2 ? ease(.3, .9, t) : 0
      gl.clearColor(...colors.page.map((c, k) => mix(c, colors.hero[k], plum)), 1)
      gl.clear(gl.COLOR_BUFFER_BIT)
      if (!ready) return

      point('a', shapes[i], 4)
      point('b', shapes[i + 1], 4)
      gl.uniform4fv(uniforms.placeA, placeA)
      gl.uniform4fv(uniforms.placeB, placeB)
      gl.uniform4fv(uniforms.turnA, turnA)
      gl.uniform4fv(uniforms.turnB, turnB)
      gl.uniform2f(uniforms.view, width, height)
      gl.uniform2f(uniforms.mouse, pointer.x, pointer.y)
      gl.uniform2f(uniforms.photo, i === 0 ? 1 : 0, 0)
      gl.uniform1f(uniforms.t, t)
      gl.uniform1f(uniforms.time, time)
      gl.uniform1f(uniforms.intro, clamp((now - stage.born) / 1500))
      gl.uniform1f(uniforms.reveal, Math.max(ease(0, .16, stage.hero), 1 - ease(1300, 2100, now - stage.born)))
      gl.uniform1f(uniforms.dpr, dpr)
      gl.uniform1f(uniforms.size, desk ? 2.1 : 1.9)
      gl.uniform1f(uniforms.glow, colors.glow)
      gl.uniform1f(uniforms.lift, colors.lift)
      gl.uniform3fv(uniforms.low, colors.ramp[0])
      gl.uniform3fv(uniforms.mid, colors.ramp[1])
      gl.uniform3fv(uniforms.high, colors.ramp[2])
      gl.drawArrays(gl.POINTS, 0, count)
    })

    return () => {
      gone = true
      off()
      observer.disconnect()
      boxes.forEach(b => b.stop())
      foot.stop()
      window.removeEventListener('pointermove', move)
      document.documentElement.removeEventListener('pointerleave', leave)
      canvas.removeEventListener('webglcontextlost', lost)
      gl.getExtension('WEBGL_lose_context')?.loseContext()
    }
  }, [desk])

  return <canvas ref={ref} key={desk ? 'desk' : 'phone'} className="field" aria-hidden="true" />
}
