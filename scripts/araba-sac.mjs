// Sheet metal for the doors of the cars: sheets through rows of points, seals, boxes, and the ends of
// what was cut in two. Used by araba-kapi.mjs and kamyonet-kapi.mjs.
import { ShapeUtils, Vector2 } from 'three'
import { Part, cross, loops, sub, unit } from './araba-kes.mjs'

// Linings that reach past the edge of a door are parted at the pillar, with both ends closed.
export const capped = (part, { line: cut, p }, side, uv) => {
  const ends = [new Part(part.material, !!part.t), new Part(part.material, !!part.t)]
  for (const loop of loops({ line: cut, p })) {
    // Flat in the direction in which it is wider, seen along the cut.
    const mid = [0, 1, 2].map((a) => loop.reduce((s, q) => s + q[a], 0) / loop.length)
    let n = [0, 0, 0]
    loop.forEach((q, k) => {
      const c = cross(sub(q, mid), sub(loop[(k + 1) % loop.length], mid))
      n = n.map((v, a) => v + c[a])
    })
    n = unit(n)
    const u = unit(cross(n, Math.abs(n[0]) > 0.9 ? [0, 1, 0] : [1, 0, 0])),
      v = cross(n, u),
      flat = loop.map((q) => {
        const d = sub(q, mid)
        return new Vector2(
          d.reduce((s, w, a) => s + w * u[a], 0),
          d.reduce((s, w, a) => s + w * v[a], 0),
        )
      })
    ends.forEach((end, k) => {
      const m = k ? n : n.map((w) => -w),
        ids = loop.map((q) => end.point(q, m, uv))
      for (const corners of ShapeUtils.triangulateShape(flat, []))
        face(end, ...corners.map((q) => ids[q]))
    })
  }
  return ends
}

// A sheet through rows of points, seen from both sides. `facing` tells which way is out.
export const sheet = (part, rows, facing, uv, closed = false) => {
  const ids = rows.map((row, a) =>
    row.map((q, b) => {
      const back = rows[a ? a - 1 : closed ? rows.length - 1 : 0],
        on = rows[a < rows.length - 1 ? a + 1 : closed ? 0 : a],
        n = unit(
          cross(
            sub(on[b], back[b]),
            sub(row[Math.min(b + 1, row.length - 1)], row[Math.max(b - 1, 0)]),
          ),
        ),
        f = facing(q)
      return part.point(q, n[0] * f[0] + n[1] * f[1] + n[2] * f[2] < 0 ? n.map((v) => -v) : n, uv)
    }),
  )
  for (let a = closed ? 0 : 1; a < rows.length; a++)
    for (let b = 1; b < rows[0].length; b++) {
      const [p, q] = [ids[(a || rows.length) - 1], ids[a]]
      face(part, p[b - 1], q[b - 1], q[b])
      face(part, p[b - 1], q[b], p[b])
    }
}
export const tube = (part, points, r, uv, closed = false, around = 7) =>
  sheet(
    part,
    points.map((q, k) => {
      const a = points[k ? k - 1 : closed ? points.length - 1 : 0],
        b = points[k < points.length - 1 ? k + 1 : closed ? 0 : k],
        way = unit(sub(b, a)),
        u = unit(cross(way, [1, 0, 0])),
        v = cross(way, u)
      return Array.from({ length: around + 1 }, (_, m) => {
        const w = (m / around) * 2 * Math.PI
        return q.map((c, d) => c + r * (u[d] * Math.cos(w) + v[d] * Math.sin(w)))
      })
    }),
    () => [1, 0, 0],
    uv,
    closed,
  )
export const box = (part, [x0, x1], [y0, y1], [z0, z1], uv) => {
  for (let a = 0; a < 3; a++)
    for (const s of [0, 1]) {
      const ends = [
          [x0, x1],
          [y0, y1],
          [z0, z1],
        ],
        [b, c] = [(a + 1) % 3, (a + 2) % 3],
        n = [0, 0, 0],
        ids = []
      n[a] = s ? 1 : -1
      for (const [i, j] of [
        [0, 0],
        [1, 0],
        [1, 1],
        [0, 1],
      ]) {
        const q = [0, 0, 0]
        q[a] = ends[a][s]
        q[b] = ends[b][i]
        q[c] = ends[c][j]
        ids.push(part.point(q, n, uv))
      }
      face(part, ids[0], ids[1], ids[2])
      face(part, ids[0], ids[2], ids[3])
    }
}

// The distance of a place to a line, and where along the line that is.
export function span([z, y], [az, ay], [bz, by]) {
  const [u, v] = [bz - az, by - ay],
    t = Math.max(0, Math.min(1, ((z - az) * u + (y - ay) * v) / (u * u + v * v || 1)))
  return [Math.hypot(z - az - u * t, y - ay - v * t), t]
}
// A triangle whose corners run the way its normals ask for. Flat ones are left out.
export function face(part, a, b, c) {
  const [p, q, r] = [a, b, c].map((k) => part.p.slice(k * 3, k * 3 + 3)),
    n = cross(sub(q, p), sub(r, p)),
    way = [0, 1, 2].reduce(
      (s, k) => s + n[k] * (part.n[a * 3 + k] + part.n[b * 3 + k] + part.n[c * 3 + k]),
      0,
    )
  if (Math.hypot(...n) < 1e-10) return
  part.i.push(...(way < 0 ? [a, c, b] : [a, b, c]))
}
// Appends the used points of one part to another.
export function add(to, { p, n, t, i }) {
  const ids = new Map()
  for (const v of i) {
    let id = ids.get(v)
    if (id === undefined) {
      id = to.p.length / 3
      ids.set(v, id)
      to.p.push(p[v * 3], p[v * 3 + 1], p[v * 3 + 2])
      to.n.push(n[v * 3], n[v * 3 + 1], n[v * 3 + 2])
      if (to.t) to.t.push(t[v * 2], t[v * 2 + 1])
    }
    to.i.push(id)
  }
}
export const mirrored = ({ p, n, t, i }, side) =>
  side > 0
    ? { p, n, t, i }
    : {
        p: p.map((v, k) => (k % 3 ? v : -v)),
        n: n.map((v, k) => (k % 3 ? v : -v)),
        t,
        i: i.map((_, k) => i[k % 3 === 0 ? k : k % 3 === 1 ? k + 1 : k - 1]),
      }
