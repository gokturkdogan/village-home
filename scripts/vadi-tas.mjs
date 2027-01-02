// Stones from the river for the terrace on the way around the valley: the walls they were laid to,
// each stone cut to its neighbours with a joint of pale mortar between them, and the two tracks of
// setts on the drive. Used by scripts/vadi-teras.mjs and scripts/vadi-teras-avlu.mjs.
import { mix, paint } from './avlu-sekil.mjs'
import { dye, shade } from './koy-sekil.mjs'

// Basalt, dark and bluish, some stones brown.
export const BASALT = [
    [82, 88, 96],
    [98, 102, 106],
    [70, 76, 86],
    [108, 102, 96],
    [90, 96, 94],
    [120, 114, 104],
  ].map((c) => paint(...c)),
  MORTAR = paint(156, 152, 142)

// What is left of a polygon on the near side of the line halfway to its neighbour, less the joint.
const cut = (poly, [x, y], [p, q], joint) => {
  const d = Math.hypot(p - x, q - y),
    [nx, ny] = [(p - x) / d, (q - y) / d],
    far = ([a, b]) => (a - x) * nx + (b - y) * ny - d / 2 + joint,
    out = []
  poly.forEach((a, n) => {
    const b = poly[(n + 1) % poly.length],
      [s, t] = [far(a), far(b)]
    if (s <= 0) out.push(a)
    if (s * t < 0)
      out.push([a[0] + ((b[0] - a[0]) * s) / (s - t), a[1] + ((b[1] - a[1]) * s) / (s - t)])
  })
  return out
}
// Its corners taken off twice, so a stone looks as the water left it.
const worn = (poly, times = 2) =>
  times
    ? worn(
        poly.flatMap((a, n) => {
          const b = poly[(n + 1) % poly.length],
            at = (t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]
          return [at(0.24), at(0.76)]
        }),
        times - 1,
      )
    : poly

// The face of a wall from s0 to s1 along `side`, between the heights `foot(s)` and `top(s)`.
// `size` is how far apart the stones lie, `tall` makes them stand upright.
export function river(
  k,
  far,
  side,
  [s0, s1],
  foot,
  top,
  { o = 0, size = 33, tall = 1, joint = 2.2, mortar = MORTAR, moss = 0.3 } = {},
) {
  const n = Math.max(1, Math.round((s1 - s0) / (far ? 400 : 100))),
    at = (j) => s0 + ((s1 - s0) * j) / n,
    dark = far ? mix(mortar, BASALT[0], 0.6) : mortar,
    green = paint(98, 112, 58)
  for (let j = 0; j < n; j++) {
    const [a, b] = [at(j), at(j + 1)]
    k.face(
      'Köy sıvası',
      [side.at(a, foot(a), o), side.at(b, foot(b), o), side.at(b, top(b), o), side.at(a, top(a), o)],
      dye('Köy sıvası', dark),
      { out: side.n, grain: side.way, fade: 1, dirt: 0.45 },
    )
  }
  if (far) return
  const [wide, high] = [size, size * tall],
    low = Math.min(foot(s0), foot(s1), foot((s0 + s1) / 2)),
    most = Math.max(top(s0), top(s1)),
    rows = Math.ceil((most - low) / (high * 0.86)) + 1,
    spots = []
  for (let r = 0; r < rows; r++)
    for (let s = s0 - wide; s < s1 + wide; s += wide)
      spots.push([
        s + (r % 2 ? wide / 2 : 0) + wide * 0.56 * (k.rand() - 0.5),
        low + r * high * 0.86 + high * 0.5 * (k.rand() - 0.5),
      ])
  for (const p of spots) {
    const [s, w] = p
    if (s < s0 - 4 || s > s1 + 4 || w > top(s) - 5 || w < foot(s) - 6) continue
    let poly = [
      [Math.max(s0, s - wide), w - high],
      [Math.min(s1, s + wide), w - high],
      [Math.min(s1, s + wide), Math.min(w + high, top(Math.min(s1, s + wide)) - 2)],
      [Math.max(s0, s - wide), Math.min(w + high, top(Math.max(s0, s - wide)) - 2)],
    ]
    for (const q of spots)
      if (q !== p && Math.abs(q[0] - s) < 2 * wide && Math.abs(q[1] - w) < 2 * high && poly.length > 2)
        poly = cut(poly, p, q, joint * (0.7 + 0.9 * k.rand()))
    if (poly.length < 3) continue
    const colour = mix(
        BASALT[Math.floor(k.rand() * BASALT.length)],
        green,
        k.rand() < moss ? 0.25 + 0.35 * k.rand() : 0,
      ),
      own = 0.74 + 0.44 * k.rand()
    k.face(
      'Renk',
      worn(poly).map(([x, y]) => side.at(x, y, o + 1.6)),
      colour,
      { out: side.n, fade: 1, dim: (v) => own * (0.92 + (0.2 * (v[2] - w)) / high) },
    )
  }
}

// Two tracks of setts along a line of [u, v]: `half` from its middle to the middle of each track,
// `wide` is how broad one is. `ground` tells the height of the land.
export function setts(k, far, line, ground, { half = 74, wide = 74 } = {}) {
  const run = [0]
  for (let n = 1; n < line.length; n++)
    run.push(run[n - 1] + Math.hypot(line[n][0] - line[n - 1][0], line[n][1] - line[n - 1][1]))
  const place = (at, off) => {
      const n = Math.max(
          1,
          run.findIndex((v) => v >= at),
        ),
        [a, b] = [line[n - 1], line[n]],
        t = (at - run[n - 1]) / (run[n] - run[n - 1]),
        [x, y] = [(b[0] - a[0]) / (run[n] - run[n - 1]), (b[1] - a[1]) / (run[n] - run[n - 1])]
      return [a[0] + (b[0] - a[0]) * t + y * off, a[1] + (b[1] - a[1]) * t - x * off]
    },
    put = (corners, lift, tint, dim) =>
      k.face(
        'Renk',
        corners.map(([at, off]) => {
          const [u, v] = place(at, off)
          return [u, v, ground(u, v) + lift]
        }),
        tint,
        { out: [0, 0, 1], fade: 1, dim },
      ),
    EARTH = paint(74, 72, 58),
    STONE = [paint(112, 108, 112), paint(98, 94, 98), paint(126, 120, 118), paint(88, 88, 92)],
    long = run.at(-1)
  for (const s of [-1, 1]) {
    const [a, b] = [s * half - wide / 2, s * half + wide / 2],
      step = far ? 300 : 60
    for (let at = 0; at < long - 1; at += step) {
      const to = Math.min(long, at + step)
      put(
        [
          [at, a],
          [to, a],
          [to, b],
          [at, b],
        ],
        1.6,
        far ? shade(STONE[1], 0.9) : EARTH,
        0.86 + 0.24 * k.rand(),
      )
    }
    if (far) continue
    // Courses across the track, no two stones alike, some of them lost below moss.
    for (let at = 4, row = 0; at < long - 15; row++) {
      const deep = 12 + 4 * k.rand()
      for (let off = a - 6 * k.rand(); off < b - 5; ) {
        const own = 17 + 11 * k.rand(),
          end = Math.min(b + 5 * k.rand(), off + own)
        if (k.rand() > 0.13 && end - off > 7)
          put(
            [
              [at + 1.4 * k.rand(), off + 1],
              [at + deep - 1.6, off + 1 + 1.5 * k.rand()],
              [at + deep - 1.6 + 1.4 * k.rand(), end - 1],
              [at + 1.2, end - 1 - 1.5 * k.rand()],
            ],
            3.2 + 1.6 * k.rand(),
            mix(
              STONE[Math.floor(k.rand() * 4)],
              paint(98, 108, 60),
              k.rand() < 0.3 ? 0.4 * k.rand() : 0,
            ),
            0.78 + 0.42 * k.rand(),
          )
        off = end
      }
      at += deep
    }
  }
}
