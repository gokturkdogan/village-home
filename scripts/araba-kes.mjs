// Cutting the car model along a line drawn on its side. All sizes are metres in the axes of the
// model: x to the left of the driver, y up, z toward the nose.
export const sub = (a, b) => a.map((v, k) => v - b[k]),
  cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  unit = (a) => {
    const l = Math.hypot(...a) || 1
    return a.map((v) => v / l)
  }

// A growing part.
export class Part {
  constructor(material, textured) {
    Object.assign(this, { material, p: [], n: [], t: textured ? [] : undefined, i: [] })
  }
  point(p, n, t) {
    this.p.push(...p)
    this.n.push(...n)
    if (this.t) this.t.push(...t)
    return this.p.length / 3 - 1
  }
}

// Which triangles hang together, as a number for each triangle, and the box around each group.
export function pieces({ p, i }) {
  const ids = new Map(),
    of = new Int32Array(p.length / 3)
  for (let v = 0; v < of.length; v++) {
    const key = [0, 1, 2].map((a) => Math.round(p[v * 3 + a] * 1e5)).join()
    if (!ids.has(key)) ids.set(key, ids.size)
    of[v] = ids.get(key)
  }
  const up = Int32Array.from({ length: ids.size }, (_, k) => k),
    top = (k) => {
      while (up[k] !== k) k = up[k] = up[up[k]]
      return k
    }
  for (let k = 0; k < i.length; k += 3) {
    const a = top(of[i[k]])
    up[top(of[i[k + 1]])] = a
    up[top(of[i[k + 2]])] = a
  }
  const groups = new Map()
  for (let k = 0; k < i.length; k += 3) {
    const a = top(of[i[k]])
    let g = groups.get(a)
    if (!g) groups.set(a, (g = { faces: [], low: [9, 9, 9], high: [-9, -9, -9] }))
    g.faces.push(k)
    for (let q = 0; q < 3; q++)
      for (let c = 0; c < 3; c++) {
        const v = p[i[k + q] * 3 + c]
        g.low[c] = Math.min(g.low[c], v)
        g.high[c] = Math.max(g.high[c], v)
      }
  }
  return [...groups.values()]
}

// A closed line on the side of the car, [z, y] points. `away` is positive inside of it.
export class Outline {
  constructor(points) {
    this.points = points
    this.low = [0, 1].map((a) => Math.min(...points.map((q) => q[a])))
    this.high = [0, 1].map((a) => Math.max(...points.map((q) => q[a])))
  }
  // Nearest place on the line: distance and how far along, in points.
  nearest(z, y) {
    const { points } = this
    let best = Infinity,
      at = 0
    for (let k = 0; k < points.length; k++) {
      const [az, ay] = points[k],
        [bz, by] = points[(k + 1) % points.length],
        [dz, dy] = [bz - az, by - ay],
        s = Math.max(0, Math.min(1, ((z - az) * dz + (y - ay) * dy) / (dz * dz + dy * dy || 1))),
        d = (z - az - s * dz) ** 2 + (y - ay - s * dy) ** 2
      if (d < best) {
        best = d
        at = k + s
      }
    }
    return [Math.sqrt(best), at]
  }
  away(z, y) {
    const { points, low, high } = this,
      out = Math.max(low[0] - z, z - high[0], low[1] - y, y - high[1])
    if (out > 0.1) return -out
    let odd = false
    for (let k = 0, q = points.length - 1; k < points.length; q = k++) {
      const [az, ay] = points[k],
        [bz, by] = points[q]
      if (ay > y !== by > y && z < ((bz - az) * (y - ay)) / (by - ay) + az) odd = !odd
    }
    return this.nearest(z, y)[0] * (odd ? 1 : -1)
  }
}

const key = (a, b) => (a < b ? a * 4194304 + b : b * 4194304 + a)
// Splits triangles in two along f = 0. Edges near the line are first halved until they are shorter
// than `fine`, so that the cut follows a curve. Returns the two sides and the cut itself.
export function split(part, faces, f, fine = 0.01) {
  const p = Array.from(part.p),
    n = Array.from(part.n),
    t = part.t && Array.from(part.t),
    value = new Map(),
    at = (v) => {
      if (!value.has(v)) value.set(v, f(p[v * 3], p[v * 3 + 1], p[v * 3 + 2]))
      return value.get(v)
    },
    between = (a, b, s) => {
      for (let c = 0; c < 3; c++) p.push(p[a * 3 + c] + (p[b * 3 + c] - p[a * 3 + c]) * s)
      const d = unit([0, 1, 2].map((c) => n[a * 3 + c] + (n[b * 3 + c] - n[a * 3 + c]) * s))
      n.push(...d)
      if (t) for (let c = 0; c < 2; c++) t.push(t[a * 2 + c] + (t[b * 2 + c] - t[a * 2 + c]) * s)
      return p.length / 3 - 1
    },
    long = (a, b) =>
      Math.hypot(p[a * 3] - p[b * 3], p[a * 3 + 1] - p[b * 3 + 1], p[a * 3 + 2] - p[b * 3 + 2])
  let now = faces.map((k) => [part.i[k], part.i[k + 1], part.i[k + 2]])
  // Points that share a place must split alike, whatever their direction is.
  const place = (v) => [0, 1, 2].map((c) => Math.round(p[v * 3 + c] * 1e6)).join()
  for (let round = 0; round < 12; round++) {
    const middle = new Map(),
      half = (a, b) => {
        const k = key(a, b)
        if (!middle.has(k)) {
          const l = long(a, b),
            near = Math.min(Math.abs(at(a)), Math.abs(at(b))) < l * 0.75 + 0.002
          middle.set(k, l > fine && near ? between(a, b, 0.5) : -1)
        }
        return middle.get(k)
      }
    let cut = false
    const next = []
    for (const [a, b, c] of now) {
      const [x, y, z] = [half(a, b), half(b, c), half(c, a)],
        many = (x >= 0) + (y >= 0) + (z >= 0)
      if (!many) next.push([a, b, c])
      else if (many === 3) next.push([a, x, z], [x, b, y], [z, y, c], [x, y, z])
      else {
        // Turned so that the first edge is halved, and with two the second one too.
        const [q, r, s, u, v] =
          many === 1
            ? x >= 0
              ? [a, b, c, x]
              : y >= 0
                ? [b, c, a, y]
                : [c, a, b, z]
            : z < 0
              ? [a, b, c, x, y]
              : x < 0
                ? [b, c, a, y, z]
                : [c, a, b, z, x]
        if (many === 1) next.push([q, u, s], [u, r, s])
        else next.push([u, r, v], [q, u, v], [q, v, s])
      }
      cut ||= many > 0
    }
    now = next
    if (!cut) break
  }
  const crossing = new Map(),
    meet = (a, b) => {
      const k = key(a, b)
      if (!crossing.has(k)) {
        // The same place is found from both directions.
        if (place(a) > place(b)) [a, b] = [b, a]
        let [low, high] = [0, 1]
        const sign = at(a) > 0,
          spot = (s) => [0, 1, 2].map((c) => p[a * 3 + c] + (p[b * 3 + c] - p[a * 3 + c]) * s)
        for (let q = 0; q < 18; q++) {
          const s = (low + high) / 2
          if (f(...spot(s)) > 0 === sign) low = s
          else high = s
        }
        const v = between(a, b, (low + high) / 2)
        value.set(v, 0)
        crossing.set(k, v)
      }
      return crossing.get(k)
    },
    inside = [],
    outside = [],
    line = []
  for (const tri of now) {
    const over = tri.map((v) => at(v) > 0),
      many = over.filter(Boolean).length
    if (many === 3) inside.push(...tri)
    else if (!many) outside.push(...tri)
    else {
      const k = over.indexOf(many === 1),
        [a, b, c] = [tri[k], tri[(k + 1) % 3], tri[(k + 2) % 3]],
        [x, y] = [meet(a, b), meet(a, c)],
        [one, two] = many === 1 ? [inside, outside] : [outside, inside]
      one.push(a, x, y)
      two.push(x, b, c, x, c, y)
      line.push(many === 1 ? [x, y] : [y, x])
    }
  }
  const make = (i) => ({ material: part.material, p, n, t, i })
  return { inside: make(inside), outside: make(outside), line, p }
}

// The pairs of a cut as closed loops of places.
export function loops({ line, p }) {
  const spot = (v) => [p[v * 3], p[v * 3 + 1], p[v * 3 + 2]],
    name = (q) => q.map((v) => Math.round(v * 2e4)).join(),
    next = new Map()
  for (const [a, b] of line) {
    const [q, r] = [spot(a), spot(b)]
    if (name(q) !== name(r)) next.set(name(q), r)
  }
  const out = []
  while (next.size) {
    const [start] = next.keys(),
      loop = []
    for (let k = start; next.has(k); ) {
      const q = next.get(k)
      next.delete(k)
      loop.push(q)
      k = name(q)
    }
    if (loop.length > 2 && name(loop.at(-1)) === start) out.push(loop)
  }
  return out
}
