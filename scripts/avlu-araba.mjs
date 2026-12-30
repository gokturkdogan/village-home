// The car in the garage: a BMW 218i Gran Coupe (F44) in the blue of the car that stood here.
// Drawn from its published size: 452.6 × 180 × 142 cm, wheelbase 267 cm. Local centimetres:
// u runs from the nose to the tail, y to the left of the driver, z up from the floor.
import { cross, paint, unit } from './avlu-sekil.mjs'
import { circle, clamp, dot, lerp, rounded, smooth, sub, write } from './avlu-kati.mjs'

export const LENGTH = 452.6
const PLATE = '53 LAZ 53'
const AXLES = [87.7, 354.7],
  WHEEL = 32, // tyre radius
  ARCH = 35.6,
  HUB = 32.4 // height of the arch centre
const BLUE = [12.5, 29.5, 78],
  BLACK = [3, 3, 4],
  PIANO = [5, 5, 6],
  RUBBER = [6, 6, 7],
  CHROME = paint(196, 199, 203),
  SILVER = paint(176, 180, 186),
  DARK = paint(38, 40, 44),
  RED = [120, 3, 5],
  WHITE = [255, 255, 255]

// A smooth curve through values at given places.
function curve(ts, vs) {
  const n = ts.length,
    h = ts.slice(1).map((t, i) => t - ts[i]),
    s = h.map((d, i) => (vs[i + 1] - vs[i]) / d),
    m = ts.map((_, i) => {
      if (!i) return s[0]
      if (i === n - 1) return s[n - 2]
      return (s[i - 1] * h[i] + s[i] * h[i - 1]) / (h[i - 1] + h[i])
    })
  return (t) => {
    let i = 0
    while (i < n - 2 && t > ts[i + 1]) i++
    const k = (t - ts[i]) / h[i],
      k2 = k * k,
      k3 = k2 * k
    return (
      (2 * k3 - 3 * k2 + 1) * vs[i] +
      (k3 - 2 * k2 + k) * h[i] * m[i] +
      (3 * k2 - 2 * k3) * vs[i + 1] +
      (k3 - k2) * h[i] * m[i + 1]
    )
  }
}
// The outline of the lower body at seven heights, from the middle of the nose to the middle of
// the tail. Every row has the same nineteen places: [u, y, z].
const RINGS = [
  [
    [7, 0, 18],
    [8, 25, 18],
    [13, 48, 18],
    [23, 65.5, 18.5],
    [37, 76.5, 19],
    [53, 81.5, 19.5],
    [87.7, 83.5, 20],
    [125, 83.5, 20],
    [165, 83.5, 20],
    [220, 83.5, 20],
    [275, 83.5, 20],
    [320, 84, 20.5],
    [354.7, 84, 22],
    [392, 83, 24.5],
    [420, 78, 26.5],
    [433, 69, 28],
    [440, 48, 28.5],
    [443, 25, 28.5],
    [444, 0, 28.5],
  ],
  [
    [2.5, 0, 25.5],
    [3.5, 25, 25.5],
    [8.5, 49, 26],
    [18.5, 68, 26.5],
    [33.5, 79.5, 27.5],
    [52, 85, 28.5],
    [87.7, 87, 29],
    [125, 87.2, 29],
    [165, 87.2, 28.5],
    [220, 87.2, 28.5],
    [275, 87.2, 29],
    [320, 87.6, 31],
    [354.7, 88, 33],
    [392, 87, 36],
    [420, 82, 39],
    [434.5, 73, 41],
    [445, 51, 42],
    [449, 26, 42],
    [450, 0, 42],
  ],
  [
    [2.2, 0, 41],
    [3.2, 26, 41],
    [8.8, 50, 41],
    [19.3, 68.5, 41],
    [34, 80.5, 41],
    [52, 86.6, 41],
    [87.7, 88.6, 42],
    [125, 86.6, 41],
    [165, 84.7, 40],
    [220, 84.7, 41],
    [275, 86, 43],
    [320, 88.6, 46],
    [354.7, 89.6, 48],
    [392, 88.4, 50],
    [420, 83.4, 52],
    [437, 74, 53.5],
    [447.5, 52, 54],
    [451.6, 26, 54],
    [452.6, 0, 54],
  ],
  [
    [0, 0, 57],
    [1, 27, 57],
    [8.3, 51, 57],
    [20.5, 68.5, 57],
    [35, 80.2, 58],
    [54, 87, 59],
    [87.7, 89.6, 61],
    [125, 88.6, 62],
    [165, 87.7, 62],
    [220, 87.8, 63],
    [275, 88.6, 65],
    [320, 89.8, 67],
    [354.7, 90, 68],
    [392, 88.2, 69],
    [420, 82.4, 70],
    [435.5, 72, 70.5],
    [445.2, 51, 71],
    [448.5, 26, 71],
    [449.3, 0, 71],
  ],
  [
    [3, 0, 69.5],
    [3.8, 26, 69.3],
    [11.5, 51, 68.5],
    [24.5, 68, 69.5],
    [40, 79.5, 71.5],
    [58, 86.3, 74.5],
    [87.7, 89, 78],
    [125, 88.2, 80],
    [165, 87.3, 81.2],
    [220, 87.3, 82.4],
    [275, 87.9, 84],
    [320, 88.6, 86],
    [354.7, 88.4, 88],
    [392, 85, 89.5],
    [417, 78.6, 90.5],
    [432, 68.5, 91.3],
    [442.6, 49, 92],
    [446.3, 25, 92.3],
    [447.3, 0, 92.5],
  ],
  [
    [7.4, 0, 73.6],
    [8.1, 25, 73.4],
    [15.5, 49.5, 72.8],
    [29, 66, 73.6],
    [45, 77, 76],
    [62, 83.2, 79.5],
    [90, 86.4, 83.6],
    [125, 86, 86.4],
    [165, 85.6, 87.8],
    [220, 85.8, 89],
    [275, 86, 91],
    [320, 85.8, 93.4],
    [354.7, 84, 95.8],
    [390.5, 79.4, 97.8],
    [414, 72.8, 99.2],
    [428.5, 63.6, 100.4],
    [439, 46, 101.4],
    [442.6, 23.5, 101.9],
    [443.6, 0, 102.1],
  ],
  [
    [13, 0, 76.6],
    [13.7, 23.6, 76.4],
    [21, 47, 75.8],
    [35, 63, 76.7],
    [51, 73, 79.4],
    [67, 78.4, 83],
    [92, 81.6, 87.8],
    [125, 82.6, 91.2],
    [165, 83, 93],
    [220, 83.4, 94.6],
    [275, 83, 96.8],
    [320, 81.2, 99.4],
    [354.7, 77.4, 102],
    [388, 71.6, 104.4],
    [411, 65, 106.6],
    [426, 57, 108.4],
    [438, 42, 110.2],
    [442.2, 21, 111],
    [443.4, 0, 111.3],
  ],
]
// The cabin: its foot, and the edge of the roof.
const FOOT = [
    [126, 0, 96.6],
    [131, 35, 95.6],
    [147, 71, 91.8],
    [160, 82, 91],
    [215, 83.6, 93],
    [270, 83.2, 95.2],
    [318, 81.4, 97.6],
    [354, 77.4, 100.4],
    [386, 63, 104],
    [400, 34, 107],
    [404, 0, 107.8],
  ],
  EDGE = [
    [208, 0, 138.2],
    [210, 28, 137.2],
    [216, 51.5, 133.4],
    [224, 57, 132.2],
    [243, 58.8, 132.6],
    [270, 58, 131.8],
    [293, 55.6, 129.6],
    [309, 52, 127.2],
    [318, 45.5, 128.2],
    [322, 25, 131.6],
    [323.5, 0, 132.6],
  ],
  BULGE = [2.4, 2.6, 2.6, 3, 4.2, 4.4, 4.2, 3.4, 2.4, 2.2, 2]
const HOOD = curve([12, 28, 60, 100, 130, 160], [76.4, 81.2, 88, 94.4, 98.4, 102]),
  TAIL = curve([330, 380, 404, 420, 434, 445], [101, 106, 108.2, 109.4, 110.7, 112.2]),
  ROOF = curve([200, 222, 242, 262, 285, 306, 326], [136.6, 140.6, 142, 142, 140.4, 137.2, 132.2])

class Mesh {
  p = []
  n = []
  q = []
  tri = []
  halves = new Map()
  add(p, n, q) {
    this.p.push(p)
    this.n.push(n)
    this.q.push(q)
    return this.p.length - 1
  }
  // The point between two others, shared by both triangles along that edge.
  between(a, b, k = 0.5) {
    const key = a < b ? `${a},${b},${k.toFixed(6)}` : `${b},${a},${(1 - k).toFixed(6)}`
    if (!this.halves.has(key))
      this.halves.set(
        key,
        this.add(
          lerp(this.p[a], this.p[b], k),
          unit(lerp(this.n[a], this.n[b], k)),
          lerp(this.q[a], this.q[b], k),
        ),
      )
    return this.halves.get(key)
  }
  // Rows of points with normals that point away from `inside`.
  sheet(rows, places, inside) {
    const high = rows.length,
      wide = rows[0].length
    const ids = rows.map((row, a) =>
      row.map((at, b) => {
        const step = (da, db) => rows[clamp(a + da, 0, high - 1)][clamp(b + db, 0, wide - 1)]
        const n = unit(cross(sub(step(1, 0), step(-1, 0)), sub(step(0, 1), step(0, -1)))),
          away = sub(at, inside(at))
        // The body is symmetric, so its middle line has no sideways slope.
        if (Math.abs(at[1]) < 1e-6) {
          n[1] = 0
          n.splice(0, 3, ...unit(n))
        }
        return this.add(at, dot(n, away) < 0 ? n.map((v) => -v) : n, places(a, b))
      }),
    )
    for (let a = 1; a < high; a++)
      for (let b = 1; b < wide; b++) {
        const quad = [ids[a - 1][b - 1], ids[a - 1][b], ids[a][b], ids[a][b - 1]]
        for (const t of [
          [0, 1, 2],
          [0, 2, 3],
        ]) {
          const [x, y, z] = t.map((k) => this.p[quad[k]])
          if (Math.hypot(...cross(sub(y, x), sub(z, x))) > 1e-5) this.tri.push(t.map((k) => quad[k]))
        }
      }
    return this
  }
  // Splits triangles along f = 0 and returns those with f < 0. The rest stays in the mesh.
  take(f, options) {
    const [taken, stay] = this.split(this.tri, f, options)
    this.tri = stay
    return taken
  }
  split(list, f, { fine = 0, only = () => true } = {}) {
    for (let round = 0; round < fine; round++) {
      const next = [],
        value = this.p.map((p, i) => f(p, this.q[i]))
      const split = (a, b) => {
        const d = Math.hypot(...sub(this.p[a], this.p[b]))
        return (
          d > 0.9 &&
          (value[a] < 0 !== value[b] < 0 || Math.min(Math.abs(value[a]), Math.abs(value[b])) < d * 0.35)
        )
      }
      for (const [a, b, c] of list) {
        const cuts = [split(a, b), split(b, c), split(c, a)],
          count = cuts.filter(Boolean).length
        if (!count) next.push([a, b, c])
        else if (count === 3) {
          const [x, y, z] = [this.between(a, b), this.between(b, c), this.between(c, a)]
          next.push([a, x, z], [x, b, y], [z, y, c], [x, y, z])
        } else {
          let t = [a, b, c],
            k = cuts
          // Turn it so that a lone cut, or a lone whole edge, comes first.
          const want = count === 1
          while (k[0] !== want) {
            t = [t[1], t[2], t[0]]
            k = [k[1], k[2], k[0]]
          }
          const [p, q, r] = t
          if (count === 1) next.push([p, this.between(p, q), r], [this.between(p, q), q, r])
          else {
            const [x, y] = [this.between(q, r), this.between(r, p)]
            next.push([p, q, x], [p, x, y], [y, x, r])
          }
        }
      }
      list = next
    }
    const value = this.p.map((p, i) => {
        const v = f(p, this.q[i])
        return Math.abs(v) < 0.02 ? 0.02 : v
      }),
      stay = [],
      taken = []
    for (const t of list) {
      const v = t.map((i) => value[i]),
        inside = v.filter((k) => k < 0).length
      if (!inside || !only(this.p[t[0]])) stay.push(t)
      else if (inside === 3) taken.push(t)
      else {
        const lone = inside === 1 ? v.findIndex((k) => k < 0) : v.findIndex((k) => k >= 0),
          [a, b, c] = [t[lone], t[(lone + 1) % 3], t[(lone + 2) % 3]],
          cut = (m) => this.between(a, m, value[a] / (value[a] - value[m])),
          [x, y] = [cut(b), cut(c)]
        const [one, two] = inside === 1 ? [taken, stay] : [stay, taken]
        one.push([a, x, y])
        two.push([x, b, c], [x, c, y])
      }
    }
    return [taken, stay]
  }
}
// Distance to a closed outline, negative inside.
function outline(points) {
  const e = points.map((a, k) => {
    const b = points[(k + 1) % points.length]
    return [a[0], a[1], b[0] - a[0], b[1] - a[1], (b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2]
  })
  return (x, y) => {
    let best = Infinity,
      inside = false
    for (const [ax, ay, dx, dy, l] of e) {
      const t = clamp(((x - ax) * dx + (y - ay) * dy) / (l || 1), 0, 1)
      best = Math.min(best, (x - ax - t * dx) ** 2 + (y - ay - t * dy) ** 2)
      if (ay > y !== ay + dy > y && x < ax + ((y - ay) / dy) * dx) inside = !inside
    }
    return (inside ? -1 : 1) * Math.sqrt(best)
  }
}
// An open curve through points, sampled about every `step` centimetres.
function path(points, step = 1.5) {
  const at = [0]
  points.slice(1).forEach((p, i) => at.push(at[i] + Math.hypot(...p.map((v, k) => v - points[i][k]))))
  const f = points[0].map((_, k) =>
      curve(
        at,
        points.map((p) => p[k]),
      ),
    ),
    n = Math.max(2, Math.round(at.at(-1) / step))
  return Array.from({ length: n + 1 }, (_, i) => f.map((g) => g((at.at(-1) * i) / n)))
}
// Finds the outer surface along one axis: 0 looks from the front, 1 from the side, 2 from above
// and 3 from behind.
class View {
  constructor(mesh, triangles, axis) {
    this.mesh = mesh
    this.axis = axis % 3
    this.way = axis === 0 ? -1 : 1
    this.others = [
      [1, 2],
      [0, 2],
      [0, 1],
    ][this.axis]
    this.cells = new Map()
    for (const t of triangles) {
      const c = t.map((i) => this.others.map((k) => mesh.p[i][k])),
        range = (k) =>
          [Math.min(...c.map((v) => v[k])), Math.max(...c.map((v) => v[k]))].map((v) =>
            Math.floor(v / 4),
          ),
        [x, y] = [range(0), range(1)]
      for (let i = x[0]; i <= x[1]; i++)
        for (let j = y[0]; j <= y[1]; j++) {
          const key = i * 1000 + j
          if (!this.cells.has(key)) this.cells.set(key, [])
          this.cells.get(key).push([t, c])
        }
    }
  }
  find(x, y) {
    let best = null
    for (const [t, [a, b, c]] of this.cells.get(Math.floor(x / 4) * 1000 + Math.floor(y / 4)) ?? []) {
      const area = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])
      if (Math.abs(area) < 1e-9) continue
      const v = ((x - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (y - a[1])) / area,
        w = ((b[0] - a[0]) * (y - a[1]) - (x - a[0]) * (b[1] - a[1])) / area
      if (v < -1e-4 || w < -1e-4 || v + w > 1.0001) continue
      const mix = (l) =>
          [0, 1, 2].map((k) => l[t[0]][k] * (1 - v - w) + l[t[1]][k] * v + l[t[2]][k] * w),
        p = mix(this.mesh.p)
      if (!best || p[this.axis] * this.way > best.p[this.axis] * this.way)
        best = { p, n: unit(mix(this.mesh.n)) }
    }
    return best
  }
}

// The lower body, coarse for shadows or fine for drawing.
function lower(wide, high) {
  const lengths = RINGS.map((r) => r.slice(1).map((p, i) => Math.hypot(...sub(p, r[i])))),
    ts = [0]
  lengths[3].forEach((d) => ts.push(ts.at(-1) + d))
  const vs = [0]
  for (let k = 1; k < RINGS.length; k++)
    vs.push(
      vs[k - 1] + RINGS[k].reduce((s, p, i) => s + Math.hypot(...sub(p, RINGS[k - 1][i])), 0) / 19,
    )
  const lines = RINGS.map((r) =>
    [0, 1, 2].map((k) =>
      curve(
        ts,
        r.map((p) => p[k]),
      ),
    ),
  )
  // Closer together where the nose and the tail bend.
  const at = [0]
  while (at.at(-1) < ts.at(-1)) {
    const t = at.at(-1),
      end = Math.min(t, ts.at(-1) - t)
    at.push(t + wide * (end < 125 ? 1 : 1.9))
  }
  const scale = ts.at(-1) / at.at(-1),
    heights = Array.from(
      { length: Math.round(vs.at(-1) / high) + 1 },
      (_, a, n = Math.round(vs.at(-1) / high)) => (vs.at(-1) * a) / n,
    )
      .filter((v) => Math.abs(v - vs[4]) > 1.5)
      .concat([vs[4] - 1.1, vs[4], vs[4] + 1.1])
      .sort((a, b) => a - b),
    rows = heights.length - 1,
    grid = heights.map(() => [])
  at.forEach((t, b) => {
    const spots = lines.map((l) => l.map((f) => f(t * scale))),
      up = [0, 1, 2].map((k) =>
        curve(
          vs,
          spots.map((p) => p[k]),
        ),
      )
    for (let a = 0; a <= rows; a++) {
      const p = up.map((f) => f(heights[a]))
      // The fold at the height of the door handles.
      p[1] +=
        1 *
        Math.max(0, 1 - Math.abs(heights[a] - vs[4]) / (heights[a] < vs[4] ? 12 : 5)) *
        smooth(95, 150, p[0]) *
        (1 - smooth(395, 430, p[0]))
      if (!b || b === at.length - 1) p[1] = 0
      grid[a].push(p)
    }
  })
  return { grid, rim: grid.at(-1) }
}
const inside = ([u, y]) => [clamp(u, 95, 350), clamp(y, -20, 20), 58]
// Bonnet, boot lid and the narrow shelf along the windows, inwards from the rim.
function deck(rim, steps) {
  const side = curve(
    ...(() => {
      const seen = rim.filter((p, i) => !i || p[0] > rim[i - 1][0] + 0.01)
      return [seen.map((p) => p[0]), seen.map((p) => p[1])]
    })(),
  )
  const rise = curve(
    rim.filter((p, i) => !i || p[0] > rim[i - 1][0] + 0.01).map((p) => p[0]),
    rim.filter((p, i) => !i || p[0] > rim[i - 1][0] + 0.01).map((p) => p[2]),
  )
  const height = (u, y) => {
    const front = u < 245,
      edge = Math.max(0.5, side(u)),
      e = rise(u),
      mid = front ? HOOD(Math.min(u, 160)) : TAIL(Math.max(u, 330)),
      k = clamp(Math.abs(y) / edge, 0, 1)
    let z = mid + (e - mid) * k ** (front ? 2.5 : 3)
    // Two folds run from the grille to the windscreen pillars.
    if (front)
      z +=
        0.9 * (1 - smooth(-2.4, 2.4, Math.abs(y) - (24 + 0.24 * u))) * smooth(16, 60, u) * (1 - k ** 6)
    // The lip on the boot.
    else z += 1 * smooth(428, 442, u) * (1 - k ** 4)
    return z
  }
  const cabin = (u) => u > 165 && u < 340
  return Array.from({ length: steps + 1 }, (_, a) =>
    rim.map(([u, y, z]) => {
      if (!a) return [u, y, z]
      const k = a / steps
      // The middle line starts at the nose and ends at the tail.
      const span = cabin(u) ? 8 / y : 1,
        q =
          y *
          (1 -
            k *
              (u > 140 && u < 375
                ? Math.max(span, Math.min(1, u < 200 ? (165 - u) / 25 : (u - 340) / 35))
                : 1))
      const m = clamp(u, 13, 443.4),
        bend = u < 60 ? (1 - q / Math.max(0.5, y)) * Math.min(12, u - 13) * 0 : 0
      return [m + bend, q, height(m, q) + (z - height(m, y)) * (1 - k) ** 3]
    }),
  )
}
function cabin(wide, high) {
  const ts = [0]
  FOOT.slice(1).forEach((p, i) =>
    ts.push(ts[i] + (Math.hypot(...sub(p, FOOT[i])) + Math.hypot(...sub(EDGE[i + 1], EDGE[i]))) / 2),
  )
  const line = (l) =>
      [0, 1, 2].map((k) =>
        curve(
          ts,
          l.map((p) => p[k]),
        ),
      ),
    [foot, edge, bulge] = [line(FOOT), line(EDGE), curve(ts, BULGE)],
    count = Math.round(ts.at(-1) / wide),
    place = curve(
      ts,
      ts.map((_, i) => i),
    )
  const rows = Array.from({ length: high + 1 }, () => []),
    places = []
  for (let b = 0; b <= count; b++) {
    const t = (ts.at(-1) * b) / count,
      a = foot.map((f) => f(t)),
      c = edge.map((f) => f(t)),
      swell = bulge(t)
    if (!b || b === count) a[1] = c[1] = 0
    const along = sub(c, a),
      out = unit([a[0] - clamp(a[0], 200, 320), b && b !== count ? a[1] : 0, 0]),
      n = unit([out[0], out[1], -(out[0] * along[0] + out[1] * along[1]) / along[2]])
    places.push(place(t))
    for (let k = 0; k <= high; k++) {
      const s = k / high
      rows[k].push(a.map((v, i) => v + along[i] * s + n[i] * swell * 4 * s * (1 - s)))
    }
  }
  return { rows, places }
}
function roof(rim, steps) {
  const crown = (u, y, edge, z) => z + (ROOF(u) - z) * (1 - clamp(Math.abs(y) / edge, 0, 1) ** 2.3)
  return Array.from({ length: steps + 1 }, (_, a) =>
    rim.map(([u, y, z]) => {
      const k = a / steps,
        edge = Math.max(0.5, y),
        // Rows near the screens lean toward the middle of the roof.
        m = u + (clamp(u, 222, 306) - u) * k * 0.6
      return [m, y * (1 - k), k ? crown(m, y * (1 - k), edge, z + (ROOF(m) - ROOF(u)) * 0) : z]
    }),
  )
}

// Shadow outlines only, a little smaller than the car.
export function shell(kit) {
  const mesh = new Mesh(),
    low = lower(14, 14),
    top = cabin(16, 3)
  mesh.sheet(low.grid, () => [0, 0], inside)
  mesh.sheet(deck(low.rim, 5), () => [0, 0], inside)
  mesh.sheet(top.rows, () => [0, 0], inside)
  mesh.sheet(roof(top.rows.at(-1), 4), () => [0, 0], inside)
  for (const way of [1, -1]) {
    const points = mesh.p.map((p, i) =>
      kit.place([p[0], way * p[1], p[2]].map((v, k) => v - mesh.n[i][k] * (k === 1 ? way : 1) * 3)),
    )
    for (const t of mesh.tri) {
      const m = [0, 1].map((k) => t.reduce((s, i) => s + mesh.p[i][k * 2], 0) / 3)
      if (AXLES.some((u) => Math.hypot(m[0] - u, m[1] - HUB) < ARCH - 3)) continue
      kit.solids.push(...t.map((i) => points[i]))
    }
    // The floor pan.
    const pan = [
      [12, 0, 19],
      [30, 70, 19],
      [420, 74, 24],
      [440, 0, 26],
    ].map(([u, y, z]) => kit.place([u, way * y, z]))
    kit.solids.push(pan[0], pan[1], pan[2], pan[0], pan[2], pan[3])
  }
}

export function car(kit) {
  const low = lower(3.4, 3.2),
    body = new Mesh(),
    top = new Mesh(),
    cab = new Mesh(),
    lid = new Mesh()
  body.sheet(low.grid, (a) => [a / (low.grid.length - 1), 0], inside)
  top.sheet(deck(low.rim, 10), () => [0, 0], inside)
  const shape = cabin(5, 11)
  cab.sheet(shape.rows, (a, b) => [a / 11, shape.places[b]], inside)
  lid.sheet(roof(shape.rows.at(-1), 8), () => [0, 0], inside)
  const whole = [body, top, cab, lid].map((m) => m.tri.slice()),
    side = new View(
      body,
      whole[0].filter((t) => body.p[t[0]][1] > 40),
      1,
    ),
    front = new View(
      body,
      whole[0].filter((t) => body.p[t[0]][0] < 90),
      0,
    ),
    rear = new View(
      body,
      whole[0].filter((t) => body.p[t[0]][0] > 370),
      3,
    ),
    above = new View(top, whole[1], 2),
    glassSide = new View(cab, whole[2], 1)

  // Writes triangles on both sides of the car.
  const show = (
    mesh,
    triangles,
    tint,
    { material = 'Renk', gloss = 0, lift = 0, move, sides = [1, -1] } = {},
  ) => {
    for (const way of sides) {
      const part = kit.part(material),
        ids = new Map()
      for (const t of triangles)
        for (const i of t) {
          if (!ids.has(i)) {
            const n = mesh.n[i],
              p = move ? move(mesh.p[i], n) : mesh.p[i].map((v, k) => v + n[k] * lift)
            ids.set(
              i,
              kit.point(
                part,
                [p[0], way * p[1], p[2]],
                [n[0], way * n[1], n[2]],
                [0, 0],
                typeof tint === 'function' ? tint(mesh.p[i], n, mesh.q[i], way) : tint,
                gloss,
              ),
            )
          }
          part.i.push(ids.get(i))
        }
    }
  }
  // Pushes a taken region in and closes the step around it.
  const sink = (mesh, triangles, move, tint, wall, options = {}) => {
    show(mesh, triangles, tint, { ...options, move })
    const edges = new Map()
    for (const t of triangles)
      t.forEach((a, k) => {
        const b = t[(k + 1) % 3],
          key = a < b ? a + ',' + b : b + ',' + a
        edges.set(key, edges.has(key) ? null : [a, b])
      })
    for (const e of edges.values()) {
      if (!e || e.every((i) => Math.abs(mesh.p[i][1]) < 0.01)) continue
      const [a, b] = e.map((i) => mesh.p[i]),
        [c, d] = e.map((i) => move(mesh.p[i], mesh.n[i])),
        n = unit(cross(sub(b, a), sub(c, a)))
      for (const way of [1, -1])
        kit.face(
          'Renk',
          [a, b, d, c].map((p) => [p[0], way * p[1], p[2]]),
          [n[0], way * n[1], n[2]],
          wall,
        )
    }
  }
  // Thin dark joints between panels, laid on the surface.
  const seam = (
    view,
    points,
    { width = 0.42, tint = BLACK, lift = 0.1, sides = [1, -1], raw = false } = {},
  ) => {
    const spots = (raw ? points : path(points)).map(([x, y]) => view.find(x, y)).filter(Boolean)
    for (const way of sides) {
      const rows = spots.map(({ p, n }, k) => {
        const along = unit(
            sub(spots[Math.min(k + 1, spots.length - 1)].p, spots[Math.max(k - 1, 0)].p),
          ),
          across = unit(cross(n, along))
        return [-1, 1]
          .map((s) => p.map((v, q) => v + across[q] * s * (width / 2) + n[q] * lift))
          .map((v) => [v[0], way * v[1], v[2]])
      })
      if (rows.length > 1)
        kit.skin('Renk', rows, tint, {
          out: (_, a) => [spots[a].n[0], way * spots[a].n[1], spots[a].n[2]],
        })
    }
  }
  const mirrored = (draw) => {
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

  // 1. Openings of the wheels.
  body.tri = body.tri.slice()
  body.take((p) => Math.min(...AXLES.map((u) => Math.hypot(p[0] - u, p[2] - HUB))) - ARCH, {
    fine: 1,
    only: (p) => p[1] > 55,
  })
  for (const u of AXLES) {
    const arc = []
    for (let k = 0; k <= 44; k++) {
      const a = -0.42 + ((Math.PI + 0.84) * k) / 44,
        [x, z] = [u + ARCH * Math.cos(a), HUB + ARCH * Math.sin(a)],
        hit = side.find(x, z) ?? arc.at(-1)
      if (hit) arc.push({ p: [x, hit.p[1], z], n: hit.n })
    }
    mirrored(() => {
      const ring = (r, y) =>
        arc.map(({ p }) => [u + ((p[0] - u) * r) / ARCH, y ?? p[1], HUB + ((p[2] - HUB) * r) / ARCH])
      // A rolled lip, then the dark liner.
      kit.skin(
        'Renk',
        [
          ring(ARCH),
          arc.map(({ p }) => [
            u + ((p[0] - u) * (ARCH - 0.7)) / ARCH,
            p[1] - 0.9,
            HUB + ((p[2] - HUB) * (ARCH - 0.7)) / ARCH,
          ]),
          arc.map(({ p }) => [
            u + ((p[0] - u) * (ARCH - 0.7)) / ARCH,
            p[1] - 3,
            HUB + ((p[2] - HUB) * (ARCH - 0.7)) / ARCH,
          ]),
        ],
        BLUE,
        { out: (p) => [u - p[0], 0.4, HUB - p[2]], gloss: 0.5 },
      )
      kit.skin(
        'Renk',
        [
          arc.map(({ p }) => [
            u + ((p[0] - u) * (ARCH - 0.7)) / ARCH,
            p[1] - 3,
            HUB + ((p[2] - HUB) * (ARCH - 0.7)) / ARCH,
          ]),
          ring(ARCH + 1.5, 76),
          ring(ARCH + 1.5, 52),
        ],
        BLACK,
        { out: (p) => [u - p[0], 0, HUB - p[2]] },
      )
      kit.at(
        [u, 52, HUB],
        [
          [1, 0, 0],
          [0, 0, 1],
          [0, 1, 0],
        ],
        () => kit.prism('Renk', circle(ARCH + 1.5, 24), [-0.5, 0], BLACK, { backs: false }),
      )
    })
  }

  // 2. Nose. The kidneys, seen from the front.
  const kidney = rounded(
      [
        [1.9, 70.6, 3],
        [27, 69.8, 4.5],
        [37, 60.5, 4],
        [31.5, 47.8, 5],
        [2.6, 45.6, 3.5],
      ],
      3,
      6,
    ),
    grille = outline(kidney)
  const nose = (p) => p[0] < 60
  const flat = (f) => (p) => (p[0] < 75 ? f(p[1], p[2]) : 99)
  sink(
    body,
    body.take(flat(grille), { fine: 2, only: nose }),
    (p) => [p[0] + 5, p[1], p[2]],
    BLACK,
    BLACK,
  )
  // Lamps: a slanted wedge that wraps around the corner.
  const lamp = rounded(
      [
        [37.5, 66.8, 1.5],
        [40.5, 61.2, 2],
        [60, 59.4, 5],
        [72.5, 65.2, 3],
        [80.6, 75.2, 1.6],
        [66, 73.4, 6],
      ],
      2,
      5,
    ),
    lampAt = outline(lamp),
    lampSkin = body.take(flat(lampAt), { fine: 2, only: (p) => p[0] < 72 })
  sink(body, lampSkin, (p, n) => [p[0] + 3.2, p[1] - n[1] * 2.6, p[2] - n[2] * 1.2], [7, 8, 10], BLACK)
  // Air intakes: the middle one and one on each side with a glossy L around it.
  const middle = outline(
      rounded(
        [
          [-1, 37.4],
          [22, 37.4, 1],
          [40, 39.6, 1.5],
          [46.5, 36, 2],
          [38, 26.4, 2],
          [-1, 25.4],
        ],
        1,
        4,
      ),
    ),
    trim = outline(
      rounded(
        [
          [52, 41.6, 2],
          [70, 44.6, 2.5],
          [77.6, 40.5, 2],
          [77, 28.6, 2],
          [70, 24.4, 2],
          [50.5, 26.4, 2.5],
          [54.5, 34.5, 2],
        ],
        2,
        4,
      ),
    ),
    vent = outline(
      rounded(
        [
          [54.8, 35, 1.5],
          [70.4, 36.6, 1.5],
          [71.6, 28.4, 1.5],
          [54.4, 28, 1.8],
        ],
        1.5,
        4,
      ),
    )
  sink(
    body,
    body.take(flat(middle), { fine: 2, only: nose }),
    (p) => [p[0] + 6, p[1], p[2]],
    BLACK,
    PIANO,
  )
  sink(
    body,
    body.take(flat(vent), { fine: 2, only: nose }),
    (p, n) => [p[0] + 4, p[1] - n[1] * 2, p[2]],
    BLACK,
    PIANO,
  )
  show(body, body.take(flat(trim), { fine: 2, only: nose }), PIANO, { gloss: 0.25, lift: 0.15 })

  // 3. Tail. Lamps shaped like a lying L, a black band between them and the dark lower part.
  const tail = (p) => p[0] > 400,
    behind = (f) => (p) => (p[0] > 400 ? f(p[1], p[2]) : 99)
  const light = outline(
      rounded(
        [
          [23, 84.2, 1],
          [47, 82.6, 2],
          [60, 81.4, 3],
          [92, 86.6, 1.5],
          [92, 94.6, 1],
          [62, 96.4, 3],
          [46, 93.4, 3],
          [24, 89.6, 1],
        ],
        2,
        5,
      ),
    ),
    band = outline([
      [-1, 90.8],
      [47, 90.8],
      [47, 93.8],
      [-1, 93.8],
    ]),
    skirt = (p) =>
      p[0] > 390 && p[1] >= 0
        ? p[2] - (36.5 + 5 * smooth(20, 60, p[1]) - 7 * smooth(66, 84, p[1]))
        : 99,
    slit = outline(
      rounded(
        [
          [75.6, 66, 0.8],
          [77.6, 66.4, 0.8],
          [79.4, 55, 1],
          [77.4, 49, 1],
        ],
        0.8,
        3,
      ),
    ),
    glint = outline(
      rounded(
        [
          [38, 52.4],
          [58.5, 54.2],
          [58.5, 56.8],
          [38, 55],
        ],
        0.8,
        3,
      ),
    ),
    recess = outline(
      rounded(
        [
          [-1, 80.6],
          [30, 80.6, 4],
          [33.5, 72, 4],
          [28, 62.4, 4],
          [-1, 62.4],
        ],
        2,
        4,
      ),
    )
  const lit = body.take((p) => Math.max(behind(light)(p), 411 + 1.5 * Math.abs(p[2] - 91) - p[0]), {
    fine: 2,
    only: tail,
  })
  // A bright L on a dark field, a pale strip for reversing and a thin dark rim.
  const within = (d) => (p) => Math.max(light(p[1], p[2]), 411 + 1.5 * Math.abs(p[2] - 91) - p[0]) + d,
    hook = outline(
      rounded(
        [
          [45, 83.4, 0.6],
          [60, 82, 2],
          [100, 87, 1],
          [100, 95],
          [77, 95, 1],
          [75, 88.6, 2],
          [60, 86, 3],
          [46, 86.8, 0.6],
        ],
        0.6,
        4,
      ),
    ),
    strip = outline(
      rounded(
        [
          [25, 85.4, 0.5],
          [44, 84.2, 0.5],
          [44.4, 87.2, 0.5],
          [26, 88.2, 0.5],
        ],
        0.5,
        3,
      ),
    ),
    upper = outline(
      rounded(
        [
          [48, 90.4, 0.6],
          [61, 92.8, 2],
          [73.6, 91.8, 1],
          [73, 90.4, 0.6],
          [60, 88.8, 2],
          [48, 88.8, 0.6],
        ],
        0.6,
        3,
      ),
    ),
    field = (f) => (p) => f(p[1], p[2])
  const [heart, border] = body.split(lit, within(0.55), { fine: 1 })
  show(body, border, [20, 1, 2], { gloss: 0.4, lift: 0.3 })
  let rest = heart
  for (const [f, tint] of [
    [hook, [212, 9, 10]],
    [strip, paint(222, 196, 194)],
    [upper, [150, 5, 7]],
  ]) {
    const [some, more] = body.split(rest, field(f), { fine: 1 })
    show(body, some, tint, { gloss: 0.5, lift: 0.35 })
    rest = more
  }
  show(body, rest, [62, 2, 4], { gloss: 0.6, lift: 0.35 })
  show(body, body.take(behind(band), { fine: 2, only: tail }), PIANO, { gloss: 0.3, lift: 0.3 })
  sink(
    body,
    body.take(behind(slit), { fine: 2, only: tail }),
    (p, n) => p.map((v, k) => v - n[k] * 2.5),
    BLACK,
    BLACK,
  )
  show(body, body.take(behind(glint), { fine: 2, only: tail }), RED, { gloss: 0.5, lift: 0.2 })
  sink(
    body,
    body.take(behind(recess), { fine: 2, only: tail }),
    (p) => [p[0] - 1.6 * smooth(0, 4, -recess(p[1], p[2])), p[1], p[2]],
    BLUE,
    BLUE,
    { gloss: 0.7 },
  )
  show(body, body.take(skirt, { fine: 2, only: (p) => p[0] > 385 }), PIANO, { gloss: 0.35 })
  // The lip under the nose and the sills are black too.
  show(
    body,
    body.take((p) => (p[0] < 60 ? p[2] - 21.4 - 1.4 * smooth(30, 60, p[1]) : 99), { fine: 1 }),
    PIANO,
    { gloss: 0.4 },
  )
  show(
    body,
    body.take((p) => (p[0] > 118 && p[0] < 330 ? p[2] - 23.8 : 99), { fine: 1 }),
    PIANO,
    { gloss: 0.4 },
  )
  show(body, body.tri, BLUE, { gloss: 0.7 })

  // 4. Bonnet and boot lid. Nothing lies under the screens, and a dark gap runs along them.
  const base = outline(
      path(
        FOOT.map(([u, y]) => [u, y]),
        6,
      ).concat([
        [404, -20],
        [126, -20],
      ]),
    ),
    under = (d) => (p) => base(p[0], p[1]) - d
  const hidden = top.take(under(-3), { fine: 1 })
  show(top, top.take(under(1.1), { fine: 1, only: (p) => p[0] < 175 || p[0] > 360 }), BLACK)
  show(top, top.tri, BLUE, { gloss: 0.7 })

  // 5. Cabin. The side windows, cut from the side view, and both screens.
  const frame = [
      [152.5, 93],
      [165, 105],
      [183, 116.8],
      [203, 124.4],
      [226, 128.2],
      [252, 128.8],
      [280, 126.8],
      [306, 121.4],
      [328, 113.4],
      [345, 105.4],
      [350, 101.6],
      [347, 99.4],
      [320, 97.2],
      [270, 95.2],
      [215, 93.4],
      [170, 92.2],
    ],
    dlo = outline([...path(frame.slice(0, 11), 3), ...path(frame.slice(10), 3).slice(1, -1)]),
    shrink = (d) => (u, z) => dlo(u, z) + d
  const slab = (a, b) => (u, z) => {
    // A pane between two leaning pillars, inside the frame.
    const left = a[0] + ((z - 95) * (a[1] - a[0])) / 32 - u,
      right = u - (b[0] + ((z - 95) * (b[1] - b[0])) / 32)
    return Math.max(shrink(2.4)(u, z), left, right)
  }
  const panes = [
      slab([165, 176], [235, 230]),
      slab([245, 238.5], [309, 293]),
      slab([312, 296], [400, 400]),
    ],
    onSide = (f) => (p, q) => Math.max(f(p[0], p[2]), (1.96 - q[1]) * 30, (q[1] - 7.9) * 30),
    glass = { material: 'Cam', gloss: 0.4 }
  // The clear material is faint, so tinted panes lie on top of each other.
  const pane = (mesh, triangles, tint, layers) => {
    for (let k = 0; k < layers; k++) show(mesh, triangles, tint, { ...glass, lift: -0.5 })
  }
  panes.forEach((f, k) => pane(cab, cab.take(onSide(f), { fine: 1 }), [9, 12, 15], k ? 4 : 2))
  show(cab, cab.take(onSide(dlo), { fine: 2 }), PIANO, { gloss: 0.16 })
  const screen = (from, to, low, high, round) => (p, q) => {
    // Rounded rectangle in the own coordinates of the cabin sheet, about in centimetres.
    const [x, y] = [(q[1] - (from + to) / 2) * 44, (q[0] - (low + high) / 2) * 85],
      [w, h] = [((to - from) / 2) * 44, ((high - low) / 2) * 85],
      [a, b] = [Math.abs(x) - w + round, Math.abs(y) - h + round]
    return Math.hypot(Math.max(a, 0), Math.max(b, 0)) + Math.min(Math.max(a, b), 0) - round
  }
  pane(cab, cab.take(screen(-1.76, 1.76, 0.07, 0.94, 5), { fine: 1 }), [9, 12, 15], 2)
  show(cab, cab.take(screen(-1.86, 1.86, -0.1, 0.975, 4), { fine: 2 }), PIANO, { gloss: 0.16 })
  pane(cab, cab.take(screen(8.25, 11.75, 0.08, 0.9, 6), { fine: 1 }), [7, 10, 12], 4)
  show(cab, cab.take(screen(8.12, 11.88, 0.03, 0.95, 7), { fine: 2 }), PIANO, { gloss: 0.16 })
  show(cab, cab.tri, BLUE, { gloss: 0.7 })
  show(lid, lid.tri, BLUE, { gloss: 0.7 })
  // A dark lining, so the paint does not show through the windows.
  const lining = new Mesh()
  lining.sheet(roof(cabin(14, 3).rows.at(-1), 4), () => [0, 0], inside)
  show(lining, lining.tri, [30, 28, 26], { lift: -2 })
  show(cab, cab.tri, DARK, { lift: -1.6 })

  // 6. Joints between the panels.
  seam(side, [
    [152, 91],
    [152.4, 76],
    [151.5, 60],
    [153, 44],
    [158, 33],
    [168, 30.4],
    [200, 30],
    [240, 30.2],
    [285, 31],
    [300, 33.5],
    [312, 42],
    [322, 54],
    [337, 70],
    [347.5, 84],
    [350.5, 94],
    [350, 98],
  ])
  seam(side, [
    [236.5, 92.5],
    [239, 76],
    [240.4, 58],
    [241, 42],
    [241, 30.4],
  ])
  seam(side, [
    [62, 58],
    [58, 66],
    [54, 73.5],
  ])
  seam(side, [
    [391, 52],
    [399, 60],
    [406, 70],
    [411.5, 84],
    [412.5, 89],
  ])
  seam(
    side,
    rounded(
      [
        [374, 80.5],
        [392, 82],
        [391, 93],
        [373, 91.6],
      ],
      3,
      5,
    ).concat([[374, 84]]),
    { sides: [-1], raw: true },
  )
  seam(
    above,
    [
      [27.5, 0],
      [28.5, 25],
      [35, 46],
      [45.5, 62.5],
    ],
    { width: 0.5 },
  )
  seam(
    above,
    [
      [52, 66.5],
      [75, 73],
      [105, 77],
      [135, 77.6],
      [150, 76],
    ],
    { width: 0.5 },
  )
  seam(above, [
    [398, 57],
    [415, 56],
    [430, 52.5],
    [441, 46],
  ])
  seam(rear, [
    [45, 107.5],
    [46, 102],
    [47, 96.8],
  ])
  seam(rear, [
    [47.5, 81.6],
    [44.5, 70],
    [38, 60.4],
    [20, 58.4],
    [0, 58],
  ])

  // 7. Nose details: frames and blades of the kidneys, lamps, badge and plate.
  const on = (view, x, y, lift = 0) => {
    const { p, n } = view.find(x, y)
    return p.map((v, k) => v + n[k] * lift)
  }
  mirrored(() => {
    kit.tube(
      'Renk',
      kidney.map(([y, z]) => on(front, y, z, 0.1)),
      0.62,
      CHROME,
      { closed: true, around: 6, gloss: 0.5 },
    )
    for (let k = 0; k < 9; k++) {
      const y = 5.6 + k * 3.35,
        blade = []
      for (let z = 44; z < 72; z += 0.5) if (grille(y, z) < -0.3) blade.push(z)
      const [a, b] = [blade[0], blade.at(-1)],
        spots = [0, 0.12, 0.5, 0.88, 1].map((t) => a + (b - a) * t),
        rows = [
          [-0.75, 2.6],
          [-0.42, 0.9],
          [0.42, 0.9],
          [0.75, 2.6],
        ]
      const at = spots.map((z, i) =>
        rows.map(([dy, du]) => {
          const p = on(front, y, z)
          return [p[0] + du + (i % 4 ? 0 : 1.2), p[1] + dy, p[2]]
        }),
      )
      kit.skin('Renk', at, (_, c) => (c === 1 || c === 2 ? paint(92, 95, 100) : PIANO), {
        out: () => [-1, 0, 0],
        gloss: 0.2,
      })
    }
    // Two honeycomb halves of daylight and a low beam lens behind each cover.
    for (const [y, z, r] of [
      [51.5, 64.4, 3.7],
      [64.8, 67.4, 3.9],
    ]) {
      const ring = [60, 0, -60, -120, 180, 120].map((a) => {
        const t = (a * Math.PI) / 180
        return on(
          front,
          y + r * 1.25 * Math.cos(t),
          z + r * 0.86 * Math.sin(t) + 0.16 * r * Math.cos(t),
          -1.4,
        )
      })
      kit.tube('Renk', ring, 0.42, [235, 244, 255], { closed: true, around: 6, gloss: -1 })
      const c = on(front, y, z, -2.2)
      kit.at(
        c,
        [
          [0, 1, 0],
          [0, 0, 1],
          [-1, 0, 0],
        ],
        () =>
          kit.lathe(
            'Renk',
            [
              [2.7, 0],
              [2.4, 1.1],
              [1.5, 1.9],
              [0, 2.2],
            ],
            (a) =>
              [paint(70, 78, 90), paint(120, 132, 150), paint(196, 206, 220), paint(230, 236, 244)][a],
            { around: 14, gloss: 0.5 },
          ),
      )
    }
    kit.tube(
      'Renk',
      path(
        [
          [42, 65.4],
          [54, 68.8],
          [66, 72],
          [76.5, 74.6],
        ],
        3,
      ).map(([y, z]) => on(front, y, z, -1.1)),
      0.6,
      CHROME,
      { around: 6, gloss: 0.5 },
    )
    // Fog lamp, sensor and the mesh of the side intake.
    kit.tube(
      'Renk',
      [
        [57, 37.4],
        [63, 38.3],
        [69, 38.8],
      ].map(([y, z]) => on(front, y, z, 0.2)),
      0.95,
      paint(214, 220, 226),
      { around: 6, gloss: 0.4 },
    )
    for (const z of [30, 32, 34])
      kit.tube(
        'Renk',
        [
          [55.5, z],
          [63, z + 0.6],
          [70.5, z + 1],
        ].map(([y, h]) => on(front, y, h, -1)),
        0.32,
        DARK,
        { around: 4 },
      )
    for (const [y, z] of [
      [40, 44],
      [66, 50],
    ]) {
      const { p, n } = front.find(y, z),
        a = unit(cross(n, [0, 0, 1]))
      kit.at(p, [a, cross(n, a), n], () =>
        kit.prism('Renk', circle(1.1, 12), [0, 0.12], [10, 24, 64], { gloss: 0.5 }),
      )
    }
  })
  for (const z of [28.4, 30.8, 33.2, 35.6])
    kit.tube(
      'Renk',
      path(
        [-39, -26, -12, 0, 12, 26, 39].map((y) =>
          [...on(front, Math.abs(y), z, -1.8)].map((v, k) => (k === 1 ? y : v)),
        ),
        5,
      ),
      0.36,
      DARK,
      { around: 4 },
    )
  show(body, lampSkin, [150, 165, 185], { material: 'Cam', gloss: 0.6, lift: 0.1 })
  const badge = (view, y, z, r) => {
    const { p, n } = view.find(y, z),
      a = unit(cross(n, [0, 0, 1]))
    kit.at(p, [a, cross(a, n), n], () => roundel(kit, r))
  }
  badge(front, 0, 74, 4.1)
  badge(rear, 0, 92.3, 4.1)
  const plate = (u, z, out) =>
    kit.at(
      [u, 0, z],
      [
        [0, -out, 0],
        [0, 0, 1],
        [out, 0, 0],
      ],
      () => {
        kit.prism(
          'Renk',
          rounded(
            [
              [-27, -6.6],
              [27, -6.6],
              [27, 6.6],
              [-27, 6.6],
            ],
            0.8,
            3,
          ),
          [-2.2, 0],
          PIANO,
        )
        kit.prism(
          'Renk',
          rounded(
            [
              [-26, -5.6],
              [26, -5.6],
              [26, 5.6],
              [-26, 5.6],
            ],
            0.8,
            3,
          ),
          [0, 0.35],
          paint(236, 236, 232),
        )
        kit.prism(
          'Renk',
          [
            [-25.6, -5.2],
            [-21.4, -5.2],
            [-21.4, 5.2],
            [-25.6, 5.2],
          ],
          [0.35, 0.42],
          paint(24, 62, 150),
          { backs: false },
        )
        kit.at([-23.5, -4, 0.42], AXES, () => write(kit, 'TR', 1.9, 0.34, paint(240, 240, 240)))
        kit.at([2.3, -3.5, 0.35], AXES, () => write(kit, PLATE, 7, 1.05, BLACK, 0.1, 0.5))
      },
    )
  plate(-1.4, 42.6, -1)
  plate(450.2, 71.4, 1)
  {
    // Model name on the boot lid, right of the badge as seen from behind.
    const { p, n } = rear.find(33, 97.6),
      out = [n[0], -n[1], n[2]],
      a = unit(cross(out, [0, 0, 1]))
    kit.at([p[0], -p[1], p[2]], [a, cross(a, out), out], () =>
      write(kit, '218i', 2.7, 0.42, CHROME, 0.3, 0.8),
    )
  }

  // 8. Wheels.
  mirrored(() => {
    for (const u of AXLES)
      kit.at(
        [u, 77, WHEEL],
        [
          [1, 0, 0],
          [0, 0, 1],
          [0, 1, 0],
        ],
        () => wheel(kit),
      )
  })

  // 9. Handles, mirrors, exhausts, fin and wipers.
  mirrored(() => {
    for (const [u, z] of [
      [224, 81.6],
      [331, 84.6],
    ]) {
      const bowl = [0, 1, 2, 3, 4].map((r) =>
        circle(1, 18).map(([a, b]) =>
          on(side, u + a * r * 2.1, z - 0.4 + b * r * 0.72, 0.12 - 0.0 * r),
        ),
      )
      kit.skin(
        'Renk',
        bowl.map((r) => [...r, r[0]]),
        (a) => lerp([2, 5, 13], BLUE, (a / 4) ** 1.5),
        { ring: true, out: () => [0, 1, 0], gloss: 0.4 },
      )
      kit.tube(
        'Renk',
        [-9.4, -8.2, -5, 0, 5, 8.2, 9.4].map((d) =>
          on(side, u + d, z + 0.3, 2.7 - 2.6 * Math.abs(d / 9.4) ** 3),
        ),
        (a) => [0.7, 1.15, 1.4, 1.45, 1.4, 1.15, 0.7][a],
        BLUE,
        { around: 10, gloss: 0.8, flat: 0.8 },
      )
    }
    mirror(kit)
    kit.at(
      [rear.find(56, 34).p[0] - 8, 56, 32.4],
      [
        [0, 1, 0],
        [0, 0, 1],
        [1, 0, 0],
      ],
      () => {
        kit.lathe(
          'Renk',
          [
            [3.3, 1],
            [3.6, 9.4],
            [4.2, 9.6],
            [4.4, 9],
            [4.4, 0],
          ],
          CHROME,
          { around: 20, gloss: 0.6 },
        )
        kit.prism('Renk', circle(3.4, 16), [1, 1.4], BLACK)
      },
    )
    for (const y of [12, 26])
      kit.box('Renk', [438, 447], [y - 0.6, y + 0.6], [24, 33], PIANO, { shade: false })
  })
  kit.at(
    [296, 0, 0],
    [
      [1, 0, 0],
      [0, 0, 1],
      [0, 1, 0],
    ],
    () => {
      const base = (d) => ROOF(296 + d) - 0.6,
        rows = [0, 0.25, 0.5, 0.75, 1].map((k) => {
          const half = 2.6 * (1 - k) ** 0.8 + 0.25,
            [a, b] = [k * 13.5, 19 - k * 1.5]
          return [
            [a, 0],
            [a + 2, half],
            [(a + b) / 2, half],
            [b, 0.4],
            [b, -0.4],
            [(a + b) / 2, -half],
            [a + 2, -half],
            [a, 0],
          ].map(([d, w]) => [d, base(d) * (1 - k) + (base(17) + 6.6) * k, w])
        })
      kit.skin('Renk', rows, BLUE, { ring: true, out: (p) => [p[0] - 11, 0.4, p[2] * 3], gloss: 0.6 })
    },
  )
  const wind = new View(
    cab,
    whole[2].filter((t) => cab.p[t[0]][0] < 200),
    2,
  )
  for (const [from, to] of [
    [
      [137, 34],
      [150, -20],
    ],
    [
      [139, -30],
      [156, -62],
    ],
  ]) {
    const line = [0, 0.25, 0.5, 0.75, 1].map((k) => {
      const [u, y] = lerp(from, to, k),
        p = on(wind, u, Math.abs(y), 0.9)
      return [p[0], y, p[2]]
    })
    kit.tube('Renk', line, 0.5, BLACK, { around: 5 })
  }

  // 10. Inside and below.
  inner(kit)
  const pan = [
    [14, 0],
    [22, 58],
    [48, 76],
    [52, 52],
    [124, 52],
    [126, 80],
    [317, 80],
    [319, 52],
    [391, 52],
    [394, 74],
    [425, 66],
    [438, 40],
    [441, 0],
  ]
  kit.prism(
    'Renk',
    [
      ...pan,
      ...pan
        .slice(1, -1)
        .reverse()
        .map(([u, y]) => [u, -y]),
    ],
    [20, 21],
    BLACK,
  )
}
// Long soft highlights that follow the folds, as under the light lines of a workshop. They
// depend only on how far the surface leans, so they stay calm on every panel.
export function sheen(n) {
  const lean = Math.acos(clamp(n[2], -1, 1)),
    flank = 0.4 + (0.6 * (n[0] * n[0])) / (n[0] * n[0] + n[1] * n[1] + 0.02),
    band = (at, wide) => Math.exp(-(((lean - at) / wide) ** 2))
  return (
    0.2 * band(0.74, 0.17) * flank +
    0.1 * band(1.2, 0.12) * flank +
    0.05 * band(0.12, 0.3) +
    0.028 * (1 - smooth(1.3, 1.75, lean))
  )
}
const AXES = [
  [1, 0, 0],
  [0, 1, 0],
  [0, 0, 1],
]

function roundel(kit, r) {
  kit.lathe(
    'Renk',
    [
      [r, 0],
      [r, 0.35],
      [r * 0.95, 0.55],
      [r * 0.64, 0.55],
    ],
    PIANO,
    { around: 28, gloss: 0.5 },
  )
  kit.lathe(
    'Renk',
    [
      [r * 1.04, 0],
      [r * 1.04, 0.45],
      [r * 0.97, 0.6],
    ],
    CHROME,
    { around: 28, gloss: 0.6 },
  )
  kit.lathe(
    'Renk',
    [
      [r * 0.68, 0.56],
      [r * 0.68, 0.64],
      [r * 0.6, 0.64],
    ],
    CHROME,
    { around: 28, gloss: 0.4 },
  )
  for (let k = 0; k < 4; k++) {
    const arc = Array.from({ length: 7 }, (_, i) => {
      const a = ((k + i / 6) * Math.PI) / 2
      return [r * 0.62 * Math.cos(a), r * 0.62 * Math.sin(a)]
    })
    kit.prism(
      'Renk',
      [[0, 0], ...arc],
      [0.5, 0.62],
      k % 2 ? paint(28, 105, 212) : paint(240, 242, 244),
      { backs: false, gloss: 0.2 },
    )
  }
}
// One wheel around local z, which points away from the car.
function wheel(kit) {
  const tyre = [
    [23.2, -10],
    [26, -11.2],
    [29.6, -11],
    [31.4, -9.6],
    [WHEEL, -7.4],
  ]
  for (const z of [-4.6, 0, 4.6])
    tyre.push([WHEEL, z - 0.5], [WHEEL - 0.8, z - 0.4], [WHEEL - 0.8, z + 0.4], [WHEEL, z + 0.5])
  tyre.push(
    [WHEEL, 7.4],
    [31.4, 9.6],
    [29.6, 11],
    [28.4, 11],
    [28.2, 11.25],
    [26, 11.2],
    [24.2, 10.6],
    [23.4, 9.8],
  )
  kit.lathe('Renk', tyre, RUBBER, { around: 44, gloss: 0.12 })
  kit.lathe(
    'Renk',
    [
      [23.6, 9.6],
      [23.7, 10.3],
      [23, 10.6],
      [22.4, 10.2],
      [22, 8.6],
    ],
    SILVER,
    { around: 44, gloss: 0.6 },
  )
  kit.lathe(
    'Renk',
    [
      [22, 8.6],
      [21.2, 6],
      [20.8, -10],
    ],
    DARK,
    { around: 36 },
  )
  kit.lathe(
    'Renk',
    [
      [20.8, -9],
      [0, -9],
    ],
    BLACK,
    { around: 20 },
  )
  // Brake disc and caliper.
  kit.lathe(
    'Renk',
    [
      [16, -3],
      [16, -0.8],
      [16, -0.8],
      [9, -0.8],
      [9, -0.8],
      [8, 1.2],
      [0, 1.2],
    ],
    paint(120, 120, 122),
    { around: 32, gloss: 0.3 },
  )
  kit.prism(
    'Renk',
    [
      ...circle(17.4, 40).filter((_, k) => k > 15 && k < 23),
      ...circle(11, 40)
        .filter((_, k) => k > 15 && k < 23)
        .reverse(),
    ],
    [-3, 2.6],
    paint(74, 78, 84),
    { gloss: 0.2 },
  )
  // Five pairs of spokes, bright faces with dark flanks.
  for (let k = 0; k < 5; k++) {
    const a = (k / 5) * 2 * Math.PI + Math.PI / 2,
      [c, s] = [Math.cos(a), Math.sin(a)]
    kit.at(
      [0, 0, 0],
      [
        [c, s, 0],
        [-s, c, 0],
        [0, 0, 1],
      ],
      () => {
        for (const way of [1, -1]) {
          const line = [
            [4.6, 1.5, 1.3, 6.6],
            [9, 2.1, 1.15, 7.6],
            [14, 3.1, 1.1, 8.6],
            [19, 4.4, 1.2, 9.3],
            [22.6, 5.6, 1.7, 9.5],
          ]
          const row = (f) => line.map((v) => f(...v).map(([x, y, z]) => [x, y * way, z]))
          kit.skin(
            'Renk',
            row((x, y, w, z) => [
              [x, y - w, z - 0.25],
              [x, y - w * 0.7, z],
              [x, y + w * 0.7, z],
              [x, y + w, z - 0.25],
            ]),
            SILVER,
            { out: () => [0, 0, 1], gloss: 0.7 },
          )
          for (const e of [-1, 1])
            kit.skin(
              'Renk',
              row((x, y, w, z) => [
                [x, y + e * w, z - 0.25],
                [x, y + e * (w + 0.35), z - 4],
              ]),
              DARK,
              { out: () => [0, e * way, 0.2], gloss: 0.3 },
            )
        }
      },
    )
  }
  kit.lathe(
    'Renk',
    [
      [7, 2.4],
      [7, 5.6],
      [6.4, 6.7],
      [3.4, 6.9],
      [3.2, 6.5],
    ],
    SILVER,
    { around: 30, gloss: 0.6 },
  )
  for (let k = 0; k < 5; k++) {
    const a = ((k + 0.5) / 5) * 2 * Math.PI + Math.PI / 2
    kit.at([5 * Math.cos(a), 5 * Math.sin(a), 6.75], AXES, () =>
      kit.prism('Renk', circle(0.8, 8), [0, 0.12], DARK, { backs: false }),
    )
  }
  kit.at([0, 0, 6.4], AXES, () => roundel(kit, 3.1))
}
function mirror(kit) {
  // Foot on the door, arm and the rounded housing. The glass looks back.
  kit.tube(
    'Renk',
    [
      [158, 82, 94],
      [158.5, 87, 95.2],
      [159, 92, 97.4],
    ],
    (a) => [2.6, 2, 1.8][a],
    PIANO,
    { around: 8, gloss: 0.4 },
  )
  const rows = [0, 0.08, 0.25, 0.5, 0.8, 1].map((k) => {
    const swell = Math.sin(Math.min(1, 0.16 + k * 0.95) * (Math.PI / 2)) ** 0.8 * (k ? 1 : 0)
    return Array.from({ length: 25 }, (_, b) => {
      const a = ((b % 24) / 24) * 2 * Math.PI,
        [c, s] = [Math.cos(a), Math.sin(a)],
        q = (Math.abs(c) ** 2.6 + Math.abs(s) ** 2.6) ** (-1 / 2.6)
      return [
        150 + 12 * k - 1.2 * c * k,
        94 + 10 * q * c * swell,
        101.6 + (s > 0 ? 6.8 : 5.4) * q * s * swell + 0.9 * c * swell,
      ]
    })
  })
  kit.skin('Renk', rows, (a, b) => (b % 24 > 13 && b % 24 < 23 ? PIANO : BLUE), {
    ring: true,
    out: (p) => [p[0] - 160, p[1] - 94, p[2] - 101.6],
    gloss: 0.7,
  })
  const rim = rows.at(-1).slice(1)
  kit.face('Renk', rim, [1, 0, 0], PIANO)
  kit.face(
    'Renk',
    rim.map(([u, y, z]) => [u + 0.15, 94 + (y - 94) * 0.88, 101.6 + (z - 101.6) * 0.84]),
    [1, 0, 0],
    paint(150, 164, 178),
    { gloss: 0.3 },
  )
  // Side indicator.
  kit.tube(
    'Renk',
    [
      [153, 100.6, 100.4],
      [155.5, 103, 100.6],
      [158, 104, 100.8],
    ],
    0.4,
    paint(214, 120, 30),
    { around: 5 },
  )
}
function inner(kit) {
  const CLOTH = paint(46, 46, 49),
    TRIM = paint(30, 30, 33),
    plain = { shade: false }
  kit.box('Renk', [130, 400], [-78, 78], [24, 27], TRIM, plain)
  for (const y of [-1, 1])
    kit.box('Renk', [152, 398], y < 0 ? [-80, -76] : [76, 80], [27, 90], TRIM, plain)
  // Dashboard with its screen, console and steering wheel. The driver sits on the left.
  kit.skin(
    'Renk',
    [
      [128, 94],
      [150, 95.4],
      [166, 92.6],
      [170, 87],
      [167, 74],
      [158, 60],
    ].map(([u, z]) => [-76, -40, 0, 40, 76].map((y) => [u + Math.abs(y) * 0.05, y, z])),
    TRIM,
    { out: () => [0.6, 0, 1], gloss: 0.1 },
  )
  kit.box('Renk', [164, 166.5], [-15, 13], [90, 100], BLACK, { ...plain, gloss: 0.3 })
  kit.box('Renk', [166.5, 166.6], [-14, 12], [91, 99], paint(58, 92, 140), plain)
  kit.box('Renk', [160, 262], [-10, 10], [27, 58], TRIM, { ...plain, soft: 2 })
  const tilt = [
    [0.42, 0, 0.91],
    [0, 1, 0],
    [-0.91, 0, 0.42],
  ]
  kit.at([179, 37, 83], tilt, () => {
    const ring = Array.from({ length: 24 }, (_, k) => [
      18 * Math.cos((k / 12) * Math.PI),
      18 * Math.sin((k / 12) * Math.PI),
      0,
    ])
    kit.tube('Renk', ring, 1.5, BLACK, { closed: true, around: 7, gloss: 0.2 })
    kit.prism(
      'Renk',
      rounded(
        [
          [-7, -6],
          [5, -7],
          [5, 7],
          [-7, 6],
        ],
        3,
      ),
      [-2.4, 1],
      TRIM,
    )
    for (const [a, b] of [
      [
        [0, 6],
        [2, 17],
      ],
      [
        [0, -6],
        [2, -17],
      ],
      [
        [-6, 0],
        [-17, 0],
      ],
    ])
      kit.rod('Renk', [...a, -1], [...b, -0.5], 1.3, SILVER, { around: 6 })
    kit.at([-0.6, 0, 1], AXES, () => roundel(kit, 2.6))
  })
  const seat = (u, y, wide, rest) => {
    kit.box('Renk', [u, u + 50], [y - wide, y + wide], [44, 57], CLOTH, { ...plain, soft: 4 })
    // The back leans, with raised sides and a head rest on two posts.
    const lean = [
      [0.94, 0, -0.34],
      [0, 1, 0],
      [0.34, 0, 0.94],
    ]
    kit.at([u + 46, y, 52], lean, () => {
      kit.box('Renk', [0, 11], [-wide, wide], [0, 58], CLOTH, { ...plain, soft: 4 })
      for (const s of [-1, 1])
        kit.box('Renk', [-4, 9], s < 0 ? [-wide - 1, -wide + 7] : [wide - 7, wide + 1], [4, 46], TRIM, {
          ...plain,
          soft: 3,
        })
      for (const r of rest) {
        for (const s of [-4, 4])
          kit.rod('Renk', [5, r + s, 57], [5, r + s, 64], 0.7, SILVER, { around: 6 })
        kit.box('Renk', [0.5, 9.5], [r - 13, r + 13], [62, 78], CLOTH, { ...plain, soft: 3.5 })
      }
    })
  }
  seat(186, 37, 24, [0])
  seat(186, -37, 24, [0])
  kit.box('Renk', [276, 326], [-64, 64], [44, 58], CLOTH, { ...plain, soft: 4 })
  kit.at(
    [322, 0, 54],
    [
      [0.88, 0, -0.47],
      [0, 1, 0],
      [0.47, 0, 0.88],
    ],
    () => {
      kit.box('Renk', [0, 12], [-64, 64], [0, 46], CLOTH, { ...plain, soft: 4 })
      for (const r of [-38, 38])
        kit.box('Renk', [1, 9], [r - 12, r + 12], [45, 56], CLOTH, { ...plain, soft: 3 })
    },
  )
  kit.box('Renk', [345, 402], [-60, 60], [93, 95], TRIM, plain)
  kit.box('Renk', [188, 191], [-10, 10], [118, 124.5], BLACK, { ...plain, soft: 1 })
}
