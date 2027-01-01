// Drawing tools for the houses of the village. A building is drawn in its own frame, in centimetres
// from the middle of its floor: u to the side, v to the front, w up from the ground. The frame is
// turned and set down on its place, and the light is computed for the way a face looks afterwards.
import { SCALE, cross, paint, random, unit } from './avlu-sekil.mjs'
import { CELLS, FIELD } from './koy-doku.mjs'

export const clamp = (v, a, b) => Math.max(a, Math.min(b, v))
export const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
export const plus = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k]
export const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
export const shade = (tint, k) => tint.map((v) => v * k)
// How often a picture repeats, per centimetre, measured on the things it shows.
const SIZES = {
  ...SCALE,
  'Köy sıvası': 1 / 300,
  'Köy kiremidi': 1 / 230,
  'Köy sacı': 1 / 110,
  'Köy taşı': 1 / 260,
  'Köy tuğlası': 1 / 130,
  'Kuru taş': 1 / 200,
  'Köy tahtası': 1 / 190,
  Çakıl: 1 / 110,
}
// The mean of each picture as linear light: a surface gets the wanted colour with its picture on it.
const MEAN = {
  'Köy sıvası': [0.859, 0.862, 0.843],
  'Köy kiremidi': [0.462, 0.424, 0.391],
  'Köy sacı': [0.593, 0.593, 0.593],
  'Köy taşı': [0.371, 0.341, 0.292],
  'Köy tuğlası': [0.49, 0.32, 0.25],
  'Kuru taş': [0.286, 0.276, 0.224],
  'Köy tahtası': [0.453, 0.391, 0.321],
  'Beton yol': [0.546, 0.529, 0.48],
  Çakıl: [0.474, 0.406, 0.308],
}
export const dye = (material, tint) => {
  const c = tint.map((v, k) => v / MEAN[material][k])
  // What is brighter than white gets darker as a whole and keeps its hue.
  return shade(c, Math.min(1, 255 / Math.max(...c)))
}
const undye = (material, tint) => tint.map((v, k) => v * MEAN[material][k]),
  ROUGH = ['Köy taşı', 'Köy tuğlası', 'Kuru taş', 'Köy tahtası', 'Köy sacı', 'Beton yol']
// Light of the evening. The sun stands low in the west and warms the walls that face it, all others
// get only the blue of the sky. `z` is the height above the ground: it is darker right above it.
const SUN = unit([-0.8, 0.56, 0.24])
export function evening(n, z, fade = 70, even = false) {
  // With `even` all sides get the same share of the sun.
  const sun = even ? 0.24 : Math.max(0, dot(n, SUN)),
    sky = 0.74 + 0.22 * n[2] - (n[2] < -0.3 ? 0.36 : 0) + 0.05 * n[1],
    low = 0.56 + 0.44 * clamp(z / fade, 0, 1) ** 0.7,
    k = low + (1 - low) * Math.max(0, n[2])
  return [(sky * 0.93 + sun * 0.4) * k, (sky * 0.97 + sun * 0.27) * k, (sky * 1.07 + sun * 0.09) * k]
}
// Soft stains on walls and roofs, from −1 to 1, the same for equal points.
const stain = ([x, y, z]) =>
  0.5 * Math.sin(x / 83 + 1.7 * Math.sin(z / 61 + y / 140)) +
  0.3 * Math.sin(y / 71 + 2.1 * Math.sin(x / 97)) +
  0.2 * Math.sin((x + y + 2 * z) / 37)

export const GLASS = [paint(150, 172, 206), paint(58, 70, 88)],
  LIT = [paint(255, 226, 160), paint(255, 190, 104)],
  WHITE = paint(236, 232, 222),
  DARK = paint(52, 40, 32),
  IRON = paint(44, 46, 50)

// The first eight fields of assets/doku/pencere.webp are rooms with curtains, then come these.
export const ROOMS = { araç: 8, 'araç ön': 9, ahır: 10, kapı: 11 }

export class Yapi {
  constructor(shape, { at, a = 0, z, seed = 1 }) {
    const q = (a * Math.PI) / 180
    Object.assign(this, { shape, at, z, cos: Math.cos(q), sin: Math.sin(q), rand: random(seed) })
    // No two houses show the same piece of a picture.
    this.shift = ((seed * 7) % 17) / 17
  }
  world([u, v, w]) {
    return [
      this.at[0] + u * this.cos - v * this.sin,
      this.at[1] + u * this.sin + v * this.cos,
      this.z + w,
    ]
  }
  way([u, v, w]) {
    return [u * this.cos - v * this.sin, u * this.sin + v * this.cos, w]
  }
  // `clean` is 1 where a surface is as new and 0 where rain and moss had their way with it,
  // src/koy-isik.ts reads it from the alpha of the colour.
  point(part, at, uv, tint, clean = 1) {
    part.p.push(...this.world(at))
    part.t.push(...uv)
    part.c.push(...[...tint, clean * 255].map((v) => clamp(Math.round(v), 0, 255)))
    return part.p.length / 3 - 1
  }
  // A flat face. `out` hints where it looks, `grain` is the way of its picture. `dim` darkens it and
  // `dirt` lets it age, numbers or functions of the point. What glows needs no daylight.
  face(material, points, tint, { out, grain, size, dim = 1, dirt = 0, fade = 70, glow = false } = {}) {
    // From afar all walls are plaster of another colour, so a whole quarter needs only few calls.
    if (this.far && ROUGH.includes(material))
      return this.face('Köy sıvası', points, dye('Köy sıvası', undye(material, tint)), {
        out,
        grain,
        dim,
        dirt,
        fade,
      })
    let n = [0, 0, 0]
    for (let k = 2; k < points.length; k++)
      n = plus(n, cross(sub(points[k - 1], points[0]), sub(points[k], points[0])))
    n = unit(n)
    if (out && dot(n, out) < 0) n = shade(n, -1)
    const long = grain ?? (Math.abs(n[2]) > 0.9 ? [1, 0, 0] : unit(cross([0, 0, 1], n))),
      flat = unit(plus(long, n, -dot(long, n))),
      // Pictures run downward, so tiles overlap and stones lie the right way up.
      turn = cross(n, flat)[2] > 1e-6 ? -1 : 1,
      u = shade(flat, turn),
      v = cross(n, u),
      s = size ?? SIZES[material] ?? 0.005,
      to = this.way(n),
      part = this.shape.part(material),
      of = (value, p) => (typeof value === 'function' ? value(p) : value),
      ids = points.map((p) => {
        const light = glow ? [1, 1, 1] : evening(to, p[2], fade, this.even),
          k = of(dim, p),
          t = of(tint, p)
        return this.point(
          part,
          p,
          [dot(p, u) * s + this.shift, dot(p, v) * s + this.shift],
          t.map((c, i) => c * light[i] * k),
          1 - of(dirt, p),
        )
      })
    for (let k = 2; k < ids.length; k++) part.i.push(ids[0], ids[k], ids[k - 1])
  }
  box(material, [u0, u1], [v0, v1], [w0, w1], tint, { grain = 'w', skip = '', ...rest } = {}) {
    const way = { u: [1, 0, 0], v: [0, 1, 0], w: [0, 0, 1] }[grain],
      side = (name, out, points) => {
        if (skip.includes(name)) return
        this.face(material, points, tint, {
          out,
          grain: Math.abs(dot(way, out)) > 0.5 ? undefined : way,
          ...rest,
        })
      }
    side(
      'a',
      [-1, 0, 0],
      [
        [u0, v0, w0],
        [u0, v1, w0],
        [u0, v1, w1],
        [u0, v0, w1],
      ],
    )
    side(
      'b',
      [1, 0, 0],
      [
        [u1, v0, w0],
        [u1, v1, w0],
        [u1, v1, w1],
        [u1, v0, w1],
      ],
    )
    side(
      'c',
      [0, -1, 0],
      [
        [u0, v0, w0],
        [u1, v0, w0],
        [u1, v0, w1],
        [u0, v0, w1],
      ],
    )
    side(
      'd',
      [0, 1, 0],
      [
        [u0, v1, w0],
        [u1, v1, w0],
        [u1, v1, w1],
        [u0, v1, w1],
      ],
    )
    side(
      'e',
      [0, 0, -1],
      [
        [u0, v0, w0],
        [u1, v0, w0],
        [u1, v1, w0],
        [u0, v1, w0],
      ],
    )
    side(
      'f',
      [0, 0, 1],
      [
        [u0, v0, w1],
        [u1, v0, w1],
        [u1, v1, w1],
        [u0, v1, w1],
      ],
    )
  }
  // A square bar between two points.
  bar(p, q, half, tint, material = 'Meşe', rest = {}) {
    const way = unit(sub(q, p)),
      side = unit(cross(way, Math.abs(way[2]) > 0.9 ? [0, 1, 0] : [0, 0, 1])),
      up = cross(way, side),
      [hs, hu] = Array.isArray(half) ? half : [half, half],
      ring = (at) =>
        [
          [-1, -1],
          [1, -1],
          [1, 1],
          [-1, 1],
        ].map(([i, j]) => plus(plus(at, side, i * hs), up, j * hu)),
      [a, b] = [ring(p), ring(q)],
      ways = [shade(up, -1), side, up, shade(side, -1)]
    for (let k = 0; k < 4; k++) {
      const m = (k + 1) % 4
      this.face(material, [a[k], a[m], b[m], b[k]], tint, { out: ways[k], grain: way, ...rest })
    }
    this.face(material, a, tint, { out: shade(way, -1), ...rest })
    this.face(material, b, tint, { out: way, ...rest })
  }
  // A round body: rings [radius, w] around an upright axis, or around `axis` from `at`.
  turn(
    material,
    at,
    rings,
    tint,
    { around = 12, axis = [0, 0, 1], oval = 1, fade, dim = 1, dirt = 0, glow = false } = {},
  ) {
    const part = this.shape.part(material),
      side = unit(cross(axis, Math.abs(axis[2]) > 0.9 ? [0, 1, 0] : [0, 0, 1])),
      other = cross(axis, side),
      s = SIZES[material] ?? 0.005,
      ids = rings.map(([r, w], k) => {
        const [lr, lw] = rings[Math.max(0, k - 1)],
          [hr, hw] = rings[Math.min(rings.length - 1, k + 1)],
          slope = unit([hw - lw || 1e-6, lr - hr, 0])
        return Array.from({ length: around + 1 }, (_, n) => {
          const q = ((n % around) / around) * 2 * Math.PI,
            ray = plus(shade(side, Math.cos(q) * oval), other, Math.sin(q)),
            p = plus(plus(at, axis, w), ray, r),
            normal = unit(plus(shade(ray, slope[0]), axis, slope[1])),
            light = glow ? [1, 1, 1] : evening(this.way(normal), p[2], fade, this.even),
            t = typeof tint === 'function' ? tint(k, n % around) : tint
          return this.point(
            part,
            p,
            [(n / around) * 2 * Math.PI * Math.max(r, 8) * s, -w * s],
            t.map((c, i) => c * light[i] * dim),
            1 - dirt,
          )
        })
      })
    for (let k = 1; k < ids.length; k++)
      for (let n = 0; n < around; n++) {
        const [a, b, c, d] = [ids[k - 1][n], ids[k - 1][n + 1], ids[k][n + 1], ids[k][n]]
        if (rings[k - 1][0] > 1e-3) part.i.push(a, b, c)
        if (rings[k][0] > 1e-3) part.i.push(a, c, d)
      }
  }
  // Crossed cards with leaves or flowers from the leaf picture. `cell` as in scripts/koy-doku.mjs.
  tuft([u, v, w], wide, high, cell, tint, count = 2) {
    const part = this.shape.part('Yaprak'),
      turn = this.rand() * 3
    for (let k = 0; k < count; k++) {
      const q = turn + (k / count) * Math.PI,
        [c, s] = [(Math.cos(q) * wide) / 2, (Math.sin(q) * wide) / 2],
        [a, b] = [cell[0] + 0.003, cell[1] + 0.003],
        far = FIELD - 0.006,
        ids = [
          [[u - c, v - s, w], [a, b + far], 0.62],
          [[u + c, v + s, w], [a + far, b + far], 0.62],
          [[u + c, v + s, w + high], [a + far, b], 1],
          [[u - c, v - s, w + high], [a, b], 1],
        ].map(([p, uv, k]) => this.point(part, p, uv, shade(tint, k)))
      part.i.push(ids[0], ids[2], ids[1], ids[0], ids[3], ids[2])
    }
  }

  // A wall from p to q, seen from outside. `at(s, w, o)` is a place on it: s along, o outward.
  side(p, q, out) {
    const d = [q[0] - p[0], q[1] - p[1], 0],
      long = Math.hypot(...d),
      way = shade(d, 1 / long)
    let n = [way[1], -way[0], 0]
    if (dot(n, [...out, 0]) < 0) n = shade(n, -1)
    return {
      long,
      way,
      n,
      at: (s, w, o = 0) => [p[0] + way[0] * s + n[0] * o, p[1] + way[1] * s + n[1] * o, w],
    }
  }
  // Its surface, cut out around the openings [s0, s1, w0, w1]. `steps` are heights where light or
  // dirt change, `long` is the longest piece in one.
  wall(material, side, [w0, w1], tint, { open = [], steps = [], long = 420, ...rest } = {}) {
    const holes = open.filter((o) => o[2] < w1 && o[3] > w0),
      rows = [...new Set([w0, w1, ...steps, ...holes.flatMap((o) => [o[2], o[3]])])]
        .filter((w) => w >= w0 && w <= w1)
        .sort((a, b) => a - b)
    for (let r = 1; r < rows.length; r++) {
      const [a, b] = [rows[r - 1], rows[r]]
      if (b - a < 0.5) continue
      let from = 0
      for (const [s0, s1] of [
        ...holes.filter((o) => o[2] < b - 0.01 && o[3] > a + 0.01).sort((x, y) => x[0] - y[0]),
        [side.long, side.long],
      ]) {
        const n = Math.max(1, Math.round((s0 - from) / long))
        for (let k = 0; k < n && s0 - from > 0.5; k++) {
          const [x, y] = [from + ((s0 - from) * k) / n, from + ((s0 - from) * (k + 1)) / n]
          this.face(material, [side.at(x, a), side.at(y, a), side.at(y, b), side.at(x, b)], tint, {
            out: side.n,
            grain: side.way,
            ...rest,
          })
        }
        from = Math.max(from, s1)
      }
    }
  }
  // A bar on a wall: s along, w up, o from the wall outward.
  slat(side, [s0, s1], [w0, w1], [o0, o1], tint, material = 'Meşe', rest = {}) {
    const p = (s, w, o) => side.at(s, w, o),
      up = w1 - w0 > s1 - s0,
      grain = up ? [0, 0, 1] : side.way,
      put = (points, out) => this.face(material, points, tint, { out, grain, ...rest })
    put([p(s0, w0, o1), p(s1, w0, o1), p(s1, w1, o1), p(s0, w1, o1)], side.n)
    put([p(s0, w0, o0), p(s0, w0, o1), p(s0, w1, o1), p(s0, w1, o0)], shade(side.way, -1))
    put([p(s1, w0, o0), p(s1, w0, o1), p(s1, w1, o1), p(s1, w1, o0)], side.way)
    put([p(s0, w1, o0), p(s1, w1, o0), p(s1, w1, o1), p(s0, w1, o1)], [0, 0, 1])
    put([p(s0, w0, o0), p(s1, w0, o0), p(s1, w0, o1), p(s0, w0, o1)], [0, 0, -1])
  }
  // A pane with one of the rooms of the picture behind it, see ROOMS. Every point comes with its
  // place in that picture, from 0 to 1. The alpha says whether the lamp is on.
  glass(points, room, lit, dim = 1) {
    const part = this.shape.part('Köy camı'),
      [a, b] = [(room % 4) / 4, Math.floor(room / 4) / 3],
      ids = points.map(([at, s, t]) =>
        this.point(
          part,
          at,
          [a + 0.004 + s * 0.242, b + 0.005 + (1 - t) * 0.323],
          shade([255, 255, 255], dim),
          +lit,
        ),
      )
    for (let k = 2; k < ids.length; k++) part.i.push(ids[0], ids[k], ids[k - 1])
  }
  // A window sunk into its opening: reveal, frame, wings, glass and a sill the rain runs over.
  window(
    side,
    [s0, s1, w0, w1],
    { frame, lit = false, halves = 2, cross: bars = 0, sill = true, deep = 15, wall = WHITE, room },
  ) {
    const p = (s, w, o) => side.at(s, w, o),
      quad = (material, a, b, c, d, tint, rest) => this.face(material, [a, b, c, d], tint, rest),
      reveal = shade(wall, 0.86)
    quad('Renk', p(s0, w0, 0), p(s0, w1, 0), p(s0, w1, -deep), p(s0, w0, -deep), reveal, {
      out: side.way,
      fade: 1,
      dim: 0.86,
    })
    quad('Renk', p(s1, w0, 0), p(s1, w1, 0), p(s1, w1, -deep), p(s1, w0, -deep), reveal, {
      out: shade(side.way, -1),
      fade: 1,
      dim: 0.86,
    })
    quad('Renk', p(s0, w1, 0), p(s1, w1, 0), p(s1, w1, -deep), p(s0, w1, -deep), reveal, {
      out: [0, 0, -1],
      fade: 1,
    })
    const f = 7,
      o = -deep + 2,
      // Shutter, plastic or painted wood, all stand a little before the glass.
      plate = (a, b, c, d, at = o, k = 1) =>
        quad('Renk', p(a, c, at), p(b, c, at), p(b, d, at), p(a, d, at), frame, {
          out: side.n,
          fade: 1,
          dim: k,
        })
    this.glass(
      [
        [p(s0, w0, -deep), 0, 0],
        [p(s1, w0, -deep), 1, 0],
        [p(s1, w1, -deep), 1, 1],
        [p(s0, w1, -deep), 0, 1],
      ],
      room ?? Math.floor(this.rand() * 8),
      lit,
    )
    plate(s0, s0 + f, w0, w1)
    plate(s1 - f, s1, w0, w1)
    plate(s0 + f, s1 - f, w1 - f, w1, o, 0.8)
    plate(s0 + f, s1 - f, w0, w0 + f)
    const wide = (s1 - s0) / halves
    for (let k = 1; k < halves; k++) plate(s0 + k * wide - 5.5, s0 + k * wide + 5.5, w0 + f, w1 - f)
    for (let k = 1; k <= bars; k++) {
      const w = w0 + ((w1 - w0) * k) / (bars + 1)
      plate(s0 + f, s1 - f, w - 1.8, w + 1.8, o - 1)
    }
    if (!sill) return
    const stone = shade(WHITE, 0.8),
      [a, b] = [s0 - 8, s1 + 8]
    quad('Renk', p(s0, w0, -deep), p(s1, w0, -deep), p(b, w0 - 1, 9), p(a, w0 - 1, 9), stone, {
      out: [0, 0, 1],
      fade: 1,
    })
    quad('Renk', p(a, w0 - 1, 9), p(b, w0 - 1, 9), p(b, w0 - 6, 9), p(a, w0 - 6, 9), stone, {
      out: side.n,
      fade: 1,
    })
    quad('Renk', p(a, w0 - 6, 9), p(b, w0 - 6, 9), p(b, w0 - 6, 0), p(a, w0 - 6, 0), stone, {
      out: [0, 0, -1],
      fade: 1,
      dim: 0.7,
    })
  }
  // A lamp beside a door, with its warm light on.
  lamp(side, s, w) {
    this.slat(side, [s - 4, s + 4], [w - 2, w + 1], [0, 13], IRON, 'Renk')
    this.slat(side, [s - 5, s + 5], [w - 20, w - 2], [4, 14], LIT[0], 'Renk', { glow: true })
    this.slat(side, [s - 6.5, s + 6.5], [w - 2, w + 2], [2.5, 15.5], IRON, 'Renk')
  }
  railing(p, q, [w0, w1], tint, { gap = 14, half = 2, material = 'Meşe', cross: x = false } = {}) {
    const d = Math.hypot(q[0] - p[0], q[1] - p[1]),
      at = (t, w) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, w]
    this.bar(at(0, w1 - 3), at(1, w1 - 3), [5, 3], tint, material)
    this.bar(at(0, w0 + 7), at(1, w0 + 7), [2.5, 3], tint, material)
    if (x) {
      const n = Math.max(1, Math.round(d / 95))
      for (let k = 0; k < n; k++) {
        this.bar(at(k / n, w0 + 10), at((k + 1) / n, w1 - 6), [1.8, 2.6], tint, material)
        this.bar(at(k / n, w1 - 6), at((k + 1) / n, w0 + 10), [1.8, 2.6], tint, material)
        if (k) this.bar(at(k / n, w0 + 9), at(k / n, w1 - 5), 2.6, tint, material)
      }
      return
    }
    const n = Math.max(2, Math.round(d / gap))
    for (let k = 1; k < n; k++) this.bar(at(k / n, w0 + 9), at(k / n, w1 - 5), half, tint, material)
  }

  // Small triangles, so moss and faded tiles can vary over a roof.
  patches(material, points, tint, options, most = 210) {
    const cut = (a, b, c) => {
      const long = [
          [a, b, c],
          [b, c, a],
          [c, a, b],
        ],
        far = long.map(([p, q]) => Math.hypot(...sub(p, q))),
        k = far.indexOf(Math.max(...far))
      if (far[k] <= most) return this.face(material, [a, b, c], tint, options)
      const [p, q, r] = long[k],
        m = shade(plus(p, q), 0.5)
      cut(p, m, r)
      cut(m, q, r)
    }
    for (let k = 2; k < points.length; k++) cut(points[0], points[k - 1], points[k])
  }
  // A tiled roof over [u0, u1] × [v0, v1], its lower edge at `w`. `hip` slopes on all four sides,
  // else two gables stand at the ends. Returns the height of the ridge.
  roof(
    [u0, u1],
    [v0, v1],
    w,
    pitch,
    {
      tint,
      hip = true,
      wood = shade(DARK, 1.5),
      across = false,
      soffit = true,
      thick = 15,
      tiles = 'Köy kiremidi',
      moss = 0.4,
      gutter,
      most,
    },
  ) {
    // With `across` the ridge runs from front to back.
    const turn = (p) => (across ? [p[1], p[0], p[2]] : p),
      boards = dye('Köy tahtası', wood),
      [a0, a1, b0, b1] = across ? [v0, v1, u0, u1] : [u0, u1, v0, v1],
      half = (b1 - b0) / 2,
      mid = (b0 + b1) / 2,
      top = w + half * pitch,
      inset = hip ? Math.min(half, (a1 - a0) / 2) : 0,
      ridge = [
        [a0 + inset, mid, top],
        [a1 - inset, mid, top],
      ],
      low = [
        [a0, b0, w],
        [a1, b0, w],
        [a1, b1, w],
        [a0, b1, w],
      ],
      colour = (p) => {
        const s = stain(this.world(p))
        return tint.map(
          (v, k) => v * (1 + 0.13 * s + (s > 0.35 ? (s - 0.35) * [-0.35, 0.05, 0][k] : 0)),
        )
      }
    const slope = (points, out, along) =>
      this.patches(
        tiles,
        points.map(turn),
        colour,
        {
          out: turn(out),
          grain: turn(along),
          fade: 1,
          // Moss grows where the sun does not come, and toward the eaves.
          dirt: (p) =>
            clamp(
              moss * (0.5 + 0.7 * stain(this.world(plus(p, [170, 90, 0])))) +
                0.25 * moss * (1 - (p[2] - w) / Math.max(1, top - w)),
              0,
              1,
            ),
        },
        most,
      )
    slope([low[0], low[1], ridge[1], ridge[0]], [0, -1, 1], [1, 0, 0])
    slope([low[2], low[3], ridge[0], ridge[1]], [0, 1, 1], [1, 0, 0])
    if (hip) {
      slope([low[1], low[2], ridge[1]], [1, 0, 1], [0, 1, 0])
      slope([low[3], low[0], ridge[0]], [-1, 0, 1], [0, 1, 0])
    }
    // The edge boards, a gutter shade below the tiles and the boards under the eaves.
    const edge = (p, q, out) =>
      this.face(
        'Köy tahtası',
        [p, q, plus(q, [0, 0, -1], thick), plus(p, [0, 0, -1], thick)].map(turn),
        boards,
        { out: turn(out), fade: 1 },
      )
    edge(low[0], low[1], [0, -1, 0])
    edge(low[2], low[3], [0, 1, 0])
    if (hip) {
      edge(low[1], low[2], [1, 0, 0])
      edge(low[3], low[0], [-1, 0, 0])
    } else
      for (const [k, out] of [
        [0, -1],
        [1, 1],
      ]) {
        const end = ridge[k],
          [p, q] = k ? [low[1], low[2]] : [low[0], low[3]]
        edge(p, end, [out, 0, 0])
        edge(q, end, [out, 0, 0])
      }
    // A gutter along the eaves: its bottom, its outer side and the dark hollow.
    if (gutter)
      for (const [a, b, out] of [
        [0, 1, [0, -1, 0]],
        [2, 3, [0, 1, 0]],
        ...(hip
          ? [
              [1, 2, [1, 0, 0]],
              [3, 0, [-1, 0, 0]],
            ]
          : []),
      ]) {
        const at = (p, o, h) => turn(plus(plus(p, out, o), [0, 0, 1], h)),
          [p, q] = [low[a], low[b]]
        for (const [o0, h0, o1, h1, way, k] of [
          [0, -13, 9, -11, [0, 0, -1], 1],
          [9, -11, 13, -2, turn(out), 1],
          [0, -4, 13, -2, [0, 0, 1], 0.3],
        ])
          this.face(
            'Renk',
            [at(p, o0, h0), at(q, o0, h0), at(q, o1, h1), at(p, o1, h1)],
            shade(gutter, k),
            { out: way, fade: 1 },
          )
      }
    if (soffit)
      if (hip)
        this.face(
          'Köy tahtası',
          low.map((p) => turn(plus(p, [0, 0, -1], thick))),
          boards,
          { out: [0, 0, -1], dim: 2.4, fade: 1 },
        )
      else
        for (const [p, q] of [
          [low[0], low[1]],
          [low[3], low[2]],
        ])
          this.face(
            'Köy tahtası',
            [p, q, ridge[1], ridge[0]].map((v) => turn(plus(v, [0, 0, -1], thick))),
            boards,
            { out: [0, 0, -1], dim: 2.4, fade: 1 },
          )
    // Round tiles along the ridge and the corners.
    const cap = (p, q) =>
      this.bar(
        turn(plus(p, [0, 0, 1], 1)),
        turn(plus(q, [0, 0, 1], 1)),
        [8, 4.5],
        shade(tint, 0.4),
        'Renk',
        { fade: 1 },
      )
    if (Math.abs(ridge[1][0] - ridge[0][0]) > 5) cap(...ridge)
    if (hip)
      for (const [k, n] of [
        [0, 0],
        [1, 1],
        [2, 1],
        [3, 0],
      ])
        cap(low[k], ridge[n])
    return top
  }
  chimney([u, v], [w0, w1], half, material, tint) {
    this.box(material, [u - half, u + half], [v - half, v + half], [w0, w1], tint, {
      skip: 'e',
      grain: 'u',
      dirt: (p) => (p[2] > w1 - 5 ? 0.9 : 0.4),
    })
    this.box(
      'Köy sıvası',
      [u - half - 5, u + half + 5],
      [v - half - 5, v + half + 5],
      [w1, w1 + 7],
      paint(168, 160, 150),
    )
    for (const s of [-1, 1])
      this.box(
        'Renk',
        [u + s * half * 0.55 - 5, u + s * half * 0.55 + 5],
        [v - half + 3, v + half - 3],
        [w1 + 7, w1 + 24],
        shade(DARK, 1.3),
        { skip: 'e' },
      )
    this.box(
      'Köy sıvası',
      [u - half - 3, u + half + 3],
      [v - half - 3, v + half + 3],
      [w1 + 24, w1 + 30],
      paint(150, 142, 132),
    )
  }
  dish([u, v, w], turn) {
    const way = unit([Math.sin(turn), Math.cos(turn), 0.45])
    this.bar([u, v, w], [u, v, w + 55], 1.8, shade(IRON, 2), 'Renk')
    this.turn(
      'Renk',
      [u, v, w + 58],
      [
        [34, 9],
        [24, 4],
        [0, 0],
      ],
      paint(196, 198, 200),
      { axis: way },
    )
    this.bar([u, v, w + 58], plus([u, v, w + 58], way, 36), 1, shade(IRON, 2), 'Renk')
  }
}
