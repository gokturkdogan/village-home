// What the houses on the way down from the fork share: slopes of green sheet metal over boards, the
// scalloped trim below their eaves, windows with a broad white surround, glazed doors, rails of flat
// iron. Frames and sizes as in scripts/koy-ev.mjs. What stands where is written in src/inis.ts.
import { paint, unit } from './avlu-sekil.mjs'
import { pane } from './ince-ortak.mjs'
import { dye, shade } from './koy-sekil.mjs'

export const GREEN = paint(76, 102, 90),
  PINE = paint(178, 122, 78),
  NIGHT = paint(44, 42, 44),
  PALE = paint(238, 240, 244)
// The lower edge of an opening without a stone in it.
const ledge = (k, side, [s0, s1, w0]) =>
  k.face('Renk', [side.at(s0, w0), side.at(s1, w0), side.at(s1, w0, -15), side.at(s0, w0, -15)], PALE, {
    out: [0, 0, 1],
    fade: 1,
  })

// A piece of roof between four points: its eave from a to b, its upper edge from c (above b) to d.
export function pitch(k, far, [a, b, c, d], options = {}) {
  const {
      tint = GREEN,
      wood = PINE,
      thick = 9,
      trim = shade(tint, 0.62),
      dirt = 0.1,
      edges = 'abc',
    } = options,
    along = unit([b[0] - a[0], b[1] - a[1], b[2] - a[2]]),
    down = ([u, v, w]) => [u, v, w - thick],
    mid = (p, q) => [0, 1, 2].map((i) => (p[i] + q[i]) / 2),
    heart = mid(mid(a, b), mid(c, d)),
    edge = (p, q) => {
      const m = mid(p, q)
      k.face('Renk', [p, q, down(q), down(p)], trim, {
        out: [m[0] - heart[0], m[1] - heart[1], 0],
        fade: 1,
      })
    },
    put = far ? k.face.bind(k) : k.patches.bind(k)
  put(
    'Köy sacı',
    [a, b, c, d],
    dye('Köy sacı', tint),
    { out: [0, 0, 1], grain: along, fade: 1, dirt },
    460,
  )
  k.face('Köy tahtası', [a, b, c, d].map(down), dye('Köy tahtası', wood), {
    out: [0, 0, -1],
    grain: along,
    dim: 1.8,
    fade: 1,
  })
  if (edges.includes('a')) edge(a, b)
  if (edges.includes('b')) edge(b, c)
  if (edges.includes('c')) edge(d, a)
}
// Small pointed tongues of sheet metal that hang below the edge from p to q.
export function lace(k, far, p, q, tint, { every = 13, drop = 13 } = {}) {
  const long = Math.hypot(...p.map((v, i) => q[i] - v)),
    n = far ? 0 : Math.round(long / every),
    at = (t, h) => p.map((v, i) => v + (q[i] - v) * t - (i === 2 ? h : 0)),
    out = [q[1] - p[1], p[0] - q[0], 0]
  k.face('Renk', [at(0, 0), at(1, 0), at(1, 5), at(0, 5)], tint, { out, fade: 1 })
  for (let j = 0; j < n; j++)
    k.face('Renk', [at(j / n, 5), at((j + 1) / n, 5), at((j + 0.5) / n, drop + 5)], tint, {
      out,
      fade: 1,
    })
}
// A flat surround on the wall, `wide` all around the opening.
export function surround(k, side, [s0, s1, w0, w1], wide = 17, tint = PALE, o = 2.5) {
  const put = (a, b, c, d) =>
    k.face('Renk', [side.at(a, c, o), side.at(b, c, o), side.at(b, d, o), side.at(a, d, o)], tint, {
      out: side.n,
      fade: 1,
    })
  put(s0 - wide, s0, w0 - wide, w1 + wide)
  put(s1, s1 + wide, w0 - wide, w1 + wide)
  put(s0, s1, w1, w1 + wide)
  put(s0, s1, w0 - wide, w0)
}
export function framed(k, far, side, o, { wide = 17, ...options } = {}) {
  pane(k, far, side, o, { frame: PALE, wall: PALE, sill: false, ...options })
  if (!far) ledge(k, side, o)
  if (!far && wide) surround(k, side, o, wide)
}
// A door of white plastic in its opening: glass above, a panel below.
export function glazed(k, far, side, [s0, s1, w0, w1], { tint = PALE, sill = 92, ...options } = {}) {
  if (far) return pane(k, far, side, [s0, s1, w0 + sill, w1], { frame: tint })
  k.window(side, [s0, s1, w0 + sill, w1], {
    frame: tint,
    wall: tint,
    halves: 1,
    sill: false,
    ...options,
  })
  ledge(k, side, [s0, s1, w0])
  for (const s of [s0, s1])
    k.face(
      'Renk',
      [side.at(s, w0), side.at(s, w0 + sill), side.at(s, w0 + sill, -15), side.at(s, w0, -15)],
      shade(tint, 0.8),
      {
        out: shade(side.way, s === s0 ? 1 : -1),
        fade: 1,
      },
    )
  k.slat(side, [s0, s1], [w0, w0 + sill], [-15, -12], tint, 'Renk', { fade: 1 })
  k.slat(side, [s0 + 14, s1 - 14], [w0 + 12, w0 + sill - 10], [-12, -11], shade(tint, 0.86), 'Renk', {
    fade: 1,
  })
  k.slat(side, [s1 - 14, s1 - 6], [w0 + 96, w0 + 99], [-12, -6], paint(170, 172, 176), 'Renk', {
    fade: 1,
  })
}
// A rail of flat iron with level bars between its posts.
export function bars(k, far, p, q, [w0, w1], tint, { levels = 4, every = 150 } = {}) {
  const long = Math.hypot(q[0] - p[0], q[1] - p[1]),
    at = (t, w) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, w],
    n = Math.max(1, Math.round(long / every))
  for (let j = 0; j <= (far ? 0 : levels); j++)
    k.bar(
      at(0, w1 - ((w1 - w0 - 12) * j) / levels),
      at(1, w1 - ((w1 - w0 - 12) * j) / levels),
      j ? 1.2 : 2.4,
      tint,
      'Renk',
      { fade: 1 },
    )
  if (!far)
    for (let j = 0; j <= n; j++) k.bar(at(j / n, w0), at(j / n, w1), 2.2, tint, 'Renk', { fade: 1 })
}
// A chimney of plastered blocks with a hat of brick.
export function hooded(k, far, [u, v], [w0, w1], half, tint, hat = paint(132, 76, 58)) {
  const put = (r, a, b, colour, skip = 'e') =>
    k.box('Köy sıvası', [u - r, u + r], [v - r, v + r], [a, b], dye('Köy sıvası', colour), {
      skip,
      fade: 1,
      dirt: 0.5,
    })
  put(half, w0, w1, tint)
  if (far) return
  put(half * 0.94, w1, w1 + 9, hat)
  for (const [a, b] of [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ])
    k.box(
      'Renk',
      [u + a * half * 0.7 - 4, u + a * half * 0.7 + 4],
      [v + b * half * 0.7 - 4, v + b * half * 0.7 + 4],
      [w1 + 9, w1 + 24],
      hat,
      { skip: 'ef', fade: 1 },
    )
  put(half * 1.25, w1 + 24, w1 + 30, hat, '')
}
