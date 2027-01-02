// Shapes for the cabin of the L200: plates with soft edges, things that are round, hoses, seams. Sizes are
// metres. A shape is drawn on a board of its own, u to the right, v up and w toward whoever looks at it,
// and `place` tells where a spot of the board lies in the car. Used by l200-ic.mjs and its parts.
import assert from 'node:assert/strict'
import { ShapeUtils, Vector2 } from 'three'
import { cross, sub, unit } from './araba-kes.mjs'
import { face } from './araba-sac.mjs'

const dot = (a, b) => a.reduce((s, v, k) => s + v * b[k], 0)
export const mix = (a, b, k) => a.map((v, c) => v + (b[c] - v) * k),
  smooth = (a, b, v) => {
    const t = Math.max(0, Math.min(1, (v - a) / (b - a)))
    return t * t * (3 - 2 * t)
  }
// A flat board at `o`. What looks up on it is made square to `u`.
export function board(o, u, v) {
  const a = unit(u),
    w = unit(cross(a, v)),
    b = cross(w, a),
    place = (x, y, z = 0) => o.map((q, k) => q + x * a[k] + y * b[k] + z * w[k])
  return Object.assign(place, { o, u: a, v: b, w })
}
// The way a direction of the board points in the car. Boards may be bent.
function toward(place, [x, y, z], [a, b, c]) {
  const e = 1e-4
  return unit(sub(place(x + a * e, y + b * e, z + c * e), place(x, y, z)))
}

// Outlines: lists of [u, v] without an end.
export const mirror = (loop) => loop.map(([u, v]) => [-u, v]),
  shift = (loop, du, dv = 0) => loop.map(([u, v]) => [u + du, v + dv])
// Corners become arcs of radius `r`, or of the third number of a corner.
export function round(corners, r = 0, fine = 0.35) {
  return corners.flatMap(([x, y, own = r], k) => {
    const [a, b] = [corners.at(k - 1), corners[(k + 1) % corners.length]].map(([u, v]) => [
        u - x,
        v - y,
      ]),
      [la, lb] = [Math.hypot(...a), Math.hypot(...b)],
      [ua, ub] = [a.map((v) => v / la), b.map((v) => v / lb)],
      half = Math.acos(Math.max(-1, Math.min(1, dot(ua, ub)))) / 2
    if (!own || half > 1.55) return [[x, y]]
    const back = Math.min(own / Math.tan(half), la * 0.49, lb * 0.49),
      radius = back * Math.tan(half),
      turn = Math.PI - 2 * half,
      many = Math.max(1, Math.ceil(turn / fine)),
      [p, q] = [ua, ub].map((u) => [x + u[0] * back, y + u[1] * back]),
      to = unit([ua[0] + ub[0], ua[1] + ub[1]]),
      mid = to.map((v, c) => [x, y][c] + v * (radius / Math.sin(half))),
      from = Math.atan2(p[1] - mid[1], p[0] - mid[0])
    let way = Math.atan2(q[1] - mid[1], q[0] - mid[0]) - from
    way -= 2 * Math.PI * Math.round(way / (2 * Math.PI))
    return Array.from({ length: many + 1 }, (_, j) => {
      const w = from + (way * j) / many
      return [mid[0] + Math.cos(w) * radius, mid[1] + Math.sin(w) * radius]
    })
  })
}
export const rect = (u, v, wide, high, r = 0, fine) =>
    round(
      [
        [u - wide / 2, v - high / 2],
        [u + wide / 2, v - high / 2],
        [u + wide / 2, v + high / 2],
        [u - wide / 2, v + high / 2],
      ],
      r,
      fine,
    ),
  circle = (u, v, r, many = 32) =>
    Array.from({ length: many }, (_, k) => {
      const a = (k / many) * 2 * Math.PI
      return [u + r * Math.cos(a), v + r * Math.sin(a)]
    })
// The outline `by` metres farther out.
export function grow(loop, by) {
  const way = ShapeUtils.area(loop.map((q) => new Vector2(...q))) > 0 ? by : -by
  return loop.map(([x, y], k) => {
    const [a, b] = [loop.at(k - 1), loop[(k + 1) % loop.length]],
      [p, q] = [unit([y - a[1], a[0] - x]), unit([b[1] - y, x - b[0]])],
      long = way / Math.max(0.3, 1 + dot(p, q))
    return [x + (p[0] + q[0]) * long, y + (p[1] + q[1]) * long]
  })
}
// Long sides get points between their ends, so that they can bend.
export const dense = (loop, step) =>
  loop.flatMap((a, k) => {
    const b = loop[(k + 1) % loop.length],
      many = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / step))
    return Array.from({ length: many }, (_, j) => mix(a, b, j / many))
  })

const SHARP = Math.cos((32 * Math.PI) / 180)
// A plate with that outline from `from` up to `to`, its upper edge rounded by `edge`. `top` is the part its
// face goes to, or `false` for none. `bend` halves the triangles of the face that often, for bent boards.
export function plate(
  part,
  place,
  loop,
  { from = 0, to, edge = 0, holes = [], top = part, uv, bend = 0, steps = 3 },
) {
  const lay = (to, spot, way, at = spot) =>
      to.point(place(...spot), toward(place, spot, way), to.t && (uv ? uv(at[0], at[1]) : [0, 0])),
    sides = [loop, ...holes].map((own, k) => {
      const list =
          ShapeUtils.area(own.map((q) => new Vector2(...q))) > 0 === !k ? own : own.toReversed(),
        out = list.map(([x, y], j) => {
          const [a, b] = list[(j + 1) % list.length]
          return unit([b - y, x - a])
        })
      return list.map((q, j) => {
        const [a, b] = [out.at(j - 1), out[j]],
          near = dot(a, b),
          m = [0, 1].map((c) => (a[c] + b[c]) / Math.max(0.3, 1 + near)),
          one = unit([a[0] + b[0], a[1] + b[1]])
        // Ahead of a corner its normal is that of one side, behind it that of the other.
        return { q, m, ways: near > SHARP ? [one, one] : [a, b] }
      })
    }),
    rings = [[0, from, 1, 0]]
  if (to - edge > from + 1e-6) rings.push([0, to - edge, 1, 0])
  for (let k = 1; k <= steps && edge; k++) {
    const a = ((k / steps) * Math.PI) / 2
    rings.push([edge * (1 - Math.cos(a)), to - edge * (1 - Math.sin(a)), Math.cos(a), Math.sin(a)])
  }
  for (const side of sides)
    side.forEach((here, k) => {
      const next = side[(k + 1) % side.length],
        ids = rings.map(([inset, w, out, up]) =>
          [
            [here, here.ways[1]],
            [next, next.ways[0]],
          ].map(([{ q, m }, way]) =>
            lay(part, [q[0] - m[0] * inset, q[1] - m[1] * inset, w], [way[0] * out, way[1] * out, up]),
          ),
        )
      for (let r = 1; r < ids.length; r++) {
        face(part, ids[r - 1][0], ids[r - 1][1], ids[r][1])
        face(part, ids[r - 1][0], ids[r][1], ids[r][0])
      }
    })
  if (!top) return
  const flat = sides.map((side) => side.map(({ q, m }) => [q[0] - m[0] * edge, q[1] - m[1] * edge])),
    spots = flat.flat()
  let faces = ShapeUtils.triangulateShape(
    flat[0].map((q) => new Vector2(...q)),
    flat.slice(1).map((list) => list.map((q) => new Vector2(...q))),
  )
  // A rim narrower than its two rounded edges has no face left, and its hole would close.
  const size = (list) => Math.abs(ShapeUtils.area(list.map((q) => new Vector2(...q)))),
    want = flat.slice(1).reduce((s, list) => s - size(list), size(flat[0])),
    have = faces.reduce((s, ids) => s + size(ids.map((k) => spots[k])), 0)
  assert(Math.abs(have - want) < want * 0.01, 'Plakanın deliği kapanıyor: ' + [want, have])
  for (let n = 0; n < bend; n++) {
    const known = new Map(),
      half = (a, b) => {
        const key = Math.min(a, b) * 1e6 + Math.max(a, b)
        if (!known.has(key)) known.set(key, spots.push(mix(spots[a], spots[b], 0.5)) - 1)
        return known.get(key)
      }
    faces = faces.flatMap(([a, b, c]) => {
      const [x, y, z] = [half(a, b), half(b, c), half(c, a)]
      return [
        [a, x, z],
        [x, b, y],
        [z, y, c],
        [x, y, z],
      ]
    })
  }
  const ids = spots.map(([x, y]) => lay(top, [x, y, to], [0, 0, 1]))
  for (const [a, b, c] of faces) face(top, ids[a], ids[b], ids[c])
}
// A flat picture: the part of a sheet of signs or screens from [left, top] to [right, bottom].
export function picture(part, place, loop, [left, top, right, bottom], w = 0) {
  const [us, vs] = [0, 1].map((c) => loop.map((q) => q[c])),
    [x0, x1, y0, y1] = [Math.min(...us), Math.max(...us), Math.min(...vs), Math.max(...vs)],
    ids = loop.map(([u, v]) =>
      part.point(place(u, v, w), toward(place, [u, v, w], [0, 0, 1]), [
        left + ((u - x0) / (x1 - x0)) * (right - left),
        top + ((y1 - v) / (y1 - y0)) * (bottom - top),
      ]),
    )
  for (const [a, b, c] of ShapeUtils.triangulateShape(
    loop.map((q) => new Vector2(...q)),
    [],
  ))
    face(part, ids[a], ids[b], ids[c])
}

// Turned on a lathe around the w of the board: `line` is a list of [radius, w], hard where it bends much.
export function lathe(part, place, line, { at = [0, 0], many = 28, wide = 1 } = {}) {
  const ways = line.slice(1).map(([r, w], k) => unit([w - line[k][1], line[k][0] - r])),
    row = ([r, w], [out, up]) =>
      Array.from({ length: many }, (_, k) => {
        const a = (k / many) * 2 * Math.PI,
          [c, s] = [Math.cos(a), Math.sin(a)]
        return part.point(
          place(at[0] + r * c * wide, at[1] + r * s, w),
          toward(
            place,
            [at[0] + r * c * wide, at[1] + r * s, w],
            unit([(out * c) / wide, out * s, up]),
          ),
          [0, 0],
        )
      })
  for (const [k, way] of ways.entries()) {
    const soft = (other) =>
        other && dot(other, way) > SHARP ? unit([way[0] + other[0], way[1] + other[1]]) : way,
      [low, high] = [row(line[k], soft(ways[k - 1])), row(line[k + 1], soft(ways[k + 1]))]
    for (let j = 0; j < many; j++) {
      const n = (j + 1) % many
      face(part, low[j], low[n], high[n])
      face(part, low[j], high[n], high[j])
    }
  }
}

// The points of a line at even steps.
export function steps(line, step) {
  const out = [line[0]]
  let left = step
  for (let k = 1; k < line.length; k++) {
    const long = Math.hypot(...sub(line[k], line[k - 1]))
    let at = left
    for (; at <= long; at += step) out.push(mix(line[k - 1], line[k], at / long))
    left = at - long
  }
  return out
}
// A soft curve through the given points.
export function curve(points, many = 6) {
  const at = (k) => points[Math.max(0, Math.min(points.length - 1, k))]
  return points.slice(1).flatMap((_, k) => {
    const [a, b, c, d] = [at(k - 1), at(k), at(k + 1), at(k + 2)]
    return Array.from({ length: many + (k === points.length - 2) }, (_, j) => {
      const t = j / many
      return b.map(
        (v, q) =>
          v +
          0.5 *
            t *
            (c[q] -
              a[q] +
              t * (2 * a[q] - 5 * v + 4 * c[q] - d[q] + t * (3 * (v - c[q]) + d[q] - a[q]))),
      )
    })
  })
}
// A hose along a line. `r` may change on the way, `wide` makes it flat: wider along `side`.
export function hose(part, line, r, { many = 8, side = [0, 1, 0], wide = 1, ends = true } = {}) {
  const size = typeof r === 'function' ? r : () => r
  let hold = side
  const rows = line.map((q, k) => {
      const way = unit(sub(line[Math.min(k + 1, line.length - 1)], line[Math.max(k - 1, 0)])),
        u = unit(
          sub(
            hold,
            way.map((v) => v * dot(hold, way)),
          ),
        ),
        v = cross(way, u)
      hold = u
      const own = size(k / (line.length - 1)),
        ids = Array.from({ length: many }, (_, j) => {
          const a = (j / many) * 2 * Math.PI,
            [c, s] = [Math.cos(a), Math.sin(a)]
          return part.point(
            q.map((w, b) => w + own * (u[b] * c * wide + v[b] * s)),
            unit(u.map((w, b) => (w * c) / wide + v[b] * s)),
            [0, 0],
          )
        })
      return { ids, way, q }
    }),
    join = (a, b) => {
      for (let j = 0; j < many; j++) {
        const n = (j + 1) % many
        face(part, a[j], a[n], b[n])
        face(part, a[j], b[n], b[j])
      }
    }
  for (let k = 1; k < rows.length; k++) join(rows[k - 1].ids, rows[k].ids)
  if (ends)
    for (const [{ ids, way, q }, sign] of [
      [rows[0], -1],
      [rows.at(-1), 1],
    ]) {
      const n = way.map((v) => v * sign),
        own = ids.map((id) => part.point(part.p.slice(id * 3, id * 3 + 3), n, [0, 0])),
        mid = part.point(q, n, [0, 0])
      for (let j = 0; j < many; j++) face(part, mid, own[j], own[(j + 1) % many])
    }
}
// Stitches along a line. `up` is the way out of the leather, or tells it for a spot.
export function seam(part, line, up, { long = 0.0052, gap = 0.0034, r = 0.0007 } = {}) {
  const spots = steps(line, long + gap)
  for (let k = 1; k < spots.length; k++) {
    const a = spots[k - 1],
      b = mix(a, spots[k], long / (long + gap)),
      n = typeof up === 'function' ? up(a) : up,
      s = unit(cross(sub(b, a), n)),
      at = (q, side, high) => q.map((v, c) => v + s[c] * side * r + n[c] * high * r)
    for (const side of [1, -1]) {
      const way = unit(n.map((v, c) => v + s[c] * side * 0.8)),
        ids = [at(a, side, -0.4), at(b, side, -0.4), at(b, 0, 1.1), at(a, 0, 1.1)].map((q) =>
          part.point(q, way, [0, 0]),
        )
      face(part, ids[0], ids[1], ids[2])
      face(part, ids[0], ids[2], ids[3])
    }
  }
}

// The skin of a given piece: where a ray along one of the axes meets it first. `from` is the side the ray
// comes from, 1 for the far end of the axis.
export class Skin {
  constructor({ p, i }, faces, axis, from) {
    Object.assign(this, { axis, from, cells: new Map() })
    this.ways = axis === 2 ? [0, 1] : axis === 1 ? [0, 2] : [1, 2]
    const [u, v] = this.ways
    for (const f of faces) {
      const own = [0, 1, 2].map((k) => Array.from(p.slice(i[f + k] * 3, i[f + k] * 3 + 3))),
        ends = [u, v].map((a) => [0, 1].map((s) => Math[s ? 'max' : 'min'](...own.map((q) => q[a]))))
      for (let a = Math.floor(ends[0][0] * 50); a <= Math.floor(ends[0][1] * 50); a++)
        for (let b = Math.floor(ends[1][0] * 50); b <= Math.floor(ends[1][1] * 50); b++) {
          const key = a * 1000 + b
          if (!this.cells.has(key)) this.cells.set(key, [])
          this.cells.get(key).push(own)
        }
    }
  }
  at(a, b) {
    const { axis, from } = this,
      [u, v] = this.ways
    let best
    for (const [A, B, C] of this.cells.get(Math.floor(a * 50) * 1000 + Math.floor(b * 50)) ?? []) {
      const d = (B[u] - A[u]) * (C[v] - A[v]) - (B[v] - A[v]) * (C[u] - A[u])
      if (Math.abs(d) < 1e-13) continue
      const s = ((a - A[u]) * (C[v] - A[v]) - (b - A[v]) * (C[u] - A[u])) / d,
        t = ((B[u] - A[u]) * (b - A[v]) - (B[v] - A[v]) * (a - A[u])) / d
      if (s < -1e-5 || t < -1e-5 || s + t > 1 + 1e-5) continue
      const w = A[axis] + s * (B[axis] - A[axis]) + t * (C[axis] - A[axis])
      if (best === undefined || w * from > best * from) best = w
    }
    return best
  }
}
