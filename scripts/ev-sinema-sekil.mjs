// Shapes the things of the cinema share: bodies given by a distance field, such as bean bags and
// controllers, boxes with round edges, cones of speakers, popcorn. Sizes are centimetres.
import { SCALE, add, cross, random, unit } from './avlu-sekil.mjs'
import { circle, clamp, dot, sub } from './avlu-kati.mjs'
import { plateOf } from './ev-ebeveyn-ortak.mjs'

// Distance fields, negative inside. `join` melts two together over `k`, `carve` takes one out.
export const join = (a, b, k) => {
  const h = clamp(0.5 + (0.5 * (b - a)) / k, 0, 1)
  return b + (a - b) * h - k * h * (1 - h)
}
export const carve = (a, b, k) => -join(-a, b, k)
export const egg = (p, at, half) => {
  const q = sub(p, at),
    a = Math.hypot(...q.map((v, k) => v / half[k])),
    b = Math.hypot(...q.map((v, k) => v / half[k] ** 2))
  return b < 1e-6 ? -Math.min(...half) : (a * (a - 1)) / b
}
export const brick = (p, at, half, r) => {
  const q = p.map((v, k) => Math.abs(v - at[k]) - half[k] + r)
  return Math.hypot(...q.map((v) => Math.max(v, 0))) + Math.min(Math.max(...q), 0) - r
}
export const limb = (p, a, b, r, end = r) => {
  const way = sub(b, a),
    q = sub(p, a),
    k = clamp(dot(q, way) / dot(way, way), 0, 1)
  return (
    Math.hypot(
      ...sub(
        q,
        way.map((v) => v * k),
      ),
    ) -
    (r + (end - r) * k)
  )
}

// The skin of a field, seen from a place inside it. `up` points to the pole where its rows meet.
// `panels` sews it from that many strips, each with its own cloth. `bump` moves a point outward.
export function bulb(
  kit,
  material,
  field,
  {
    from,
    up = [0, 0, 1],
    rows = 40,
    cols = 48,
    panels = 0,
    turn = 0,
    tint,
    bump,
    uv,
    gloss = 0,
    far = 200,
    deep = 3.4,
  },
) {
  const c = unit(up),
    a = unit(cross([0, 1, 0], c)),
    b = cross(c, a),
    count = panels || 1,
    wide = Math.round(cols / count)
  // Where the skin is, or a place `under` it.
  const spot = (q, t, under = 0) => {
    const s = Math.sin(t),
      way = [0, 1, 2].map((k) => c[k] * Math.cos(t) + s * (a[k] * Math.cos(q) + b[k] * Math.sin(q)))
    let [low, high] = [0, 0.4]
    while (high < far) {
      const d = field(add(from, way, high)) + under
      if (d >= 0) break
      low = high
      high += Math.max(0.12, -d * 0.6)
    }
    for (let k = 0; k < 16; k++) {
      const mid = (low + high) / 2
      if (field(add(from, way, mid)) + under < 0) low = mid
      else high = mid
    }
    return { at: add(from, way, low), way, r: low * s, q, t }
  }
  const step = (2 * Math.PI) / count
  for (let n = 0; n < count; n++) {
    const all = Array.from({ length: rows + 1 }, (_, i) =>
      Array.from({ length: wide + 1 }, (_, j) => {
        const side = j / wide - 0.5,
          p = spot(turn + (n + (j % (panels ? 1e9 : wide)) / wide) * step, (i / rows) * Math.PI)
        // How far a point lies from the middle of its strip and from the next seam.
        p.off = side * step * p.r
        p.seam = panels ? (0.5 - Math.abs(side)) * step * p.r : 1e3
        p.panel = n
        if (bump) p.at = add(p.at, p.way, bump(p.at, p))
        return p
      }),
    )
    kit.skin(
      material,
      all.map((row) => row.map(({ at }) => at)),
      typeof tint === 'function' ? (i, j, at) => tint(at, all[i][j]) : tint,
      {
        ring: !panels,
        gloss,
        out: (_, i, j) => all[i][j].way,
        uv: uv ? (at, i, j) => uv(at, all[i][j], i / rows) : undefined,
      },
    )
    // What throws the shadow is coarse and lies deeper, below the lowest fold.
    const core = (i, j) => kit.place(spot(all[i][j].q, all[i][j].t, deep).at),
      [di, dj] = [Math.max(1, Math.round(rows / 12)), Math.max(1, Math.round(wide / (panels ? 2 : 12)))]
    for (let i = 0; i < rows; i += di)
      for (let j = 0; j < wide; j += dj) {
        const [u, v] = [Math.min(rows, i + di), Math.min(wide, j + dj)]
        kit.solids.push(core(i, j), core(u, j), core(u, v), core(i, j), core(u, v), core(i, v))
      }
  }
  return spot
}

// A box with round upright edges and round upper and lower ones. `half` are half its width and
// depth, `r` the round of the upright edges, `e` that of the others.
export function loft(
  kit,
  material,
  [w, d],
  [z0, z1],
  tint,
  { r = 2, e = 0.8, gloss = 0.03, cell = 16, steps = 4, solid = true, foot = e } = {},
) {
  const arc = (edge, top) =>
      edge
        ? [0, 0.35, 0.7, 1].map((k) => {
            const q = (k * Math.PI) / 2,
              deep = edge * (1 - Math.sin(q))
            return [deep, top ? z1 - edge * (1 - Math.cos(q)) : z0 + edge * (1 - Math.cos(q))]
          })
        : [[0, top ? z1 : z0]],
    low = arc(foot, false),
    high = arc(e, true).toReversed(),
    [a, b] = [low.at(-1)[1], high[0][1]],
    n = Math.max(1, Math.ceil((b - a) / cell)),
    levels = [
      ...low,
      ...Array.from({ length: n - 1 }, (_, k) => [0, a + ((b - a) * (k + 1)) / n]),
      ...high,
    ],
    s = SCALE[material] ?? 0.005,
    rings = levels.map(([deep, z]) => {
      const ring = plateOf(w - deep, d - deep, Math.max(0.05, r - deep), steps)
      return [...ring, ring[0]].map(([x, y]) => [x, y, z])
    }),
    run = [0]
  rings[0].forEach((p, k) => k && run.push(run[k - 1] + Math.hypot(...sub(p, rings[0][k - 1]))))
  kit.skin(material, rings, tint, {
    ring: true,
    gloss,
    out: ([x, y]) => [x / w, y / d, 0],
    uv: ([, , z], _, k) => [z * s, run[k] * s],
  })
  for (const [ring, way] of [
    [rings[0], -1],
    [rings.at(-1), 1],
  ])
    kit.face(material, ring.slice(1), [0, 0, way], tint, { gloss, uv: ([x, y]) => [y * s, x * s] })
  if (solid)
    kit.solid(
      Array.from({ length: 8 }, (_, i) => [i & 1 ? w : -w, i & 2 ? d : -d, i & 4 ? z1 : z0]),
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

// A round lump of twelve points.
const G = (1 + Math.sqrt(5)) / 2,
  KNOBS = [
    [-1, G, 0],
    [1, G, 0],
    [-1, -G, 0],
    [1, -G, 0],
    [0, -1, G],
    [0, 1, G],
    [0, -1, -G],
    [0, 1, -G],
    [G, 0, -1],
    [G, 0, 1],
    [-G, 0, -1],
    [-G, 0, 1],
  ].map(unit),
  SIDES =
    `0 11 5 0 5 1 0 1 7 0 7 10 0 10 11 1 5 9 5 11 4 11 10 2 10 7 6 7 1 8 3 9 4 3 4 2 3 2 6 3 6 8 3 8 9
  4 9 5 2 4 11 6 2 10 8 6 7 9 8 1`
      .split(/\s+/)
      .map(Number)
function lump(kit, at, r, tint) {
  const part = kit.part('Renk'),
    ids = KNOBS.map((n) =>
      kit.point(
        part,
        add(at, n, r),
        n,
        [0, 0],
        tint.map((v) => v * (0.74 + 0.26 * n[2])),
        0.02,
      ),
    )
  for (const k of SIDES) part.i.push(ids[k])
}
const CREAM = [240, 214, 156],
  BUTTER = [226, 160, 62],
  HULL = [96, 44, 12]
// One popped kernel: a few lumps that burst out of a brown hull.
export function kernel(kit, at, size, r) {
  const q = r() * 6.28,
    tint = CREAM.map((v, k) => v + (BUTTER[k] - v) * Math.max(0, r() * 1.3 - 0.55))
  for (let k = 0; k < 3; k++) {
    const a = q + k * 2.1 + r() * 0.6
    lump(
      kit,
      [
        at[0] + Math.cos(a) * size * 0.55,
        at[1] + Math.sin(a) * size * 0.55,
        at[2] + (r() - 0.35) * size * 0.7,
      ],
      size * (0.5 + 0.24 * r()),
      tint,
    )
  }
  if (r() > 0.6) lump(kit, add(at, [0, 0, size * 0.3]), size * 0.34, HULL)
}
// A heap of popcorn over a round or square floor, `high` in its middle.
export function heap(kit, [w, d], high, count, seed, { round = true, size = 1.25 } = {}) {
  const r = random(seed),
    top = (x, y) => high * (1 - 0.86 * Math.min(1, (x / w) ** 2 + (y / d) ** 2))
  kit.skin(
    'Renk',
    Array.from({ length: 7 }, (_, a) =>
      Array.from({ length: 17 }, (_, b) => {
        const q = (b / 16) * 2 * Math.PI,
          k = a / 6,
          m = round ? 1 : 1 / Math.max(Math.abs(Math.cos(q)), Math.abs(Math.sin(q))),
          [x, y] = [w * k * m * Math.cos(q), d * k * m * Math.sin(q)]
        return [x, y, top(x, y) - 0.5]
      }),
    ),
    (a, b) => BUTTER.map((v) => v * (0.5 + 0.2 * Math.sin(a * 5 + b * 3))),
    { ring: true, out: () => [0, 0, 1] },
  )
  for (let k = 0; k < count; k++) {
    const q = k * 2.399963,
      m = Math.sqrt((k + 0.5) / count),
      f = round ? 1 : 0.94 / Math.max(Math.abs(Math.cos(q)), Math.abs(Math.sin(q))),
      [x, y] = [w * m * f * Math.cos(q), d * m * f * Math.sin(q)]
    kernel(kit, [x * 0.94, y * 0.94, top(x, y) + 0.3 * r()], size * (0.8 + 0.4 * r()), r)
  }
}

// A cone of a speaker in its frame, seen from the front: z comes out. It lies in a hole of the
// board, `deep` below its face. The metal is spun, so its shine turns with it.
export function driver(kit, r, [x, y], { deep = 1.8, cone, cap = 0.3, rim = [70, 72, 78], plug } = {}) {
  // Small ones need fewer points.
  const n = r > 7 ? 36 : 24
  const spun =
    (tint, k = 1) =>
    (_, b) =>
      tint.map((v) => v * k * (0.62 + 0.62 * Math.cos((b / n) * 2 * Math.PI + 0.7) ** 4))
  kit.at(
    [x, y, 0],
    [
      [1, 0, 0],
      [0, 1, 0],
      [0, 0, 1],
    ],
    () => {
      const ring = (list, tint, gloss = 0.05, around = n) =>
        kit.lathe('Renk', list, tint, { around, gloss })
      // Frame, rubber edge, cone and its cap or plug.
      ring(
        [
          [r * 1.12, deep],
          [r * 1.12, deep + 0.35],
          [r * 1.09, deep + 0.5],
          [r * 1.01, deep + 0.4],
          [r, deep],
        ],
        spun(rim),
      )
      ring(
        [
          [r, deep - 0.1],
          [r * 0.975, deep + 0.35],
          [r * 0.92, deep + 0.55],
          [r * 0.865, deep + 0.3],
          [r * 0.84, deep - 0.4],
        ],
        [7, 7, 8],
        0.04,
      )
      ring(
        [
          [r * 0.84, deep - 0.35],
          [r * 0.6, deep * 0.56],
          [r * cap, 0.15],
        ],
        spun(cone),
        0.05,
      )
      if (plug)
        ring(
          [
            [r * cap, 0.1],
            [r * cap * 0.8, deep * 0.7],
            [r * cap * 0.4, deep + 0.7],
            [0, deep + 0.9],
          ],
          spun(plug),
          0.09,
        )
      else
        ring(
          [
            [r * cap * 1.12, 0.1],
            [r * cap, deep * 0.32],
            [r * cap * 0.6, deep * 0.55],
            [0, deep * 0.64],
          ],
          spun(cone, 0.62),
          0.06,
        )
      // Six small screws in the frame.
      for (let k = 0; k < 6; k++) {
        const q = (k / 6) * 2 * Math.PI + 0.3
        kit.prism(
          'Renk',
          circle(Math.max(0.16, r * 0.026), 6, [r * 1.055 * Math.cos(q), r * 1.055 * Math.sin(q)]),
          [deep + 0.3, deep + 0.58],
          [16, 16, 18],
          { backs: false },
        )
      }
    },
  )
}
