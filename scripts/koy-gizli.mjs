// Takes out what nobody can ever see of a house: the back of a board on a wall, the end of a beam in
// it, stones below the ground. Both sides of every triangle are drawn, so one stays as soon as either
// side can be seen. Nothing that is taken out could be seen, so nothing behind it comes to light.
const CELL = 25,
  // So far from a place nothing may stand for it to count as open.
  FAR = 300,
  // Lower than this above the ground nobody looks up from.
  LOW = 120,
  // The land is drawn in triangles and may lie lower than computed.
  LOOSE = 40,
  // Places on a triangle stand no farther apart than this. Two bars that cross hide the middle of
  // each other, a post their ends, and still one sees what lies between.
  STEP = 16,
  // Leaves have holes. They hide nothing and always stay.
  OPEN = new Set(['Yaprak']),
  // Ways into the half space before a face: w straight out, u and v along it.
  WAYS = Array.from({ length: 64 }, (_, n) => {
    const w = 1 - (n + 0.5) / 64,
      r = Math.sqrt(1 - w * w)
    return [r * Math.cos(n * 2.399963), r * Math.sin(n * 2.399963), w]
  })

const cross = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
]

// How much each part of a shape holds now, `unseen` looks at all that comes after it.
export const mark = (shape) => new Map([...shape.parts].map(([name, { i }]) => [name, i.length]))

export function unseen(shape, before, land) {
  // Nine numbers for each triangle: a corner and the ways to the other two.
  const all = []
  for (const [name, { p, i }] of shape.parts) {
    if (OPEN.has(name)) continue
    for (let k = before.get(name) ?? 0; k < i.length; k += 3)
      for (let q = 0; q < 3; q++) {
        const [a, v] = [i[k] * 3, i[k + q] * 3]
        for (let n = 0; n < 3; n++) all.push(q ? p[v + n] - p[a + n] : p[v + n])
      }
  }
  const tris = Float64Array.from(all),
    count = tris.length / 9,
    low = [Infinity, Infinity, Infinity],
    high = [-Infinity, -Infinity, -Infinity],
    span = (t, n) => {
      const [a, b, c] = [tris[t * 9 + n], tris[t * 9 + 3 + n], tris[t * 9 + 6 + n]]
      return [a + Math.min(0, b, c), a + Math.max(0, b, c)]
    }
  for (let t = 0; t < count; t++)
    for (let n = 0; n < 3; n++) {
      const [a, b] = span(t, n)
      low[n] = Math.min(low[n], a)
      high[n] = Math.max(high[n], b)
    }
  // The triangles by the cubes of a grid they pass through.
  const size = low.map((v, n) => Math.floor((high[n] - v) / CELL) + 1),
    each = (t, put) => {
      const [x, y, z] = [0, 1, 2].map((n) =>
          span(t, n).map((v) => Math.floor((v - low[n]) / CELL + 1e-9)),
        ),
        o = t * 9,
        normal = cross(tris.subarray(o + 3, o + 6), tris.subarray(o + 6, o + 9)),
        reach = ((Math.abs(normal[0]) + Math.abs(normal[1]) + Math.abs(normal[2])) * CELL) / 2
      for (let a = x[0]; a <= x[1]; a++)
        for (let b = y[0]; b <= y[1]; b++)
          for (let c = z[0]; c <= z[1]; c++) {
            const off =
              normal[0] * (low[0] + (a + 0.5) * CELL - tris[o]) +
              normal[1] * (low[1] + (b + 0.5) * CELL - tris[o + 1]) +
              normal[2] * (low[2] + (c + 0.5) * CELL - tris[o + 2])
            if (Math.abs(off) <= reach * 1.001) put((a * size[1] + b) * size[2] + c)
          }
    },
    first = new Int32Array(size[0] * size[1] * size[2] + 1)
  for (let t = 0; t < count; t++) each(t, (c) => first[c + 1]++)
  for (let c = 1; c < first.length; c++) first[c] += first[c - 1]
  const next = first.slice(),
    inside = new Int32Array(first.at(-1))
  for (let t = 0; t < count; t++) each(t, (c) => (inside[next[c]++] = t))

  // Whether something stands in the way from a place, no farther than FAR.
  const blocked = (x, y, z, dx, dy, dz) => {
    const o = [x - low[0], y - low[1], z - low[2]],
      d = [dx, dy, dz],
      c = o.map((v) => Math.floor(v / CELL)),
      step = d.map(Math.sign),
      wide = d.map((v) => (v ? CELL / Math.abs(v) : Infinity)),
      then = d.map((v, n) => (v ? ((c[n] + (v > 0 ? 1 : 0)) * CELL - o[n]) / v : Infinity))
    for (let way = 0; way < FAR; ) {
      if (c[0] < 0 || c[1] < 0 || c[2] < 0 || c[0] >= size[0] || c[1] >= size[1] || c[2] >= size[2])
        return false
      const cell = (c[0] * size[1] + c[1]) * size[2] + c[2]
      for (let k = first[cell]; k < first[cell + 1]; k++) {
        const t = inside[k] * 9,
          [bx, by, bz, cx, cy, cz] = [
            tris[t + 3],
            tris[t + 4],
            tris[t + 5],
            tris[t + 6],
            tris[t + 7],
            tris[t + 8],
          ],
          hx = dy * cz - dz * cy,
          hy = dz * cx - dx * cz,
          hz = dx * cy - dy * cx,
          det = bx * hx + by * hy + bz * hz
        if (det > -1e-9 && det < 1e-9) continue
        const sx = x - tris[t],
          sy = y - tris[t + 1],
          sz = z - tris[t + 2],
          u = (sx * hx + sy * hy + sz * hz) / det
        if (u < 0 || u > 1) continue
        const qx = sy * bz - sz * by,
          qy = sz * bx - sx * bz,
          qz = sx * by - sy * bx,
          v = (dx * qx + dy * qy + dz * qz) / det
        if (v < 0 || u + v > 1) continue
        const far = (cx * qx + cy * qy + cz * qz) / det
        if (far > 0 && far < FAR) return true
      }
      const n = then[0] < then[1] ? (then[0] < then[2] ? 0 : 2) : then[1] < then[2] ? 1 : 2
      way = then[n]
      then[n] += wide[n]
      c[n] += step[n]
    }
    return false
  }
  const seen = (t) => {
    const o = t * 9,
      a = tris.subarray(o, o + 3),
      b = tris.subarray(o + 3, o + 6),
      c = tris.subarray(o + 6, o + 9),
      normal = cross(b, c),
      long = Math.hypot(...normal)
    // A triangle without a surface shows nothing.
    if (long < 1e-6) return false
    const n = normal.map((v) => v / long),
      u = b.map((v) => v / Math.hypot(...b)),
      v = cross(n, u),
      // Rows along the longest side, from it to the corner across.
      sides = [
        [[0, 0, 0], b, c],
        [b, c, [0, 0, 0]],
        [c, [0, 0, 0], b],
      ].map(([p, q, r]) => [Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]), p, q, r]),
      [most, p, q, r] = sides.reduce((x, y) => (y[0] > x[0] ? y : x)),
      rows = Math.ceil(long / most / STEP)
    for (let j = 0; j <= rows; j++) {
      const t = 0.03 + (0.94 * j) / rows,
        each = Math.ceil((most * (1 - t)) / STEP)
      for (let i = 0; i <= each; i++) {
        const s = (1 - t) * (0.02 + (0.96 * i) / each),
          at = [0, 1, 2].map((k) => a[k] + p[k] + (q[k] - p[k]) * s + (r[k] - p[k]) * t),
          high = at[2] - land(at[0], at[1])
        if (high < -LOOSE) continue
        for (const side of [1, -1])
          for (const [x, y, w] of WAYS) {
            const d = [0, 1, 2].map((k) => u[k] * x + v[k] * y + n[k] * w * side)
            if (d[2] < -0.02 && (high + LOOSE) / -d[2] < LOW) continue
            if (!blocked(...at.map((q, k) => q + n[k] * side * 0.12), ...d)) return true
          }
      }
    }
    return false
  }
  let t = 0,
    gone = 0
  for (const [name, part] of shape.parts) {
    if (OPEN.has(name)) continue
    const from = before.get(name) ?? 0,
      keep = []
    for (let k = from; k < part.i.length; k += 3, t++)
      if (seen(t)) keep.push(part.i[k], part.i[k + 1], part.i[k + 2])
      else gone++
    part.i.length = from
    for (const v of keep) part.i.push(v)
  }
  return gone
}
