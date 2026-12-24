// Point clouds for the background field. Each returns count × [x, y, z, value].
// The value (0–1) picks a colour from the heat ramp.
const { PI, sin, cos, sqrt, random, exp, floor } = Math
const TAU = PI * 2
const bell = () => sqrt(-2 * Math.log(1 - random())) * cos(TAU * random())

function cloud(count, point) {
  const out = new Float32Array(count * 4)
  for (let i = 0; i < count; i++) out.set(point(i), i * 4)
  return out
}

// Evenly spread directions. The skill groups use the same ones, so labels and points line up.
export function direction(i, n = 8) {
  const y = 1 - (i + .5) * 2 / n
  const r = sqrt(1 - y * y), a = i * 2.39996
  return [cos(a) * r, y, sin(a) * r]
}

// Points inside the photo's silhouette, plus a neural graph wired around it.
// Graph points have a value from -1 to -2, their position along a connection.
export function portrait(count, image) {
  const w = 130, h = Math.round(w * image.naturalHeight / image.naturalWidth)
  const canvas = Object.assign(document.createElement('canvas'), { width: w, height: h })
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  ctx.drawImage(image, 0, 0, w, h)
  const { data } = ctx.getImageData(0, 0, w, h)
  const inside = []
  for (let i = 0; i < w * h; i++) if (data[i * 4 + 3] > 150) inside.push(i)
  const nodes = Array.from({ length: 64 }, (_, i) => {
    const a = i * 2.39996, r = .42 + (i * 7 % 16) / 16 * .5
    // Above the middle the graph stays close to her, clear of the text on either side.
    const y = sin(a) * r * .62 + .06
    return [cos(a) * r * (y > .02 ? .56 : 1.12), y, -.15 - random() * .55]
  })
  const edges = nodes.flatMap((from, i) => nodes
    .map((to, j) => [Math.hypot(from[0] - to[0], from[1] - to[1], from[2] - to[2]), j])
    .sort((p, q) => p[0] - q[0]).slice(1, 4).filter(([, j]) => j > i || random() < .4).map(([, j]) => [from, nodes[j]]))
  const rgb = new Float32Array(count * 3)
  const points = cloud(count, i => {
    if (i % 10 === 0) {
      const [x, y, z] = nodes[i / 10 % nodes.length]
      return [x + bell() * .005, y + bell() * .005, z, -1]
    }
    if (i % 3 === 0) {
      const [from, to] = edges[i / 3 % edges.length], s = random()
      return [0, 1, 2].map(k => from[k] + (to[k] - from[k]) * s).concat(-1 - s)
    }
    const p = inside[floor(random() * inside.length)]
    rgb.set([data[p * 4] / 255, data[p * 4 + 1] / 255, data[p * 4 + 2] / 255], i * 3)
    return [((p % w + random()) / w - .5) * w / h, .5 - (floor(p / w) + random()) / h, bell() * .008, 1]
  })
  return { points, rgb }
}

// Raw data separating into classes.
export function clusters(count) {
  const centers = [[-.62, .3, .1, .15], [.5, .45, -.3, .55], [.1, -.5, .25, .95]]
  return cloud(count, i => {
    if (i % 6 === 0) return [bell() * .8, bell() * .6, bell() * .6, random()]
    const [x, y, z, v] = centers[i % 3]
    return [x + bell() * .19, y + bell() * .17, z + bell() * .19, v]
  })
}

// A loss landscape, with the path gradient descent takes across it.
const loss = (x, z) => .42 * sin(x * 2.5 + .6) * cos(z * 2.1) + .2 * sin(x * 4.6 - z * 2.7)
  - .62 * exp(-((x - .55) ** 2 + (z - .4) ** 2) * 3.2) + .28 * exp(-((x + .75) ** 2 + (z + .6) ** 2) * 4)
export function landscape(count) {
  const steps = [[-.68, -.52]]
  let vx = 0, vz = 0
  for (let i = 0; i < 260; i++) {
    const [x, z] = steps[i], d = .001
    vx = vx * .9 - (loss(x + d, z) - loss(x - d, z)) / (2 * d) * .0016
    vz = vz * .9 - (loss(x, z + d) - loss(x, z - d)) / (2 * d) * .0016
    steps.push([x + vx, z + vz])
  }
  const path = floor(count * .055), n = floor(sqrt(count - path))
  return cloud(count, i => {
    if (i < path) {
      const s = i / path, [x, z] = steps[floor(s * 260)]
      return [x + bell() * .007, loss(x, z) + .035 + bell() * .007, z + bell() * .007, 1.001 + s]
    }
    const k = i - path
    const x = ((k % n) / n - .5) * 2.7, z = ((floor(k / n) % n) / n - .5) * 2.7
    const y = loss(x, z)
    return [x, y, z, Math.min(1, Math.max(0, .52 + y * .8))]
  })
}

// The project cards fly down this. Its z axis repeats every 6 units.
export function tunnel(count) {
  return cloud(count, i => {
    const ring = i % 5 < 2
    const spoke = floor(random() * 20)
    const a = ring ? random() * TAU : spoke / 20 * TAU
    const z = ring ? floor(random() * 12) * .5 : random() * 6
    return [cos(a) * 1.15, sin(a) * .85, z, ring ? .25 : (spoke * 7 % 20) / 20]
  })
}

// An embedding space with one dense region for each skill group.
export function sphere(count) {
  return cloud(count, i => {
    if (i % 2) {
      const [x, y, z] = direction(i, count)
      return [x, y, z, .12]
    }
    const g = (i / 2) % 8, [x, y, z] = direction(g)
    const p = [x + bell() * .2, y + bell() * .2, z + bell() * .2]
    const l = Math.hypot(...p), r = .97 + random() * .06
    return [p[0] / l * r, p[1] / l * r, p[2] / l * r, .35 + g / 12]
  })
}

// A small feed-forward network. Points run along its weights.
export function network(count) {
  const layers = [5, 8, 10, 8, 3].map((n, l, all) => Array.from({ length: n }, (_, i) => {
    const a = i / n * TAU + l * .5, r = .16 + n * .052
    return [(l / (all.length - 1) - .5) * 2.3, sin(a) * r, cos(a) * r]
  }))
  const nodes = layers.flat()
  const edges = layers.slice(1).flatMap((layer, l) => layer.flatMap(to =>
    layers[l].filter(() => random() < .55).map(from => [from, to, random()])))
  return cloud(count, i => {
    if (i % 3 === 0) {
      const [x, y, z] = nodes[floor(random() * nodes.length)]
      return [x + bell() * .017, y + bell() * .017, z + bell() * .017, .95]
    }
    const [a, b, weight] = edges[floor(random() * edges.length)], t = random()
    return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t, weight * .7]
  })
}
