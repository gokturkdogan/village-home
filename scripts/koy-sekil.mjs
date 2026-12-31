// Drawing tools for the houses of the village. A building is drawn in its own frame, in centimetres
// from the middle of its floor: u to the side, v to the front, w up from the ground. The frame is
// turned and set down on its place, and the light is computed for the way a face looks afterwards.
import { GROUND, SCALE, cross, daylight, paint, random, unit } from './avlu-sekil.mjs'

export const clamp = (v, a, b) => Math.max(a, Math.min(b, v))
export const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
export const plus = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k]
export const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
export const shade = (tint, k) => tint.map((v) => v * k)
const SIZES = { ...SCALE, Kiremit: 1 / 150, Asfalt: 1 / 260, Çakıl: 1 / 240, Taş: 0.004 }
// Soft stains on walls and roofs, from −1 to 1, the same for equal points.
export const stain = ([x, y, z]) =>
  0.5 * Math.sin(x / 83 + 1.7 * Math.sin(z / 61 + y / 140)) +
  0.3 * Math.sin(y / 71 + 2.1 * Math.sin(x / 97)) +
  0.2 * Math.sin((x + y + 2 * z) / 37)

export const GLASS = [paint(150, 172, 206), paint(58, 70, 88)],
  LIT = [paint(255, 226, 160), paint(255, 190, 104)],
  WHITE = paint(236, 232, 222),
  DARK = paint(52, 40, 32),
  IRON = paint(44, 46, 50)

export class Yapi {
  constructor(shape, { at, a = 0, z, seed = 1 }) {
    const q = (a * Math.PI) / 180
    Object.assign(this, { shape, at, z, cos: Math.cos(q), sin: Math.sin(q), rand: random(seed) })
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
  point(part, at, uv, tint) {
    part.p.push(...this.world(at))
    part.t.push(...uv)
    part.c.push(...tint.map((v) => clamp(Math.round(v), 0, 255)), 255)
    return part.p.length / 3 - 1
  }
  // A flat face. `out` hints where it looks, `grain` is the way of its picture. `dim` darkens it, a
  // number or a function of the point. What glows needs no daylight.
  face(material, points, tint, { out, grain, size, dim = 1, fade = 70, glow = false } = {}) {
    let n = [0, 0, 0]
    for (let k = 2; k < points.length; k++)
      n = plus(n, cross(sub(points[k - 1], points[0]), sub(points[k], points[0])))
    n = unit(n)
    if (out && dot(n, out) < 0) n = shade(n, -1)
    const long = grain ?? (Math.abs(n[2]) > 0.9 ? [1, 0, 0] : unit(cross([0, 0, 1], n))),
      u = unit(plus(long, n, -dot(long, n))),
      v = cross(n, u),
      s = size ?? SIZES[material] ?? 0.005,
      to = this.way(n),
      part = this.shape.part(material),
      ids = points.map((p) => {
        const k =
            (glow ? 1 : daylight(to, GROUND + p[2], fade)) * (typeof dim === 'function' ? dim(p) : dim),
          t = typeof tint === 'function' ? tint(p) : tint
        return this.point(part, p, [dot(p, u) * s, dot(p, v) * s], shade(t, k))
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
    { around = 12, axis = [0, 0, 1], oval = 1, fade, dim = 1, glow = false } = {},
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
            k2 = (glow ? 1 : daylight(this.way(normal), GROUND + p[2], fade)) * dim,
            t = typeof tint === 'function' ? tint(k, n % around) : tint
          return this.point(
            part,
            p,
            [(n / around) * 2 * Math.PI * Math.max(r, 8) * s, w * s],
            shade(t, k2),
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
        [a, b] = [cell[0] + 0.004, cell[1] + 0.004],
        ids = [
          [[u - c, v - s, w], [a, b + 0.492], 0.62],
          [[u + c, v + s, w], [a + 0.492, b + 0.492], 0.62],
          [[u + c, v + s, w + high], [a + 0.492, b], 1],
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
  // Its surface, cut out around the openings [s0, s1, w0, w1]. Boards are rows of their own.
  wall(material, side, [w0, w1], tint, { open = [], boards = 0, eave = 0, fade = 70, grain } = {}) {
    const steps = new Set([w0, w1])
    if (boards) for (let w = w0 + boards; w < w1 - 3; w += boards) steps.add(w)
    else {
      for (const w of [w0 + 30, w0 + 90]) if (w0 < 60 && w < w1) steps.add(w)
      if (eave) steps.add(w1 - eave)
      for (const o of open) {
        steps.add(o[2])
        steps.add(o[3])
      }
    }
    const rows = [...steps].filter((w) => w >= w0 && w <= w1).sort((a, b) => a - b)
    for (let r = 1; r < rows.length; r++) {
      const [a, b] = [rows[r - 1], rows[r]],
        tone = boards ? 0.86 + 0.24 * this.rand() : 1,
        // Rows of boards are cut again where an opening ends within them.
        parts = [
          a,
          ...open.flatMap((o) => [o[2], o[3]]).filter((w) => w > a + 0.01 && w < b - 0.01),
          b,
        ].sort((x, y) => x - y)
      for (let q = 1; q < parts.length; q++) {
        const [c, d] = [parts[q - 1], parts[q]],
          holes = open.filter((o) => o[2] < d - 0.01 && o[3] > c + 0.01).sort((x, y) => x[0] - y[0])
        let from = 0
        for (const [s0, s1] of [...holes, [side.long, side.long]]) {
          // Long pieces are split, so stains and shade have points to sit on.
          const n = Math.max(1, Math.round((s0 - from) / 260))
          for (let k = 0; k < n && s0 - from > 0.5; k++) {
            const [x, y] = [from + ((s0 - from) * k) / n, from + ((s0 - from) * (k + 1)) / n]
            this.face(material, [side.at(x, c), side.at(y, c), side.at(y, d), side.at(x, d)], tint, {
              out: side.n,
              grain: grain ?? side.way,
              fade,
              dim: (p) =>
                tone *
                (boards ? 0.8 + 0.24 * ((p[2] - a) / (b - a)) : 1 + 0.035 * stain(p)) *
                (eave && p[2] > w1 - 1 ? 0.62 : 1),
            })
          }
          from = Math.max(from, s1)
        }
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
  // A window in its opening: deep reveal, frame, bars, glass with a curtain on each side.
  window(
    side,
    [s0, s1, w0, w1],
    { frame = WHITE, lit = false, shutters, sill = true, bars = [1, 1], deep = 13, box } = {},
  ) {
    const p = (s, w, o) => side.at(s, w, o),
      rim = shade(WHITE, 0.62)
    for (const [points, out, k] of [
      [[p(s0, w0, 0), p(s0, w1, 0), p(s0, w1, -deep), p(s0, w0, -deep)], side.way, 0.8],
      [[p(s1, w0, 0), p(s1, w1, 0), p(s1, w1, -deep), p(s1, w0, -deep)], shade(side.way, -1), 0.8],
      [[p(s0, w1, 0), p(s1, w1, 0), p(s1, w1, -deep), p(s0, w1, -deep)], [0, 0, -1], 2.4],
      [[p(s0, w0, 0), p(s1, w0, 0), p(s1, w0, -deep), p(s0, w0, -deep)], [0, 0, 1], 0.85],
    ])
      this.face('Renk', points, rim, { out, dim: k })
    const [high, low] = lit ? LIT : GLASS,
      wide = (s1 - s0) * 0.2,
      cloth = lit ? paint(255, 214, 150) : paint(176, 172, 166)
    const pane = (a, b, top, bottom, k = 1) =>
      this.face(
        'Renk',
        [p(a, w0, -deep), p(b, w0, -deep), p(b, w1, -deep), p(a, w1, -deep)],
        (q) => (q[2] > (w0 + w1) / 2 ? top : bottom),
        {
          glow: true,
          dim: k,
        },
      )
    pane(s0 + wide, s1 - wide, high, low)
    pane(s0, s0 + wide, cloth, cloth, lit ? 0.94 : 0.5)
    pane(s1 - wide, s1, cloth, cloth, lit ? 0.9 : 0.46)
    const f = 6,
      o = [-deep + 0.6, -deep + 5]
    for (const s of [s0, s1 - f]) this.slat(side, [s, s + f], [w0, w1], o, frame, 'Renk')
    for (const w of [w0, w1 - f]) this.slat(side, [s0 + f, s1 - f], [w, w + f], o, frame, 'Renk')
    for (let k = 1; k <= bars[0]; k++) {
      const s = s0 + ((s1 - s0) * k) / (bars[0] + 1)
      this.slat(side, [s - 2, s + 2], [w0 + f, w1 - f], [o[0], o[1] - 1.5], frame, 'Renk')
    }
    for (let k = 1; k <= bars[1]; k++) {
      const w = w0 + (w1 - w0) * (bars[1] === 1 ? 0.66 : k / (bars[1] + 1))
      this.slat(side, [s0 + f, s1 - f], [w - 2, w + 2], [o[0], o[1] - 1.5], frame, 'Renk')
    }
    if (sill) this.slat(side, [s0 - 9, s1 + 9], [w0 - 7, w0], [0, 11], shade(WHITE, 0.8), 'Renk')
    if (shutters) {
      const long = (s1 - s0) * 0.5
      for (const [a, b] of [
        [s0 - long - 3, s0 - 3],
        [s1 + 3, s1 + long + 3],
      ]) {
        this.slat(side, [a, b], [w0 - 2, w1 + 2], [1, 6], shutters, 'Meşe')
        for (const w of [w0 + 14, w1 - 20])
          this.slat(side, [a + 4, b - 4], [w, w + 7], [6, 8], shade(shutters, 0.78), 'Meşe')
      }
    }
    if (box) {
      this.slat(side, [s0 - 4, s1 + 4], [w0 - 26, w0 - 8], [2, 22], shade(DARK, 1.6), 'Meşe')
      for (let s = s0 + 8; s < s1; s += 24) {
        const [u, v, w] = p(s, w0 - 12, 13)
        this.tuft([u, v, w], 34, 32, [0.5, 0.5], box, 2)
      }
    }
  }
  door(
    side,
    [s0, s1, w0, w1],
    tint,
    { deep = 14, frame = shade(tint, 0.7), glass = false, lit = false, leaves = 1 } = {},
  ) {
    const p = (s, w, o) => side.at(s, w, o)
    for (const [points, out] of [
      [[p(s0, w0, 0), p(s0, w1, 0), p(s0, w1, -deep), p(s0, w0, -deep)], side.way],
      [[p(s1, w0, 0), p(s1, w1, 0), p(s1, w1, -deep), p(s1, w0, -deep)], shade(side.way, -1)],
      [
        [p(s0, w1, 0), p(s1, w1, 0), p(s1, w1, -deep), p(s0, w1, -deep)],
        [0, 0, -1],
      ],
    ])
      this.face('Meşe', points, frame, { out, dim: 0.8 })
    this.slat(side, [s0 - 9, s0], [w0, w1 + 9], [0, 4], frame)
    this.slat(side, [s1, s1 + 9], [w0, w1 + 9], [0, 4], frame)
    this.slat(side, [s0, s1], [w1, w1 + 9], [0, 4], frame)
    const wide = (s1 - s0) / leaves
    for (let n = 0; n < leaves; n++) {
      const [a, b] = [s0 + n * wide, s0 + (n + 1) * wide],
        count = Math.max(3, Math.round(wide / 17))
      for (let k = 0; k < count; k++) {
        const [x, y] = [a + (wide * k) / count, a + (wide * (k + 1)) / count]
        this.face(
          'Meşe',
          [p(x + 0.6, w0, -deep), p(y - 0.6, w0, -deep), p(y - 0.6, w1, -deep), p(x + 0.6, w1, -deep)],
          tint,
          {
            out: side.n,
            grain: [0, 0, 1],
            dim: 0.84 + 0.2 * this.rand(),
          },
        )
      }
      this.face(
        'Renk',
        [p(a, w0, -deep - 1), p(b, w0, -deep - 1), p(b, w1, -deep - 1), p(a, w1, -deep - 1)],
        shade(tint, 0.25),
        { out: side.n },
      )
      if (glass) {
        const [c, d] = [a + wide * 0.2, b - wide * 0.2],
          [e, f] = [w0 + (w1 - w0) * 0.52, w1 - 16],
          [top, low] = lit ? LIT : GLASS
        this.face(
          'Renk',
          [p(c, e, -deep + 1.5), p(d, e, -deep + 1.5), p(d, f, -deep + 1.5), p(c, f, -deep + 1.5)],
          (q) => (q[2] > e + 1 ? top : low),
          { glow: true },
        )
        for (const s of [c - 4, d])
          this.slat(side, [s, s + 4], [e - 4, f + 4], [-deep, -deep + 3], frame)
        for (const w of [e - 4, f]) this.slat(side, [c, d], [w, w + 4], [-deep, -deep + 3], frame)
      }
      const hand = n % 2 ? a + 9 : b - 12
      this.slat(side, [hand, hand + 3], [w0 + 92, w0 + 112], [-deep + 1, -deep + 5], IRON, 'Renk')
    }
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
      tiles = 'Kiremit',
    },
  ) {
    // With `across` the ridge runs from front to back.
    const turn = (p) => (across ? [p[1], p[0], p[2]] : p),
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
      this.patches(tiles, points.map(turn), colour, { out: turn(out), grain: turn(along) })
    slope([low[0], low[1], ridge[1], ridge[0]], [0, -1, 1], [1, 0, 0])
    slope([low[2], low[3], ridge[0], ridge[1]], [0, 1, 1], [1, 0, 0])
    if (hip) {
      slope([low[1], low[2], ridge[1]], [1, 0, 1], [0, 1, 0])
      slope([low[3], low[0], ridge[0]], [-1, 0, 1], [0, 1, 0])
    }
    // The edge boards, a gutter shade below the tiles and the boards under the eaves.
    const edge = (p, q, out) =>
      this.face(
        'Meşe',
        [p, q, plus(q, [0, 0, -1], thick), plus(p, [0, 0, -1], thick)].map(turn),
        wood,
        { out: turn(out) },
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
    if (soffit)
      if (hip)
        this.face(
          'Meşe',
          low.map((p) => turn(plus(p, [0, 0, -1], thick))),
          wood,
          { out: [0, 0, -1], dim: 3 },
        )
      else
        for (const [p, q] of [
          [low[0], low[1]],
          [low[3], low[2]],
        ])
          this.face(
            'Meşe',
            [p, q, ridge[1], ridge[0]].map((v) => turn(plus(v, [0, 0, -1], thick))),
            wood,
            { out: [0, 0, -1], dim: 3 },
          )
    // Round tiles along the ridge and the corners.
    const cap = (p, q) =>
      this.bar(
        turn(plus(p, [0, 0, 1], 1)),
        turn(plus(q, [0, 0, 1], 1)),
        [9, 6],
        shade(tint, 0.86),
        'Renk',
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
  chimney([u, v], [w0, w1], half, material = 'Kaba taş', tint = [150, 138, 128]) {
    this.box(material, [u - half, u + half], [v - half, v + half], [w0, w1], tint, { skip: 'e' })
    this.box(
      'Sıva',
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
      'Sıva',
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
