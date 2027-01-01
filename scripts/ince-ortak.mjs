// What the houses on the road through İnce share: sheet metal roofs, walls with their openings, iron
// rails, and the plain bodies one sees from afar. Frames and sizes as in scripts/koy-ev.mjs. What
// stands where is written in src/ince.ts.
import { mix, paint } from './avlu-sekil.mjs'
import { four } from './koy-ev.mjs'
import { GLASS, LIT, WHITE, clamp, dye, shade } from './koy-sekil.mjs'

const SHEET = paint(150, 34, 46)
// Sheets nailed over an opening, duller than the roofs.
export const RUST = paint(108, 34, 44),
  SLATE = paint(74, 78, 82),
  BROWN = paint(122, 66, 40),
  GREY = paint(172, 168, 160),
  RAW = paint(184, 104, 72),
  GUTTER = paint(214, 212, 206),
  BOARD = paint(150, 104, 66),
  PALE = paint(238, 238, 236)

const ease = (t) => {
  const v = clamp(t, 0, 1)
  return v * v * (3 - 2 * v)
}
// An opening around `mid`, `low` above the floor.
export const gap = (mid, low, wide, high) => [mid - wide / 2, mid + wide / 2, low, low + high]
// The lowest and the highest land along a wall.
export const foot = (side, ground, off = 30) => {
  const all = [0, 0.25, 0.5, 0.75, 1].map((t) => ground(...side.at(side.long * t, 0, off).slice(0, 2)))
  return [Math.min(...all), Math.max(...all)]
}
// A wall with its openings. Rain splashes the foot of it, dirt runs down from the roof.
export function skin(
  k,
  far,
  side,
  [w0, w1],
  material,
  tint,
  { open = [], ground, wear = 0.15, splash = 0.55 } = {},
) {
  if (w1 - w0 < 3) return
  const colour = dye(material, tint)
  if (far) return k.wall(material, side, [w0, w1], colour, { fade: 1, dirt: wear, long: 1e5 })
  const close = ground ? (p) => p[2] - ground(p[0], p[1]) : () => 400,
    low = ground ? foot(side, ground)[0] : w0
  k.wall(material, side, [w0, w1], colour, {
    open,
    steps: [40, 110, 200].map((h) => low + h).concat(w1 - 60),
    fade: 1,
    dim: (p) => 0.66 + 0.34 * ease(close(p) / 90),
    dirt: (p) => clamp(wear + splash * (1 - ease(close(p) / 170)) + (p[2] > w1 - 62 ? 0.1 : 0), 0, 1),
  })
}
// A window, or the dark spot it is from afar.
export function pane(k, far, side, o, options) {
  if (!far) return k.window(side, o, options)
  const [s0, s1, w0, w1] = o
  k.face(
    'Renk',
    [
      [s0 - 4, w0 - 4],
      [s1 + 4, w0 - 4],
      [s1 + 4, w1 + 4],
      [s0 - 4, w1 + 4],
    ].map(([s, w]) => side.at(s, w, 5)),
    options.lit ? LIT[1] : mix(...GLASS, 0.62),
    { out: side.n, glow: true },
  )
}
// A hole without a window: one looks into an unfinished room.
export function hollow(k, far, side, [s0, s1, w0, w1], wall = GREY) {
  const dark = paint(34, 32, 32),
    quad = (pts, out, tint) => k.face('Renk', pts, tint, { out, fade: 1 }),
    p = (s, w, o) => side.at(s, w, o)
  if (far) return quad([p(s0, w0, 4), p(s1, w0, 4), p(s1, w1, 4), p(s0, w1, 4)], side.n, dark)
  quad([p(s0, w0, -24), p(s1, w0, -24), p(s1, w1, -24), p(s0, w1, -24)], side.n, dark)
  quad([p(s0, w0, 0), p(s0, w1, 0), p(s0, w1, -24), p(s0, w0, -24)], side.way, shade(wall, 0.6))
  quad(
    [p(s1, w0, 0), p(s1, w1, 0), p(s1, w1, -24), p(s1, w0, -24)],
    shade(side.way, -1),
    shade(wall, 0.6),
  )
  quad([p(s0, w1, 0), p(s1, w1, 0), p(s1, w1, -24), p(s0, w1, -24)], [0, 0, -1], shade(wall, 0.5))
  quad([p(s0, w0, 0), p(s1, w0, 0), p(s1, w0, -24), p(s0, w0, -24)], [0, 0, 1], shade(wall, 0.9))
}
// A plain door leaf with a frame.
export function leaf(k, far, side, [s0, s1, w0, w1], tint, frame = shade(tint, 0.6)) {
  k.slat(side, [s0, s1], [w0, w1], [0, 3], frame, 'Renk', { fade: 1 })
  if (far) return
  k.slat(side, [s0 + 7, s1 - 7], [w0, w1 - 7], [3, 5], tint, 'Renk', { fade: 1 })
  k.slat(side, [s1 - 20, s1 - 11], [w0 + 96, w0 + 99], [5, 10], paint(190, 190, 186), 'Renk', {
    fade: 1,
  })
}
// Sheet metal or tiles over [u0, u1] × [v0, v1].
export function cover(k, far, [u0, u1], [v0, v1], w, pitch, options = {}) {
  const { tint = SHEET, hip = true, across = v1 - v0 > u1 - u0, tiles = 'Köy sacı', ...rest } = options,
    colour = dye(tiles, tint)
  if (!far)
    return k.roof([u0, u1], [v0, v1], w, pitch, {
      tint: colour,
      hip,
      across,
      tiles,
      wood: shade(WHITE, 0.72),
      moss: 0.12,
      gutter: GUTTER,
      most: 420,
      thick: 14,
      ...rest,
    })
  const turn = (p) => (across ? [p[1], p[0], p[2]] : p),
    [a0, a1, b0, b1] = across ? [v0, v1, u0, u1] : [u0, u1, v0, v1],
    half = (b1 - b0) / 2,
    mid = (b0 + b1) / 2,
    top = w + half * pitch,
    inset = hip ? Math.min(half, (a1 - a0) / 2) : 0,
    low = [
      [a0, b0, w],
      [a1, b0, w],
      [a1, b1, w],
      [a0, b1, w],
    ],
    ridge = [
      [a0 + inset, mid, top],
      [a1 - inset, mid, top],
    ],
    put = (points, out, along) =>
      k.face(tiles, points.map(turn), colour, { out: turn(out), grain: turn(along), fade: 1 })
  put([low[0], low[1], ridge[1], ridge[0]], [0, -1, 1], [1, 0, 0])
  put([low[2], low[3], ridge[0], ridge[1]], [0, 1, 1], [1, 0, 0])
  if (hip) {
    put([low[1], low[2], ridge[1]], [1, 0, 1], [0, 1, 0])
    put([low[3], low[0], ridge[0]], [-1, 0, 1], [0, 1, 0])
  }
  k.face('Renk', low.map(turn), shade(WHITE, 0.5), { out: [0, 0, -1], fade: 1 })
  return top
}
// The walls below a gable roof of `cover`, at both of its ends.
export function gables(k, far, [u0, u1], [v0, v1], w, pitch, material, tint, { across = false } = {}) {
  const colour = dye(material, tint)
  for (const end of [0, 1]) {
    const pts = across
      ? [
          [u0, end ? v1 : v0, w],
          [u1, end ? v1 : v0, w],
          [(u0 + u1) / 2, end ? v1 : v0, w + ((u1 - u0) / 2) * pitch],
        ]
      : [
          [end ? u1 : u0, v0, w],
          [end ? u1 : u0, v1, w],
          [end ? u1 : u0, (v0 + v1) / 2, w + ((v1 - v0) / 2) * pitch],
        ]
    k.face(material, pts, colour, {
      out: across ? [0, end ? 1 : -1, 0] : [end ? 1 : -1, 0, 0],
      fade: 1,
      dirt: 0.2,
    })
  }
}
// A roof that leans on a wall: from height w0 at the wall to w1 far out.
export function lean(k, far, side, [s0, s1], [o0, o1], [w0, w1], options = {}) {
  const { tint = SHEET, tiles = 'Köy sacı', wood = BOARD, thick = 9, trim } = options,
    p = (s, o, h = 0) => side.at(s, w0 + ((w1 - w0) * (o - o0)) / (o1 - o0) + h, o),
    top = [p(s0, o0), p(s1, o0), p(s1, o1), p(s0, o1)],
    up = [side.n[0] * 0.1, side.n[1] * 0.1, 1]
  const put = far ? k.face.bind(k) : k.patches.bind(k)
  put(tiles, top, dye(tiles, tint), { out: up, grain: side.way, fade: 1, dirt: 0.12 })
  const low = [p(s0, o0, -thick), p(s1, o0, -thick), p(s1, o1, -thick), p(s0, o1, -thick)]
  if (far) return k.face('Renk', low, shade(wood, 0.5), { out: [0, 0, -1], fade: 1 })
  k.face('Köy tahtası', low, dye('Köy tahtası', wood), { out: [0, 0, -1], dim: 1.9, fade: 1 })
  const edge = (a, b, out, tint2 = trim ?? shade(tint, 0.7)) =>
    k.face('Renk', [top[a], top[b], low[b], low[a]], tint2, { out, fade: 1 })
  edge(3, 2, side.n)
  edge(0, 3, shade(side.way, -1))
  edge(1, 2, side.way)
  // Rafters below it.
  const n = Math.max(2, Math.round((s1 - s0) / 75))
  for (let k2 = 0; k2 <= n; k2++) {
    const s = s0 + 6 + ((s1 - s0 - 12) * k2) / n
    k.bar(p(s, o0 + 1, -thick - 5), p(s, o1 - 3, -thick - 5), [3, 5], shade(wood, 0.8), 'Renk', {
      fade: 1,
    })
  }
}
// An iron rail with upright bars, each a thin strip that stands askew.
export function rail(k, far, p, q, [w0, w1], tint, every = 13) {
  const long = Math.hypot(q[0] - p[0], q[1] - p[1]),
    at = (t, w) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, w],
    [x, y] = [(q[0] - p[0]) / long, (q[1] - p[1]) / long]
  k.bar(at(0, w1), at(1, w1), [2.4, 2], tint, 'Renk', { fade: 1 })
  if (far) return
  k.bar(at(0, w0 + 9), at(1, w0 + 9), 1.5, tint, 'Renk', { fade: 1 })
  const n = Math.max(2, Math.round(long / every))
  for (let j = 0; j <= n; j++) {
    const post = j % 9 === 0 || j === n,
      [a, b] = [(x + y) * (post ? 2.4 : 0.9), (y - x) * (post ? 2.4 : 0.9)],
      [u, v] = at(j / n, 0),
      foot2 = post ? w0 : w0 + 9
    k.face(
      'Renk',
      [
        [u - a, v - b, foot2],
        [u + a, v + b, foot2],
        [u + a, v + b, w1],
        [u - a, v - b, w1],
      ],
      tint,
      { out: [b, -a, 0], fade: 1 },
    )
  }
}
export const post = (k, [u, v], [w0, w1], half, tint, material = 'Renk') =>
  k.box(material, [u - half, u + half], [v - half, v + half], [w0, w1], tint, { skip: 'e', fade: 1 })
// The walls of one storey of a house: what each side shows is a list of openings.
export function storey(k, far, box, [w0, w1], material, tint, sides = {}, more = {}) {
  const all = four(k, box)
  for (const [name, side] of Object.entries(all)) {
    const { skip, windows = [], holes = [], doors = [] } = sides[name] ?? {}
    if (skip) continue
    const open = [...windows.map(([o]) => o), ...holes]
    skin(k, far, side, [w0, w1], material, tint, { open: far ? [] : open, ...more })
    for (const [o, options] of windows)
      pane(k, far, side, o, { frame: PALE, wall: tint, lit: k.rand() < 0.14, ...options })
    for (const o of holes) hollow(k, far, side, o, tint)
    for (const [o, colour] of doors) leaf(k, far, side, o, colour)
  }
  return all
}
// Rows of equal openings along a wall.
export const row = (long, n, low, wide, high, [from, to] = [0, 1]) =>
  Array.from({ length: n }, (_, k) =>
    gap(long * (from + ((to - from) * (k + 0.5)) / n), low, wide, high),
  )

// Masonry of grey concrete blocks, laid in courses of 20 cm with the joints left open. `top` may
// change along the wall: a number or a function of the way along it.
export function blocks(k, far, side, [s0, s1], [w0, top], tint = GREY, { o = 0, dirt = 0.4 } = {}) {
  const high = typeof top === 'function' ? top : () => top,
    colour = dye('Köy sıvası', tint),
    n = far ? 1 : Math.max(1, Math.round((s1 - s0) / 120)),
    at = (j) => s0 + ((s1 - s0) * j) / n
  for (let j = 0; j < n; j++) {
    const [a, b] = [at(j), at(j + 1)]
    k.face(
      'Köy sıvası',
      [side.at(a, w0, o), side.at(b, w0, o), side.at(b, high(b), o), side.at(a, high(a), o)],
      colour,
      { out: side.n, grain: side.way, fade: 1, dirt, dim: 0.86 + 0.2 * k.rand() },
    )
  }
  if (far) return
  const joint = shade(tint, 0.62),
    line = (a, b, c, d) =>
      k.face(
        'Renk',
        [
          side.at(a, c, o + 0.5),
          side.at(b, c, o + 0.5),
          side.at(b, d, o + 0.5),
          side.at(a, d, o + 0.5),
        ],
        joint,
        { out: side.n, fade: 1 },
      ),
    most = Math.max(...Array.from({ length: n + 1 }, (_, j) => high(at(j))))
  for (let w = w0, row = 0; w < most; w += 20, row++) {
    // Each course ends where the wall gets lower than it.
    const fits = (s) => high(s) >= w + 6
    let from = null
    for (let s = s0; s <= s1 + 0.1; s += Math.min(20, Math.max(2, s1 - s))) {
      if (fits(s) && from === null) from = s
      if ((!fits(s) || s >= s1 - 0.1) && from !== null) {
        if (row && s - from > 3) line(from, s, w - 0.8, w + 0.8)
        for (let x = s0 + (row % 2 ? 20 : 40); x < s - 4; x += 40)
          if (x > from + 4) line(x - 0.8, x + 0.8, w, Math.min(w + 20, high(x)))
        from = null
      }
      if (s >= s1) break
    }
  }
}
// Panels that heat water, turned to the south, with their tanks above them. `tubes` are rows of
// glass pipes instead of flat panels.
export function solar(k, far, [u, v, w], { tanks = 1, tubes = false, wide = 190, lift = 1 } = {}) {
  const turn = ([x, y]) => [x * k.cos + y * k.sin, -x * k.sin + y * k.cos],
    // South on the plan.
    [su, sv] = turn([0.985, -0.174]),
    p = (a, b, h) => [u - sv * a + su * b, v + su * a + sv * b, w + h],
    out = [su, sv, 1],
    at = (a, t) => p(a, 85 - 150 * t, 8 + 110 * t * lift),
    half = wide / 2,
    dark = paint(38, 42, 54),
    steel = paint(200, 204, 208)
  k.face('Renk', [at(-half, 0), at(half, 0), at(half, 1), at(-half, 1)], tubes ? steel : dark, {
    out,
    fade: 1,
  })
  const axis = [-sv, su, 0]
  for (let n = 0; n < tanks; n++)
    k.turn(
      'Renk',
      p(-half - 6, -74 - n * 46, 118 * lift + n * 34),
      [
        [0, 0],
        [20, 0],
        [24, 5],
        [24, wide + 7],
        [20, wide + 12],
        [0, wide + 12],
      ],
      paint(206, 208, 210),
      { axis, around: far ? 6 : 12 },
    )
  if (far) return
  if (tubes)
    for (let a = -half + 5; a < half; a += 9)
      k.bar(
        at(a, 0.02).map((q, i) => q + out[i] * 3),
        at(a, 0.98).map((q, i) => q + out[i] * 3),
        2.6,
        dark,
        'Renk',
        {
          fade: 1,
        },
      )
  else for (const a of [-half, 0, half]) k.bar(at(a, 0), at(a, 1), 2.2, steel, 'Renk', { fade: 1 })
  for (const a of [-half + 6, half - 6]) {
    k.bar(p(a, -62, -20), p(a, -62, 108 * lift), 2, steel, 'Renk')
    k.bar(p(a, 84, -20), p(a, 84, 10), 2, steel, 'Renk')
  }
}
// A brick chimney with a small hat.
export function stack(k, far, [u, v], [w0, w1], half, tint = RAW, material = 'Köy tuğlası') {
  k.box(material, [u - half, u + half], [v - half, v + half], [w0, w1], dye(material, tint), {
    skip: 'e',
    fade: 1,
    dirt: 0.3,
  })
  if (far) return
  k.box(
    'Renk',
    [u - half + 5, u + half - 5],
    [v - half + 5, v + half - 5],
    [w1, w1 + 14],
    paint(40, 36, 34),
    {
      skip: 'e',
    },
  )
  k.box(
    'Köy sıvası',
    [u - half - 5, u + half + 5],
    [v - half - 5, v + half + 5],
    [w1 + 14, w1 + 21],
    dye('Köy sıvası', GREY),
    {
      fade: 1,
    },
  )
}

// A flat piece laid on a wall: a board, a sheet, a pipe.
export const strip = (k, side, s, w, o, tint, material = 'Renk', rest = {}) =>
  k.slat(side, s, w, [0, o], material === 'Renk' ? tint : dye(material, tint), material, {
    fade: 1,
    ...rest,
  })

// Thin dark lines between boards or stones, each course `every` cm high. They stop `edge` before an
// opening. With `wide` upright joints part each course into stones.
export function joints(k, side, [w0, w1], open, tint, { every = 26, edge = 16, wide } = {}) {
  const line = (a, b, c, d) =>
    k.face(
      'Renk',
      [
        [a, c],
        [b, c],
        [b, d],
        [a, d],
      ].map(([s, w]) => side.at(s, w, 0.5)),
      tint,
      { out: side.n, fade: 1 },
    )
  for (let w = w0; w < w1 - 4; w += every) {
    const top = Math.min(w + every, w1)
    let from = 0
    for (const [a, b] of [
      ...open.filter((o) => o[2] - edge < top && o[3] + edge > w).sort((x, y) => x[0] - y[0]),
      [side.long + edge, 0],
    ]) {
      const end = a - edge
      if (end - from > 8) {
        line(from, end, w - 0.8, w + 0.8)
        if (wide)
          for (
            let s = from + wide * (0.3 + 0.6 * k.rand());
            s < end - 12;
            s += wide * (0.7 + 0.7 * k.rand())
          )
            line(s - 0.8, s + 0.8, w, top)
      }
      from = b + edge
    }
  }
}
