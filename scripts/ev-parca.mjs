// Cuts, stretches and moves pieces of the finished model. A part holds p, t, c and i as in
// scripts/ev-glb.mjs. Sizes are plan centimetres.
import { bend } from '../src/genis.ts'

export const blank = () => ({ p: [], t: [], c: [], i: [] })
export class Parts {
  parts = new Map()
  part(material) {
    if (!this.parts.has(material)) this.parts.set(material, blank())
    return this.parts.get(material)
  }
  // Joins another set of parts, moved by `d`.
  join({ parts }, d = [0, 0, 0]) {
    for (const [name, { p, t, c, i }] of parts) {
      const out = this.part(name),
        from = out.p.length / 3
      for (let k = 0; k < p.length; k++) out.p.push(p[k] + d[k % 3])
      for (const v of t) out.t.push(v)
      for (const v of c) out.c.push(v)
      for (const v of i) out.i.push(v + from)
    }
    return this
  }
}

// Connected pieces: { tris, low, high, mid }. `tris` are offsets into part.i.
export function pieces({ p, i }) {
  const n = p.length / 3,
    root = new Int32Array(n),
    seen = new Map()
  for (let k = 0; k < n; k++) root[k] = k
  const find = (k) => {
    while (root[k] !== k) k = root[k] = root[root[k]]
    return k
  }
  const done = new Uint8Array(n)
  for (const v of i) {
    if (done[v]) continue
    done[v] = 1
    const key =
      Math.round(p[v * 3] * 20) +
      ',' +
      Math.round(p[v * 3 + 1] * 20) +
      ',' +
      Math.round(p[v * 3 + 2] * 20)
    if (seen.has(key)) root[find(v)] = find(seen.get(key))
    else seen.set(key, v)
  }
  for (let t = 0; t < i.length; t += 3) {
    root[find(i[t + 1])] = find(i[t])
    root[find(i[t + 2])] = find(i[t])
  }
  const out = new Map()
  for (let t = 0; t < i.length; t += 3) {
    const r = find(i[t])
    let q = out.get(r)
    if (!q) out.set(r, (q = { tris: [], low: [1e9, 1e9, 1e9], high: [-1e9, -1e9, -1e9] }))
    q.tris.push(t)
    for (let a = 0; a < 3; a++)
      for (let k = 0; k < 3; k++) {
        const v = p[i[t + a] * 3 + k]
        if (v < q.low[k]) q.low[k] = v
        if (v > q.high[k]) q.high[k] = v
      }
  }
  return [...out.values()].map((q) => ({ ...q, mid: q.low.map((v, k) => (v + q.high[k]) / 2) }))
}

// Copies triangles through `to`, a function of the point, or a plain [dx, dy, dz].
export function carry(part, tris, out, to) {
  const map = new Map(),
    at = typeof to === 'function' ? to : (v) => [v[0] + to[0], v[1] + to[1], v[2] + to[2]]
  for (const t of tris)
    for (let a = 0; a < 3; a++) {
      const v = part.i[t + a]
      if (!map.has(v)) {
        map.set(v, out.p.length / 3)
        out.p.push(...at([part.p[v * 3], part.p[v * 3 + 1], part.p[v * 3 + 2]]))
        out.t.push(part.t[v * 2], part.t[v * 2 + 1])
        out.c.push(part.c[v * 4], part.c[v * 4 + 1], part.c[v * 4 + 2], part.c[v * 4 + 3])
      }
      out.i.push(map.get(v))
    }
}

const corner = (part, v) => [
  part.p[v * 3],
  part.p[v * 3 + 1],
  part.p[v * 3 + 2],
  part.t[v * 2],
  part.t[v * 2 + 1],
  part.c[v * 4],
  part.c[v * 4 + 1],
  part.c[v * 4 + 2],
  part.c[v * 4 + 3],
]
const between = (a, b, k) => a.map((v, n) => v + (b[n] - v) * k)
// Splits a convex polygon at a plane. Returns the parts below and above it.
export function split(poly, axis, at) {
  const low = [],
    high = []
  poly.forEach((a, k) => {
    const b = poly[(k + 1) % poly.length],
      [da, db] = [a[axis] - at, b[axis] - at]
    if (da <= 1e-7) low.push(a)
    if (da >= -1e-7) high.push(a)
    if ((da > 1e-7 && db < -1e-7) || (da < -1e-7 && db > 1e-7)) {
      // Both sides of a shared edge get the very same point.
      const m = da < db ? between(a, b, -da / (db - da)) : between(b, a, -db / (da - db))
      m[axis] = at
      low.push(m)
      high.push(m)
    }
  })
  return [low, high].map((l) => (l.length > 2 ? l : null))
}
const cross = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
]
const minus = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
// Which way a triangle faces. The plan mirrors the model, so the winding runs the other way.
export function facing(part, t) {
  const [a, b, c] = [0, 1, 2].map((k) => {
      const v = part.i[t + k] * 3
      return [part.p[v], part.p[v + 1], part.p[v + 2]]
    }),
    n = cross(minus(c, a), minus(b, a)),
    l = Math.hypot(...n) || 1
  return { n: n.map((v) => v / l), at: a.map((v, k) => (v + b[k] + c[k]) / 3) }
}
// Rebuilds chosen triangles. `pick` gets the three corners and the way they face, and returns the
// cuts as [axis, at], or nothing to leave the triangle alone. `paint` gets each piece and returns
// it with new corners, or null to drop it. A corner holds x y z, u v and four colour bytes.
export function recut(part, pick, paint) {
  const out = blank(),
    keep = []
  for (const t of every(part)) {
    const q = [0, 1, 2].map((k) => corner(part, part.i[t + k])),
      { n } = facing(part, t),
      cuts = pick(q, n)
    if (!cuts) {
      keep.push(t)
      continue
    }
    let polys = [q]
    for (const [axis, at] of cuts) polys = polys.flatMap((v) => split(v, axis, at).filter(Boolean))
    for (const poly of polys) {
      const made = paint(poly, n)
      if (!made) continue
      const first = out.p.length / 3
      for (const v of made) {
        out.p.push(...v.slice(0, 3))
        out.t.push(v[3], v[4])
        out.c.push(...v.slice(5).map(Math.round))
      }
      for (let k = 2; k < made.length; k++) out.i.push(first, first + k - 1, first + k)
    }
  }
  carry(part, keep, out, [0, 0, 0])
  return out
}
// Cuts at every knot and at `cuts`. Between them the stretch is even, so nothing else is cut.
const planes = (knots, cuts) => [...new Set([...cuts, ...knots.map(([v]) => v)])].sort((a, b) => a - b)
// Stretches triangles over the knots `pick(t, facing)` returns: { X, Y, cuts, lift }. The picture
// on them keeps its scale: it runs on over the new length. `lift(old, now)` adds to the height.
export function stretch(part, tris, out, pick, { picture = true } = {}) {
  const ids = new Map(),
    memo = new Map()
  const put = (v) => {
    const key = v
      .map((n, k) => (k < 3 ? Math.round(n * 200) : k < 5 ? Math.round(n * 1e4) : Math.round(n)))
      .join()
    let id = ids.get(key)
    if (id === undefined) {
      id = out.p.length / 3
      ids.set(key, id)
      out.p.push(v[0], v[1], v[2])
      out.t.push(v[3], v[4])
      out.c.push(...v.slice(5).map(Math.round))
    }
    return id
  }
  for (const t of tris) {
    const side = facing(part, t),
      rule = pick(t, side)
    if (!rule) continue
    const { X, Y, cuts = [[], []], lift } = rule
    const corners = [0, 1, 2].map((k) => corner(part, part.i[t + k]))
    let polys = [corners]
    for (const [axis, knots] of [X, Y].entries()) {
      let lines = memo.get(knots)
      if (!lines) memo.set(knots, (lines = planes(knots, cuts[axis] ?? [])))
      const [a, b] = [
        Math.min(...corners.map((v) => v[axis])),
        Math.max(...corners.map((v) => v[axis])),
      ]
      for (const at of lines) {
        if (at <= a + 1e-6) continue
        if (at >= b - 1e-6) break
        polys = polys.flatMap((q) => split(q, axis, at).filter(Boolean))
      }
    }
    // How the picture changes along the surface: two gradients in space.
    let grad = null
    if (picture) {
      const [a, b, c] = corners,
        [e, f] = [minus(b, a), minus(c, a)],
        [ee, ef, ff] = [dot(e, e), dot(e, f), dot(f, f)],
        det = ee * ff - ef * ef
      if (det > 1e-4)
        grad = [3, 4].map((n) => {
          const [du, dv] = [b[n] - a[n], c[n] - a[n]],
            [p, q] = [(du * ff - dv * ef) / det, (dv * ee - du * ef) / det]
          return e.map((v, k) => v * p + f[k] * q)
        })
    }
    for (const q of polys) {
      const row = q.map((v) => {
        const now = [bend(X, v[0]), bend(Y, v[1]), v[2]]
        if (lift) now[2] = lift(v, now)
        const d = minus(now, v),
          w = v.slice()
        for (let k = 0; k < 3; k++) w[k] = now[k]
        if (grad) for (const n of [0, 1]) w[3 + n] += dot(grad[n], d)
        return put(w)
      })
      for (let k = 2; k < row.length; k++)
        if (row[0] !== row[k - 1] && row[k] !== row[k - 1] && row[0] !== row[k])
          out.i.push(row[0], row[k - 1], row[k])
    }
  }
}
// Keeps only what lies below `at` on an axis.
export function trim(part, tris, axis, at) {
  const out = blank()
  for (const t of tris) {
    const [q] = split(
      [0, 1, 2].map((k) => corner(part, part.i[t + k])),
      axis,
      at,
    )
    if (!q) continue
    const first = out.p.length / 3
    for (const v of q) {
      out.p.push(v[0], v[1], v[2])
      out.t.push(v[3], v[4])
      out.c.push(...v.slice(5).map(Math.round))
    }
    for (let k = 2; k < q.length; k++) out.i.push(first, first + k - 1, first + k)
  }
  return out
}
export const every = (part) => Array.from({ length: part.i.length / 3 }, (_, k) => k * 3)
