// Solid shapes with plain colours and normals. scripts/avlu-isik.mjs turns them into the baked
// colours of the model. Sizes are design centimetres: x right, y toward the road, z up.
import { ShapeUtils, Vector2 } from 'three'
import { SCALE, add, cross, unit } from './avlu-sekil.mjs'

export const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
export const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
export const lerp = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k)
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v))
export const smooth = (a, b, v) => {
  const t = clamp((v - a) / (b - a), 0, 1)
  return t * t * (3 - 2 * t)
}
// Points on a rounded polygon. Each corner is [x, y] or [x, y, radius].
export function rounded(corners, radius = 0, steps = 5) {
  const out = []
  corners.forEach((c, k) => {
    const r = c[2] ?? radius,
      a = corners.at(k - 1),
      b = corners[(k + 1) % corners.length]
    if (!r) return out.push([c[0], c[1]])
    const toward = (p) => {
      const d = Math.hypot(p[0] - c[0], p[1] - c[1]),
        q = Math.min(r, d / 2) / d
      return [c[0] + (p[0] - c[0]) * q, c[1] + (p[1] - c[1]) * q]
    }
    const [p, q] = [toward(a), toward(b)]
    for (let i = 0; i <= steps; i++) {
      const t = i / steps
      out.push([0, 1].map((n) => (1 - t) ** 2 * p[n] + 2 * t * (1 - t) * c[n] + t * t * q[n]))
    }
  })
  return out
}
export const circle = (r, around = 20, [x, y] = [0, 0]) =>
  Array.from({ length: around }, (_, k) => {
    const a = (k / around) * 2 * Math.PI
    return [x + r * Math.cos(a), y + r * Math.sin(a)]
  })

// `gloss` 0…1 adds a baked reflection. `glow` keeps the colour as it is, for lamps.
export class Kit {
  parts = new Map()
  // Low detail triangles that throw shadows.
  solids = []
  frame = [
    [1, 0, 0],
    [0, 1, 0],
    [0, 0, 1],
    [0, 0, 0],
  ]
  part(material) {
    if (!this.parts.has(material))
      this.parts.set(material, { p: [], n: [], t: [], c: [], g: [], i: [] })
    return this.parts.get(material)
  }
  place([x, y, z]) {
    const [a, b, c, o] = this.frame
    return [0, 1, 2].map((k) => a[k] * x + b[k] * y + c[k] * z + o[k])
  }
  aim([x, y, z]) {
    const [a, b, c] = this.frame
    return [0, 1, 2].map((k) => a[k] * x + b[k] * y + c[k] * z)
  }
  // Draws inside a turned frame: `a`, `b` and `c` are the directions of its own x, y and z.
  at(origin, [a, b, c], draw) {
    const old = this.frame
    this.frame = [this.aim(a), this.aim(b), this.aim(c), this.place(origin)]
    draw()
    this.frame = old
  }
  // Turned around the upright axis by degrees.
  turn(origin, degrees, draw) {
    const a = (degrees * Math.PI) / 180,
      [cos, sin] = [Math.cos(a), Math.sin(a)]
    this.at(
      origin,
      [
        [cos, sin, 0],
        [-sin, cos, 0],
        [0, 0, 1],
      ],
      draw,
    )
  }
  point(part, p, n, uv, tint, gloss) {
    part.p.push(...this.place(p))
    part.n.push(...this.aim(n))
    part.t.push(...uv)
    part.c.push(...tint)
    part.g.push(gloss)
    return part.g.length - 1
  }
  solid(corners, faces) {
    const at = corners.map((v) => this.place(v))
    for (const [a, b, c] of faces) this.solids.push(at[a], at[b], at[c])
  }
  // A flat convex face with its own points. `uv` defaults to the plain texture scale.
  face(material, corners, normal, tint, { gloss = 0, uv = () => [0, 0] } = {}) {
    const part = this.part(material),
      first = corners.map((v) => this.point(part, v, normal, uv(v), tint, gloss))
    for (let k = 2; k < first.length; k++) part.i.push(first[0], first[k - 1], first[k])
  }
  // A box. `cell` splits large sides so light can fall off across them, `soft` bevels the edges.
  box(material, [x0, x1], [y0, y1], [z0, z1], tint, options = {}) {
    const {
        cell = 60,
        gloss = 0,
        grain = 'z',
        soft = 0,
        shade = true,
        skip = '',
        offset = [0, 0],
        scale = SCALE[material] ?? 0.005,
      } = options,
      s = scale,
      low = [x0, y0, z0],
      high = [x1, y1, z1],
      part = this.part(material)
    const long = 'xyz'.indexOf(grain)
    for (let k = 0; k < 3; k++)
      for (const way of [-1, 1]) {
        if (skip.includes((way < 0 ? '-' : '+') + 'xyz'[k])) continue
        const [u, v] = [(k + 1) % 3, (k + 2) % 3],
          cut = (n) => {
            const [a, b] = [low[n] + soft, high[n] - soft],
              count = Math.max(1, Math.ceil((b - a) / cell))
            return Array.from({ length: count + 1 }, (_, i) => a + ((b - a) * i) / count)
          },
          [us, vs] = [cut(u), cut(v)],
          n = [0, 0, 0]
        n[k] = way
        const rows = us.map((a) =>
          vs.map((b) => {
            const p = [0, 0, 0]
            p[k] = way < 0 ? low[k] : high[k]
            p[u] = a
            p[v] = b
            // The grain of the oak picture runs along its u direction.
            const across = [0, 1, 2].filter((q) => q !== k),
              main = across.includes(long) ? long : across[0],
              other = across.find((q) => q !== main)
            const uv =
              material === 'Meşe'
                ? [p[main] * s + offset[0], p[other] * s + offset[1]]
                : [p[across[0]] * s + offset[0], -p[across[1]] * s + offset[1]]
            return this.point(part, p, n, uv, tint, gloss)
          }),
        )
        for (let a = 1; a < us.length; a++)
          for (let b = 1; b < vs.length; b++)
            part.i.push(
              rows[a - 1][b - 1],
              rows[a][b - 1],
              rows[a][b],
              rows[a - 1][b - 1],
              rows[a][b],
              rows[a - 1][b],
            )
      }
    const corner = (i) => [i & 1 ? x1 : x0, i & 2 ? y1 : y0, i & 4 ? z1 : z0]
    if (soft) {
      // Chamfers and corner triangles close the gap left by the smaller sides.
      const inner = (i, k) => corner(i).map((v, n) => (n === k ? v : v + ((i >> n) & 1 ? -soft : soft)))
      for (let k = 0; k < 3; k++) {
        const [u, v] = [(k + 1) % 3, (k + 2) % 3]
        for (const a of [0, 1])
          for (const b of [0, 1]) {
            const i = (a << u) | (b << v),
              j = i | (1 << k),
              n = [0, 0, 0]
            n[u] = a ? Math.SQRT1_2 : -Math.SQRT1_2
            n[v] = b ? Math.SQRT1_2 : -Math.SQRT1_2
            this.face(material, [inner(i, u), inner(j, u), inner(j, v), inner(i, v)], n, tint, {
              gloss,
              uv: (p) => [p[k] * s + offset[0], (p[u] + p[v]) * s + offset[1]],
            })
          }
      }
      for (let i = 0; i < 8; i++)
        this.face(
          material,
          [0, 1, 2].map((k) => inner(i, k)),
          [0, 1, 2].map((k) => ((i >> k) & 1 ? 0.577 : -0.577)),
          tint,
          { gloss },
        )
    }
    if (shade)
      this.solid(
        Array.from({ length: 8 }, (_, i) => corner(i)),
        [
          [0, 1, 3],
          [0, 3, 2],
          [4, 5, 7],
          [4, 7, 6],
          [0, 1, 5],
          [0, 5, 4],
          [2, 3, 7],
          [2, 7, 6],
          [0, 2, 6],
          [0, 6, 4],
          [1, 3, 7],
          [1, 7, 5],
        ],
      )
  }
  // A sheet through rows of points. Normals follow the surface, `out` says which side is seen.
  skin(material, rows, tint, { out, ring = false, gloss = 0, uv = () => [0, 0] }) {
    const part = this.part(material),
      high = rows.length,
      wide = rows[0].length
    const ids = rows.map((row, a) =>
      row.map((at, b) => {
        const up = rows[Math.min(a + 1, high - 1)][b],
          down = rows[Math.max(a - 1, 0)][b],
          left = ring ? row[(b + wide - 2) % (wide - 1)] : row[Math.max(b - 1, 0)],
          right = ring ? row[(b % (wide - 1)) + 1] : row[Math.min(b + 1, wide - 1)],
          hint = unit(out(at, a, b))
        let n = cross(sub(up, down), sub(right, left))
        n = Math.hypot(...n) < 1e-7 ? hint : unit(n)
        if (dot(n, hint) < 0) n = n.map((v) => -v)
        return this.point(
          part,
          at,
          n,
          uv(at, a, b),
          typeof tint === 'function' ? tint(a, b, at) : tint,
          typeof gloss === 'function' ? gloss(a, b) : gloss,
        )
      }),
    )
    for (let a = 1; a < high; a++)
      for (let b = 1; b < wide; b++)
        part.i.push(
          ids[a][b],
          ids[a][b - 1],
          ids[a - 1][b],
          ids[a][b - 1],
          ids[a - 1][b - 1],
          ids[a - 1][b],
        )
  }
  // Turns a profile of [radius, height] around the local z axis. Repeat a point for a sharp edge.
  lathe(material, profile, tint, { around = 20, from = 0, to = 2 * Math.PI, ...rest } = {}) {
    const angle = (b) => from + (b / around) * (to - from),
      rows = profile.map(([r, z]) =>
        Array.from({ length: around + 1 }, (_, b) => [
          r * Math.cos(angle(b)),
          r * Math.sin(angle(b)),
          z,
        ]),
      )
    const slope = profile.map((v, a) => {
      let i = a,
        j = a
      const same = (k) => profile[k][0] === v[0] && profile[k][1] === v[1]
      while (j < profile.length - 1 && same(j)) j++
      while (i > 0 && same(i)) i--
      // A repeated point belongs to the side it is listed on.
      if (a > 0 && profile[a - 1][0] === v[0] && profile[a - 1][1] === v[1]) i = a
      if (a < profile.length - 1 && profile[a + 1][0] === v[0] && profile[a + 1][1] === v[1]) j = a
      return unit([profile[j][1] - profile[i][1], profile[i][0] - profile[j][0], 0])
    })
    const part = this.part(material),
      { gloss = 0, uv = () => [0, 0] } = rest
    const ids = rows.map((row, a) =>
      row.map((at, b) =>
        this.point(
          part,
          at,
          [slope[a][0] * Math.cos(angle(b)), slope[a][0] * Math.sin(angle(b)), slope[a][1]],
          uv(at, a, b),
          typeof tint === 'function' ? tint(a, b, at) : tint,
          gloss,
        ),
      ),
    )
    for (let a = 1; a < rows.length; a++) {
      if (profile[a][0] === profile[a - 1][0] && profile[a][1] === profile[a - 1][1]) continue
      for (let b = 1; b <= around; b++) {
        if (profile[a][0]) part.i.push(ids[a][b], ids[a][b - 1], ids[a - 1][b])
        if (profile[a - 1][0]) part.i.push(ids[a][b - 1], ids[a - 1][b - 1], ids[a - 1][b])
      }
    }
  }
  // A closed cylinder between two points.
  rod(material, a, b, radius, tint, { around = 12, gloss = 0, end = radius } = {}) {
    const c = unit(sub(b, a)),
      side = unit(cross(c, Math.abs(c[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0])),
      h = Math.hypot(...sub(b, a))
    this.at(a, [side, cross(c, side), c], () =>
      this.lathe(
        material,
        [
          [0, 0],
          [radius, 0],
          [radius, 0],
          [end, h],
          [end, h],
          [0, h],
        ],
        tint,
        { around, gloss },
      ),
    )
  }
  // A round bar along points.
  tube(material, path, radius, tint, { around = 8, closed = false, gloss = 0, flat = 1 } = {}) {
    let side = null
    const n = path.length,
      loop = closed ? [...path, path[0]] : path
    const rows = loop.map((at, a) => {
      const next = closed ? path[(a + 1) % n] : path[Math.min(a + 1, n - 1)],
        last = closed ? path[(a + n - 1) % n] : path[Math.max(a - 1, 0)],
        along = unit(sub(next, last))
      side = unit(side ? add(side, along, -dot(side, along)) : cross(along, [0.12, 0.31, 0.94]))
      const other = cross(along, side),
        r = typeof radius === 'function' ? radius(a) : radius
      return Array.from({ length: around + 1 }, (_, b) => {
        const q = ((b % around) / around) * 2 * Math.PI
        return add(add(at, side, r * Math.cos(q)), other, r * flat * Math.sin(q))
      })
    })
    this.skin(material, rows, tint, { ring: true, gloss, out: (at, a) => sub(at, loop[a]) })
    if (!closed)
      for (const [end, way] of [
        [0, 1],
        [n - 1, -1],
      ])
        this.face(
          material,
          rows[end].slice(1),
          unit(sub(path[end], path[end + way])),
          typeof tint === 'function' ? tint(end, 0, path[end]) : tint,
          { gloss },
        )
  }
  // A flat outline in local x and y, given thickness along z. `holes` are outlines too.
  prism(
    material,
    outline,
    [z0, z1],
    tint,
    { holes = [], gloss = 0, side = tint, soft = 0, backs = true, uv } = {},
  ) {
    const s = SCALE[material] ?? 0.005,
      map = uv ?? ((p) => [p[0] * s, p[1] * s]),
      part = this.part(material)
    const signed = (l) =>
      l.reduce(
        (sum, p, k) => sum + p[0] * l[(k + 1) % l.length][1] - l[(k + 1) % l.length][0] * p[1],
        0,
      )
    const loops = [outline, ...holes].map((l, k) => (signed(l) > 0 === (k === 0) ? l : l.toReversed())),
      flat = loops.map((l) => l.map(([x, y]) => new Vector2(x, y))),
      all = loops.flat(),
      triangles = ShapeUtils.triangulateShape(flat[0], flat.slice(1))
    for (const [z, way] of [[z1, 1], ...(backs ? [[z0, -1]] : [])]) {
      const ids = all.map(([x, y]) =>
        this.point(part, [x, y, z], [0, 0, way], map([x, y, z]), tint, gloss),
      )
      for (const t of triangles) part.i.push(...t.map((k) => ids[k]))
    }
    for (const l of loops)
      l.forEach((a, k) => {
        const b = l[(k + 1) % l.length],
          c = l[(k + 2) % l.length],
          z = l.at(k - 1),
          normal = (p, q) => unit([q[1] - p[1], p[0] - q[0], 0]),
          n = normal(a, b),
          // Round outlines get smooth sides, corners stay sharp.
          ease = (m) => (dot(n, m) > 0.8 ? unit(add(n, m)) : n),
          [na, nb] = [ease(normal(z, a)), ease(normal(b, c))]
        const ids = [
          [a, z0, na],
          [b, z0, nb],
          [b, z1, nb],
          [a, z1, na],
        ].map(([p, h, m]) =>
          this.point(part, [p[0], p[1], h], m, map([p[0] + h, p[1], h]), side, gloss),
        )
        part.i.push(ids[0], ids[1], ids[2], ids[0], ids[2], ids[3])
      })
  }
}

// Block letters as strokes in a unit box, for plates and labels.
const LETTERS = {
  A: [
    [0, 0, 0.5, 1, 1, 0],
    [0.2, 0.36, 0.8, 0.36],
  ],
  B: [
    [
      0, 0.52, 0.75, 0.52, 1, 0.38, 1, 0.14, 0.75, 0, 0, 0, 0, 1, 0.7, 1, 0.92, 0.86, 0.92, 0.66, 0.75,
      0.52,
    ],
  ],
  C: [[1, 0.8, 0.72, 1, 0.28, 1, 0, 0.75, 0, 0.25, 0.28, 0, 0.72, 0, 1, 0.2]],
  D: [[0, 0, 0, 1, 0.6, 1, 1, 0.7, 1, 0.3, 0.6, 0, 0, 0]],
  E: [
    [1, 1, 0, 1, 0, 0, 1, 0],
    [0, 0.52, 0.8, 0.52],
  ],
  Ğ: [
    [1, 0.8, 0.72, 1, 0.28, 1, 0, 0.72, 0, 0.28, 0.28, 0, 0.72, 0, 1, 0.24, 1, 0.48, 0.58, 0.48],
    [0.2, 1.36, 0.5, 1.2, 0.8, 1.36],
  ],
  F: [
    [1, 1, 0, 1, 0, 0],
    [0, 0.52, 0.8, 0.52],
  ],
  H: [
    [0, 0, 0, 1],
    [1, 0, 1, 1],
    [0, 0.52, 1, 0.52],
  ],
  J: [[0.8, 1, 0.8, 0.24, 0.6, 0, 0.24, 0, 0, 0.2]],
  I: [[0.5, 0, 0.5, 1]],
  İ: [
    [0.5, 0, 0.5, 1],
    [0.5, 1.2, 0.5, 1.32],
  ],
  K: [
    [0, 0, 0, 1],
    [1, 1, 0, 0.42],
    [0.35, 0.62, 1, 0],
  ],
  L: [[0, 1, 0, 0, 1, 0]],
  M: [[0, 0, 0, 1, 0.5, 0.4, 1, 1, 1, 0]],
  N: [[0, 0, 0, 1, 1, 0, 1, 1]],
  O: [[0.28, 0, 0, 0.28, 0, 0.72, 0.28, 1, 0.72, 1, 1, 0.72, 1, 0.28, 0.72, 0, 0.28, 0]],
  P: [[0, 0, 0, 1, 0.75, 1, 1, 0.82, 1, 0.62, 0.75, 0.46, 0, 0.46]],
  R: [
    [0, 0, 0, 1, 0.72, 1, 1, 0.84, 1, 0.64, 0.72, 0.5, 0, 0.5],
    [0.5, 0.5, 1, 0],
  ],
  S: [[1, 0.82, 0.74, 1, 0.26, 1, 0, 0.8, 0.08, 0.6, 0.92, 0.4, 1, 0.2, 0.74, 0, 0.26, 0, 0, 0.18]],
  T: [
    [0, 1, 1, 1],
    [0.5, 1, 0.5, 0],
  ],
  U: [[0, 1, 0, 0.26, 0.26, 0, 0.74, 0, 1, 0.26, 1, 1]],
  V: [[0, 1, 0.5, 0, 1, 1]],
  W: [[0, 1, 0.25, 0, 0.5, 0.7, 0.75, 0, 1, 1]],
  Y: [
    [0, 1, 0.5, 0.48, 1, 1],
    [0.5, 0.48, 0.5, 0],
  ],
  Z: [[0, 1, 1, 1, 0, 0, 1, 0]],
  i: [
    [0.5, 0, 0.5, 0.66],
    [0.5, 0.86, 0.5, 1],
  ],
  0: [[0.28, 0, 0, 0.28, 0, 0.72, 0.28, 1, 0.72, 1, 1, 0.72, 1, 0.28, 0.72, 0, 0.28, 0]],
  1: [[0.2, 0.76, 0.6, 1, 0.6, 0]],
  2: [[0, 0.76, 0.24, 1, 0.76, 1, 1, 0.78, 1, 0.6, 0, 0, 1, 0]],
  3: [
    [0, 0.84, 0.26, 1, 0.76, 1, 1, 0.8, 0.8, 0.54, 0.4, 0.54],
    [0.8, 0.54, 1, 0.28, 0.76, 0, 0.26, 0, 0, 0.16],
  ],
  4: [[0.75, 0, 0.75, 1, 0, 0.3, 1, 0.3]],
  5: [[1, 1, 0.1, 1, 0, 0.56, 0.7, 0.6, 1, 0.34, 0.76, 0, 0.22, 0, 0, 0.14]],
  6: [[0.9, 0.9, 0.6, 1, 0.2, 0.8, 0, 0.3, 0.26, 0, 0.74, 0, 1, 0.28, 0.76, 0.56, 0.3, 0.56, 0, 0.3]],
  7: [[0, 1, 1, 1, 0.36, 0]],
  8: [
    [
      0.3, 0.53, 0.05, 0.76, 0.3, 1, 0.7, 1, 0.95, 0.76, 0.7, 0.53, 0.3, 0.53, 0, 0.27, 0.26, 0, 0.74,
      0, 1, 0.27, 0.7, 0.53,
    ],
  ],
  9: [[0.1, 0.1, 0.4, 0, 0.8, 0.2, 1, 0.7, 0.74, 1, 0.26, 1, 0, 0.72, 0.24, 0.44, 0.7, 0.44, 1, 0.7]],
}
LETTERS.Ç = [...LETTERS.C, [0.5, 0, 0.56, -0.16, 0.36, -0.24]]
LETTERS.Ş = [...LETTERS.S, [0.5, 0, 0.56, -0.16, 0.36, -0.24]]
LETTERS.G = LETTERS.Ğ.slice(0, 1)
LETTERS.Ö = [...LETTERS.O, [0.24, 1.2, 0.34, 1.2], [0.66, 1.2, 0.76, 1.2]]
LETTERS.Ü = [...LETTERS.U, [0.24, 1.2, 0.34, 1.2], [0.66, 1.2, 0.76, 1.2]]
const SLIM = { I: 0.3, İ: 0.3, i: 0.3, 1: 0.55, ' ': 0.6, L: 0.8, E: 0.85, M: 1.25, W: 1.4 }
// Writes centred text in the local x, y plane, from y = 0 up to `size`.
export function write(kit, text, size, stroke, tint, thick = 0.1, ratio = 0.58) {
  const wide = [...text].map((l) => (SLIM[l] ?? 1) * size * ratio),
    gap = size * 0.2 + stroke * 0.5,
    part = kit.part('Renk')
  let x = -(wide.reduce((a, b) => a + b, 0) + gap * (wide.length - 1)) / 2
  ;[...text].forEach((letter, n) => {
    for (const line of LETTERS[letter] ?? []) {
      const points = []
      for (let k = 0; k < line.length; k += 2) points.push([x + line[k] * wide[n], line[k + 1] * size])
      // One strip with mitred corners.
      const ids = points.map((p, k) => {
        const a = points[Math.max(k - 1, 0)],
          b = points[Math.min(k + 1, points.length - 1)],
          d = (u, v) => unit([v[0] - u[0], v[1] - u[1], 0]),
          [i, o] = [k ? d(a, p) : d(p, b), k < points.length - 1 ? d(p, b) : d(a, p)],
          m = unit(add(i, o)),
          h = stroke / 2 / Math.max(0.55, dot(m, i)),
          cap = k && k < points.length - 1 ? 0 : (k ? 1 : -1) * stroke * 0.5
        return [1, -1].map((s) =>
          kit.point(
            part,
            [p[0] - m[1] * h * s + i[0] * cap, p[1] + m[0] * h * s + i[1] * cap, thick],
            [0, 0, 1],
            [0, 0],
            tint,
            0,
          ),
        )
      })
      for (let k = 1; k < ids.length; k++)
        part.i.push(ids[k - 1][0], ids[k - 1][1], ids[k][1], ids[k - 1][0], ids[k][1], ids[k][0])
    }
    x += wide[n] + gap
  })
}
