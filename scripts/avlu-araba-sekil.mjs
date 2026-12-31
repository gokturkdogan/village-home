// Drawing tools of the car: smooth curves, outlines and a mesh that lies on a mathematical
// surface. Local centimetres, see avlu-araba.mjs.
import { cross, unit } from './avlu-sekil.mjs'
import { clamp, dot, lerp, sub } from './avlu-kati.mjs'

// What light does on a surface: how much it mirrors head-on, and how blurred. src/parlak.ts reads
// both. A second number above 1 marks the metallic paint, a third is how much a pane hides. The
// place in the list is the `gloss`.
export const COATS = [
  [0, 0.9],
  [0.045, 1.02],
  [0.045, 0.05],
  [0.035, 0.5],
  [0.02, 0.7],
  [0.82, 0.05],
  [0.6, 0.28],
  [0.22, 0.32],
  [0.05, 0, 0.3],
  [0.06, 0, 0.74],
  [0.045, 0, 0.05],
  [0.014, 0.85],
]
export const [MATTE, PAINT, PIANO, SATIN, RUBBER, CHROME, ALLOY, GREY, GLASS, TINTED, COVER, HIDE] =
  COATS.keys()

// A curve through values at given places without a jump in its bend, so highlights run calmly.
export function spline(ts, vs) {
  const n = ts.length,
    h = ts.slice(1).map((t, i) => t - ts[i]),
    m = new Array(n).fill(0),
    c = new Array(n).fill(0)
  for (let i = 1; i < n - 1; i++) {
    const p = 2 * (h[i - 1] + h[i]) - h[i - 1] * c[i - 1]
    c[i] = h[i] / p
    m[i] = (6 * ((vs[i + 1] - vs[i]) / h[i] - (vs[i] - vs[i - 1]) / h[i - 1]) - h[i - 1] * m[i - 1]) / p
  }
  for (let i = n - 2; i > 0; i--) m[i] -= c[i] * m[i + 1]
  const slope = (i, k) =>
    (vs[i + 1] - vs[i]) / h[i] +
    ((k ? 1 : -1) * h[i] * (k ? m[i] + 2 * m[i + 1] : 2 * m[i] + m[i + 1])) / 6
  return (t) => {
    // Past its ends it runs on straight.
    if (t <= ts[0]) return vs[0] + (t - ts[0]) * slope(0, 0)
    if (t >= ts[n - 1]) return vs[n - 1] + (t - ts[n - 1]) * slope(n - 2, 1)
    let i = 0
    while (t > ts[i + 1]) i++
    const a = (ts[i + 1] - t) / h[i],
      b = 1 - a
    return a * vs[i] + b * vs[i + 1] + (((a ** 3 - a) * m[i] + (b ** 3 - b) * m[i + 1]) * h[i] ** 2) / 6
  }
}
// The larger of two values with a rounded change between them. `k` is about 1.75 radii.
export const join = (a, b, k) => {
  const h = Math.max(k - Math.abs(a - b), 0) / k
  return Math.max(a, b) + (h * h * h * k) / 6
}
export const merge = (a, b, k) => -join(-a, -b, k)

// Points along a smooth open line, about every `step` centimetres.
export function path(points, step = 1.5) {
  const at = [0]
  points.slice(1).forEach((p, i) => at.push(at[i] + Math.hypot(...p.map((v, k) => v - points[i][k]))))
  const f = points[0].map((_, k) =>
      spline(
        at,
        points.map((p) => p[k]),
      ),
    ),
    n = Math.max(2, Math.round(at.at(-1) / step))
  return Array.from({ length: n + 1 }, (_, i) => f.map((g) => g((at.at(-1) * i) / n)))
}
// Distance to a line, and for a closed outline negative inside. Far away it is only a lower bound.
export function outline(points, closed = true) {
  const e = points.slice(closed ? 0 : 1).map((b, k) => {
      const a = closed ? points.at(k - 1) : points[k]
      return [a[0], a[1], b[0] - a[0], b[1] - a[1], (b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2 || 1]
    }),
    [x0, x1, y0, y1] = [0, 1].flatMap((k) => {
      const v = points.map((p) => p[k])
      return [Math.min(...v), Math.max(...v)]
    })
  return (x, y) => {
    const off = Math.hypot(Math.max(x0 - x, 0, x - x1), Math.max(y0 - y, 0, y - y1))
    if (off > 5) return off
    let best = Infinity,
      inside = false
    for (const [ax, ay, dx, dy, l] of e) {
      const t = clamp(((x - ax) * dx + (y - ay) * dy) / l, 0, 1)
      best = Math.min(best, (x - ax - t * dx) ** 2 + (y - ay - t * dy) ** 2)
      if (ay > y !== ay + dy > y && x < ax + ((y - ay) / dy) * dx) inside = !inside
    }
    return (closed && inside ? -1 : 1) * Math.sqrt(best)
  }
}

// The same for an open line, but negative on its left. Past its ends it stays positive.
export function beside(points) {
  const far = outline(points, false)
  return (x, y) => {
    const d = far(x, y)
    if (d > 3) return d
    let best = Infinity,
      side = 1
    points.slice(1).forEach(([bx, by], k) => {
      const [ax, ay] = points[k],
        [dx, dy] = [bx - ax, by - ay],
        t = ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy),
        c = clamp(t, 0, 1),
        e = Math.hypot(x - ax - c * dx, y - ay - c * dy)
      if (e >= best) return
      best = e
      const open = (k === 0 && t < 0) || (k === points.length - 2 && t > 1)
      side = !open && dx * (y - ay) - dy * (x - ax) > 0 ? -1 : 1
    })
    return side * d
  }
}

// Triangles on the surface where `shape` is zero. It is negative inside. Every triangle belongs
// to a region, and cuts run through all of them, so no crack opens between two.
export class Skin {
  p = []
  n = []
  tri = []
  constructor(shape) {
    this.shape = shape
  }
  slope([x, y, z], h = 0.03) {
    const f = this.shape
    return [
      (f(x + h, y, z) - f(x - h, y, z)) / (2 * h),
      (f(x, y + h, z) - f(x, y - h, z)) / (2 * h),
      (f(x, y, z + h) - f(x, y, z - h)) / (2 * h),
    ]
  }
  // Moves a nearby point onto the surface.
  settle(p) {
    const flat = Math.abs(p[1]) < 1e-6
    for (let k = 0; k < 6; k++) {
      const f = this.shape(...p)
      if (Math.abs(f) < 1e-4) break
      const g = this.slope(p),
        l = Math.max(0.2, dot(g, g))
      p = p.map((v, i) => v - (g[i] * f) / l)
    }
    if (flat) p[1] = 0
    return p
  }
  add(p) {
    const n = this.slope(p)
    // Both halves of the car meet on the middle line, where nothing leans sideways.
    if (Math.abs(p[1]) < 1e-6) n[1] = 0
    this.p.push(p)
    this.n.push(unit(n))
    return this.p.length - 1
  }
  // The first point on a ray from inside.
  shoot(from, way, far = 220) {
    let a = 0,
      b = 4
    const at = (t) => from.map((v, k) => v + way[k] * t)
    while (b < far && this.shape(...at(b)) < 0) {
      a = b
      b += 4
    }
    for (let k = 0; k < 26; k++) {
      const m = (a + b) / 2
      if (this.shape(...at(m)) < 0) a = m
      else b = m
    }
    return at((a + b) / 2)
  }
  grid(rows, region) {
    const ids = rows.map((row) => row.map((p) => this.add(p)))
    for (let a = 1; a < rows.length; a++)
      for (let b = 1; b < rows[0].length; b++) {
        const q = [ids[a - 1][b - 1], ids[a - 1][b], ids[a][b], ids[a][b - 1]]
        for (const t of [
          [q[0], q[1], q[2]],
          [q[0], q[2], q[3]],
        ]) {
          const [x, y, z] = t.map((k) => this.p[k])
          if (Math.hypot(...cross(sub(y, x), sub(z, x))) > 1e-4) this.tri.push([...t, region])
        }
      }
  }
  // Halves edges until none is `long`. Neighbours always agree, as they ask about the same edge.
  refine(long, rounds = 6) {
    for (let round = 0; round < rounds; round++) {
      const middle = new Map(),
        half = (a, b) => {
          const key = a < b ? a * 4194304 + b : b * 4194304 + a
          if (!middle.has(key))
            middle.set(
              key,
              long(a, b, Math.hypot(...sub(this.p[a], this.p[b])))
                ? this.add(this.settle(lerp(this.p[Math.min(a, b)], this.p[Math.max(a, b)], 0.5)))
                : -1,
            )
          return middle.get(key)
        },
        next = []
      for (const [a, b, c, r] of this.tri) {
        const m = [half(a, b), half(b, c), half(c, a)],
          count = m.filter((v) => v >= 0).length
        if (!count) next.push([a, b, c, r])
        else if (count === 3)
          next.push([a, m[0], m[2], r], [m[0], b, m[1], r], [m[2], m[1], c, r], [m[0], m[1], m[2], r])
        else {
          // Turn it so that a lone cut, or a lone whole edge, comes first.
          let [t, k] = [[a, b, c], m]
          while (k[0] >= 0 !== (count === 1)) {
            t = [t[1], t[2], t[0]]
            k = [k[1], k[2], k[0]]
          }
          const [p, q, s] = t
          if (count === 1) next.push([p, k[0], s, r], [k[0], q, s, r])
          else next.push([p, q, k[1], r], [p, k[1], k[2], r], [k[2], k[1], s, r])
        }
      }
      const done = next.length === this.tri.length
      this.tri = next
      if (done) break
    }
  }
  // Shorter edges near f = 0, but only where that line bends within an edge.
  near(f, size) {
    const seen = [],
      value = (i) => (seen[i] ??= f(this.p[i], this.n[i]))
    this.refine((a, b, d) => {
      if (d < size) return false
      const [x, y] = [value(a), value(b)]
      if (x < 0 === y < 0 && Math.min(Math.abs(x), Math.abs(y)) > d * 0.75) return false
      const middle = f(lerp(this.p[a], this.p[b], 0.5), lerp(this.n[a], this.n[b], 0.5))
      return Math.abs(middle - (x + y) / 2) > 0.05
    })
  }
  // Cuts along f = 0. Triangles of the regions `from` with f < 0 go to the region `to`. Without
  // `to` it only draws the line.
  cut(f, to, from) {
    const value = this.p.map((p, i) => {
        const v = f(p, this.n[i])
        return Math.abs(v) < 0.03 ? 0.03 : v
      }),
      points = new Map(),
      cross = (a, b) => {
        const [i, j] = a < b ? [a, b] : [b, a],
          key = i * 4194304 + j
        if (!points.has(key)) {
          // Regula falsi on the surface itself.
          let [s, e, vs, ve] = [0, 1, value[i], value[j]],
            p
          for (let k = 0; k < 5; k++) {
            const t = clamp(s + ((e - s) * vs) / (vs - ve), s + (e - s) * 0.02, e - (e - s) * 0.02)
            p = this.settle(lerp(this.p[i], this.p[j], t))
            const v = f(p, this.n[i])
            if (Math.abs(v) < 0.004) break
            if (v < 0 === vs < 0) [s, vs] = [t, v]
            else [e, ve] = [t, v]
          }
          points.set(key, this.add(p))
        }
        return points.get(key)
      },
      next = []
    for (const [a, b, c, r] of this.tri) {
      const t = [a, b, c],
        low = t.filter((i) => value[i] < 0).length,
        into = to && (!from || from.includes(r)) ? to : r
      if (!low) next.push([a, b, c, r])
      else if (low === 3) next.push([a, b, c, into])
      else {
        const lone = t.findIndex((i) => value[i] < 0 === (low === 1)),
          [x, y, z] = [t[lone], t[(lone + 1) % 3], t[(lone + 2) % 3]],
          [k, l] = [cross(x, y), cross(x, z)],
          [one, two] = low === 1 ? [into, r] : [r, into]
        next.push([x, k, l, one], [k, y, z, two], [k, z, l, two])
      }
    }
    this.tri = next
  }
  // Both at once: a fine edge and the region inside it.
  region(f, to, from, size = 0.7) {
    this.near(f, size)
    this.cut(f, to, from)
  }
  take(region) {
    return this.tri.filter((t) => t[3] === region)
  }
}

// Draws triangles of a skin on both sides of the car.
export function show(
  kit,
  skin,
  triangles,
  tint,
  { material = 'Renk', gloss = 0, lift = 0, move, sides = [1, -1] } = {},
) {
  const part = kit.part(material)
  for (const way of sides) {
    const ids = new Map()
    for (const t of triangles)
      for (let k = 0; k < 3; k++) {
        const i = t[k]
        if (!ids.has(i)) {
          const n = skin.n[i],
            p = move ? move(skin.p[i], n) : skin.p[i].map((v, q) => v + n[q] * lift)
          ids.set(
            i,
            kit.point(
              part,
              [p[0], way * p[1], p[2]],
              [n[0], way * n[1], n[2]],
              [0, 0],
              typeof tint === 'function' ? tint(skin.p[i], n, way) : tint,
              gloss,
            ),
          )
        }
        part.i.push(ids.get(i))
      }
  }
}
// Closes the step between the rim of a region and the same rim moved elsewhere.
export function wall(kit, skin, triangles, move, tint, gloss = 0, from = (p) => p, only = () => true) {
  const edges = new Map()
  for (const t of triangles)
    for (let k = 0; k < 3; k++) {
      const [a, b] = [t[k], t[(k + 1) % 3]],
        key = a < b ? a * 4194304 + b : b * 4194304 + a
      edges.set(key, edges.has(key) ? null : [a, b])
    }
  for (const e of edges.values()) {
    if (!e || e.every((i) => Math.abs(skin.p[i][1]) < 0.01) || !e.every((i) => only(skin.p[i])))
      continue
    const [a, b] = e.map((i) => from(skin.p[i], skin.n[i])),
      [c, d] = e.map((i) => move(skin.p[i], skin.n[i])),
      n = unit(cross(sub(b, a), sub(c, a)))
    for (const way of [1, -1])
      kit.face(
        'Renk',
        [a, b, d, c].map((p) => [p[0], way * p[1], p[2]]),
        [n[0], way * n[1], n[2]],
        tint,
        { gloss },
      )
  }
}
export const AXES = [
  [1, 0, 0],
  [0, 1, 0],
  [0, 0, 1],
]
// Draws the same thing on the left and, mirrored, on the right.
export function mirrored(kit, draw) {
  for (const way of [1, -1])
    kit.at(
      [0, 0, 0],
      [
        [1, 0, 0],
        [0, way, 0],
        [0, 0, 1],
      ],
      () => draw(way),
    )
}
// A flat band along points { p, n } that lie on a surface.
export function band(kit, spots, width, tint, gloss = 0, lift = 0.06) {
  const rows = spots.map(({ p, n }, k) => {
    const along = unit(sub(spots[Math.min(k + 1, spots.length - 1)].p, spots[Math.max(k - 1, 0)].p)),
      side = unit(cross(n, along)),
      w = typeof width === 'function' ? width(k / (spots.length - 1)) : width
    return [-1, 1].map((s) => p.map((v, q) => v + side[q] * s * (w / 2) + n[q] * lift))
  })
  kit.skin('Renk', rows, tint, { out: (_, a) => spots[a].n, gloss })
}
// An outline moved inward.
export const inset = (points, d) => {
  const turn = Math.sign(
    points.reduce((s, p, k) => {
      const q = points[(k + 1) % points.length]
      return s + p[0] * q[1] - q[0] * p[1]
    }, 0),
  )
  return points.map((p, k) => {
    const a = points.at(k - 1),
      b = points[(k + 1) % points.length],
      t = unit([b[0] - a[0], b[1] - a[1], 0])
    return [p[0] - t[1] * d * turn, p[1] + t[0] * d * turn]
  })
}
// A honeycomb inside an outline: `at` turns flat places into { p, n }.
export function comb(kit, inside, [x0, x1], [z0, z1], cell, at, tint, gloss) {
  const h = (cell * Math.sqrt(3)) / 2,
    seen = new Map(),
    spot = (x, z) => {
      const key = Math.round(x * 50) + ',' + Math.round(z * 50)
      if (!seen.has(key)) seen.set(key, inside(x, z) < -0.1 ? at(x, z) : null)
      return seen.get(key)
    }
  for (let i = 0; x0 + i * cell * 0.75 <= x1; i++)
    for (let k = 0; z0 + k * h <= z1; k++) {
      const [cx, cz] = [x0 + i * cell * 0.75, z0 + (k + (i % 2) / 2) * h],
        ring = [0, 1, 2, 3].map((e) => {
          const a = (e * Math.PI) / 3
          return [cx + (cell / 2) * Math.cos(a), cz + (cell / 2) * Math.sin(a)]
        })
      for (let e = 0; e < 3; e++) {
        const [a, b] = [spot(...ring[e]), spot(...ring[e + 1])]
        if (a && b) band(kit, [a, b], 0.42, tint, gloss, 0)
      }
    }
}
