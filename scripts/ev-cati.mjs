// The roof from outside: a hip roof with rolled tiles, round tiles over its edges, a wooden soffit,
// black gutters with their pipes, a dormer beside each of the two rooms and a chimney of stone. The rooms below it
// are in scripts/ev-cati-ic.mjs, all measures in scripts/ev-cati-olcu.mjs.
import { Kit, sub } from './avlu-kati.mjs'
import { cross, random, unit } from './avlu-sekil.mjs'
import { MATT, UP } from './ev-ebeveyn-ortak.mjs'
import { bake } from './ev-isik.mjs'
import { DORMERS, EAVE, HOUSE, LONG, HIP, OUT, SIDES, TILES, onSide, tiles } from './ev-cati-olcu.mjs'
import { beam, sheet, without } from './ev-cati-duzlem.mjs'

const TILE = [66, 38, 31],
  // The round tiles over the edges have no picture that darkens them.
  CAP = TILE.map((v) => v * 0.6),
  WOOD = [138, 74, 30],
  STONE = [142, 130, 120],
  // The picture of the tiles repeats every four rolls and seven rows.
  ROLL = 30,
  ROWS = 21,
  // Height of a roll across one tile: a flat pan, then the round cover.
  SHAPE = [
    [0, 0],
    [0.2, 0.2],
    [0.38, 2.6],
    [0.56, 3.8],
    [0.74, 2.6],
    [0.92, 0.2],
    [1, 0],
  ],
  SOFFIT = 592

// Evening light from the sky. What looks down gets some back from the lawn.
const dusk = {
  measure: (_, n) => {
    const up = Math.max(0, n[2]),
      down = Math.max(0, -n[2]),
      side = 0.8 - 0.05 * Math.max(0, n[0]) + 0.05 * Math.max(0, n[1]) - 0.05 * Math.max(0, -n[1]),
      k = side * (1 - up - down) + up * 1.02 + down * 0.42
    return [k, k, k]
  },
}
const wave = (s) => {
  const u = (((s / ROLL) % 1) + 1) % 1,
    k = SHAPE.findIndex(([v]) => v >= u),
    [a, b] = [SHAPE[Math.max(0, k - 1)], SHAPE[Math.max(1, k)]]
  return a[1] + ((b[1] - a[1]) * (u - a[0])) / (b[0] - a[0])
}
// Rows of tiles on one slope. s runs along the eaves and d up the slope, both in plan. `at` gives the
// place on the bare slope, `low` and `high` the ends of a row at d. Holes are given in s and d.
function lay(kit, { at, low, high, from, to, rows, holes = [], seed }) {
  const r = random(seed),
    part = kit.part('Kiremit'),
    step = (to - from) / rows,
    lift = (p, h) => [p[0], p[1], p[2] + h],
    along = unit(sub(at(1, 0), at(0, 0))),
    up = unit(sub(at(0, 1), at(0, 0)))
  let out = cross(along, up)
  if (out[2] < 0) out = out.map((v) => -v)
  for (let n = 0; n < rows; n++) {
    const [d0, d1] = [from + n * step, from + (n + 1) * step],
      [a, b] = [Math.min(low(d0), low(d1)), Math.max(high(d0), high(d1))],
      row = n % 7
    for (let t = Math.floor(a / ROLL); t * ROLL < b; t++) {
      const tone = 0.86 + 0.28 * r(),
        tint = TILE.map((v, k) => v * tone * (k ? 1 : 1 + 0.1 * (r() - 0.5))),
        edge = tint.map((v) => v * 0.34)
      for (let k = 1; k < SHAPE.length; k++) {
        const [s0, s1] = [k - 1, k].map((q) => (t + SHAPE[q][0]) * ROLL),
          fit = (s, d) => Math.max(low(d), Math.min(high(d), s))
        const slant = (SHAPE[k][1] - SHAPE[k - 1][1]) / (s1 - s0),
          n1 = unit(out.map((v, q) => v - along[q] * slant * 0.9)),
          put = (s, d, h, tone) =>
            kit.point(
              part,
              lift(at(s, d), h + wave(s === s1 ? s - 1e-6 : s)),
              n1,
              [(s / ROLL + 0.06) / 4, (row + 0.94 - (0.88 * (d - d0)) / step) / 7],
              tone,
              0,
            )
        const quad = [
          [fit(s0, d0), d0],
          [fit(s1, d0), d0],
          [fit(s1, d1), d1],
          [fit(s0, d1), d1],
        ]
        if (quad[1][0] - quad[0][0] < 0.01 && quad[2][0] - quad[3][0] < 0.01) continue
        // The upper end lies below the next row and gets no light there.
        const body = holes.reduce((all, hole) => all.flatMap((q) => without(q, hole)), [quad])
        for (const q of body) {
          const ids = q.map(([s, d]) => {
            const u = (d - d0) / step
            return put(
              s,
              d,
              4.6 - 3 * u,
              tint.map((v) => v * (u > 0.9 ? 0.72 : 1)),
            )
          })
          for (let i = 2; i < ids.length; i++) part.i.push(ids[0], ids[i - 1], ids[i])
        }
        const front = [
          [fit(s0, d0), 0],
          [fit(s1, d0), 0],
        ]
        if (
          front[1][0] - front[0][0] < 0.01 ||
          holes.some(
            (hole) =>
              without([...quad.slice(0, 2), [fit(s1, d0), d0 + 0.5], [fit(s0, d0), d0 + 0.5]], hole)
                .length !== 1,
          )
        )
          continue
        const ids = [
          put(front[0][0], d0, 1, edge),
          put(front[1][0], d0, 1, edge),
          put(front[1][0], d0, 4.6, edge),
          put(front[0][0], d0, 4.6, edge),
        ]
        part.i.push(ids[0], ids[1], ids[2], ids[0], ids[2], ids[3])
      }
    }
  }
}
// Round tiles one after the other over an edge from a to b. The wide end lies over the one before.
function caps(kit, a, b, seed, radius = 10) {
  const r = random(seed),
    long = Math.hypot(...sub(b, a)),
    count = Math.max(1, Math.round(long / 34)),
    x = sub(b, a).map((v) => v / long),
    side = unit(cross([0, 0, 1], x)),
    up = cross(x, side)
  for (let k = 0; k < count; k++) {
    const tone = 0.82 + 0.3 * r(),
      tint = CAP.map((v) => v * tone),
      ring = (t, size) =>
        Array.from({ length: 9 }, (_, n) => {
          const q = (n / 8) * Math.PI,
            [c, s] = [Math.cos(q) * size, Math.sin(q) * size * 0.86]
          return a.map((v, i) => v + x[i] * t + side[i] * c + up[i] * s)
        }),
      [t0, t1] = [((k - 0.08) * long) / count, ((k + 1) * long) / count],
      mid = (t) => a.map((v, i) => v + x[i] * t)
    kit.skin('Renk', [ring(t0, radius), ring(t1, radius * 0.84)], tint, {
      out: (p, n) => sub(p, mid(n ? t1 : t0)),
    })
    kit.skin(
      'Renk',
      [ring(t0, radius), ring(t0, radius - 2)],
      tint.map((v) => v * 0.4),
      {
        out: () => x.map((v) => -v),
      },
    )
  }
}
// The outline of a dormer in the main tiles, s and d.
const outline = ({ mid, outer, front, meets }) => [
  [mid - outer, front],
  [mid + outer, front],
  [mid + outer, meets(outer)],
  [mid, meets(0)],
  [mid - outer, meets(outer)],
]

function slopes(kit) {
  for (const [n, [side, { k, span }]] of Object.entries(SIDES).entries()) {
    const other = k === LONG ? HIP : LONG,
      // The edge between two slopes, in the plan of this one.
      turn = k / other,
      half = Math.min(
        (span[1] - span[0]) / 2 / turn,
        (HOUSE.y[1] - HOUSE.y[0]) / 2 / (k === LONG ? 1 : k / LONG),
      )
    onSide(kit, side, 0, () =>
      lay(kit, {
        at: (s, d) => [s, d, TILES + k * d],
        low: (d) => span[0] + turn * d,
        high: (d) => span[1] - turn * d,
        from: -OUT[k],
        to: half,
        rows: ROWS,
        holes: DORMERS.filter((dormer) => dormer.side === side).map(outline),
        seed: 11 + n,
      }),
    )
  }
  const reach = (HOUSE.y[1] - HOUSE.y[0]) / 2,
    along = (reach * LONG) / HIP,
    top = TILES + LONG * reach,
    [x0, x1] = [HOUSE.x[0] + along, HOUSE.x[1] - along],
    y = (HOUSE.y[0] + HOUSE.y[1]) / 2
  let seed = 31
  for (const [x, ridge, way] of [
    [HOUSE.x[0], x0, -1],
    [HOUSE.x[1], x1, 1],
  ])
    for (const [edge, back] of [
      [HOUSE.y[0], -1],
      [HOUSE.y[1], 1],
    ])
      caps(kit, [x + way * OUT[HIP], edge + back * OUT[LONG], EAVE + 2], [ridge, y, top + 2], seed++)
  caps(kit, [x0 - 12, y, top + 3], [x1 + 12, y, top + 3], seed)
}

// Boards below the eaves, a dark board at their end and the gutter before it.
function eaves(kit) {
  const [x0, x1] = [HOUSE.x[0] - OUT[HIP], HOUSE.x[1] + OUT[HIP]],
    [y0, y1] = [HOUSE.y[0] - OUT[LONG], HOUSE.y[1] + OUT[LONG]],
    // The walls behind them.
    [a0, a1, b0, b1] = [-101, 1101, -101, 951],
    planks = (along) => ({ along, wide: 11, tone: 0.2 })
  for (const [corners, along, seed] of [
    [
      [
        [x0, y0],
        [x1, y0],
        [a1, b0],
        [a0, b0],
      ],
      0,
      1,
    ],
    [
      [
        [x0, y1],
        [x1, y1],
        [a1, b1],
        [a0, b1],
      ],
      0,
      2,
    ],
    [
      [
        [x0, y0],
        [x0, y1],
        [a0, b1],
        [a0, b0],
      ],
      1,
      3,
    ],
    [
      [
        [x1, y0],
        [x1, y1],
        [a1, b1],
        [a1, b0],
      ],
      1,
      4,
    ],
  ]) {
    sheet(
      kit,
      'Meşe',
      corners.map((p) => [...p, SOFFIT]),
      [0, 0, -1],
      WOOD,
      {
        cell: 120,
        shade: false,
        planks: planks(along),
        seed,
      },
    )
    sheet(
      kit,
      'Renk',
      corners.map((p) => [...p, SOFFIT + 0.6]),
      [0, 0, -1],
      [12, 6, 3],
      {
        cell: 0,
        shade: false,
      },
    )
  }
  const plain = { cell: 200, shade: false, grain: 'x' },
    high = [SOFFIT - 1.6, EAVE + 1]
  for (const y of [y0, y1 - 2.4]) kit.box('Meşe', [x0, x1], [y, y + 2.4], high, WOOD, plain)
  for (const x of [x0, x1 - 2.4])
    kit.box('Meşe', [x, x + 2.4], [y0 + 2.4, y1 - 2.4], high, WOOD, {
      ...plain,
      grain: 'y',
    })
  // Dark combs close the waves of the first row.
  const comb = { cell: 400, shade: false }
  for (const y of [y0 + 3, y1 - 4])
    kit.box('Renk', [x0 + 3, x1 - 3], [y, y + 1], [EAVE, EAVE + 6], [9, 6, 5], comb)
  for (const x of [x0 + 3, x1 - 4])
    kit.box('Renk', [x, x + 1], [y0 + 3, y1 - 3], [EAVE, EAVE + 6], [9, 6, 5], comb)
  // A half round channel all around with mitred corners.
  const ring = Array.from({ length: 9 }, (_, n) => {
      const q = (n / 8) * Math.PI
      return [6.4 - 6.4 * Math.cos(q), EAVE + 1 - 6.8 * Math.sin(q)]
    }),
    path = [
      [x0, y0, -1, -1],
      [x1, y0, 1, -1],
      [x1, y1, 1, 1],
      [x0, y1, -1, 1],
      [x0, y0, -1, -1],
    ]
  for (let k = 1; k < path.length; k++) {
    const [a, b] = [path[k - 1], path[k]],
      line = ([x, y, u, v]) => ring.map(([d, z]) => [x + u * d, y + v * d, z])
    kit.skin('Renk', [line(a), line(b)], MATT, {
      gloss: 0.05,
      out: (p, _, n) => {
        const flat = a[1] === b[1] ? [0, Math.sign(a[1] - 425)] : [Math.sign(a[0] - 500), 0],
          q = (n / 8) * Math.PI
        return [-flat[0] * Math.cos(q), -flat[1] * Math.cos(q), -Math.sin(q) - 0.01]
      },
    })
    // Its bead at the outer rim.
    const rim = [a, b].map(([x, y, u, v]) => [x + u * 12.8, y + v * 12.8, EAVE + 1])
    kit.tube('Renk', rim, 0.9, MATT, { around: 6, gloss: 0.06 })
  }
  // The pipes: out of the channel, back below the soffit and down along the wall.
  for (const [x, y, u, v] of [
    [-89, 966, 0, 1],
    [1089, 966, 0, 1],
    [-89, -117, 0, -1],
  ]) {
    const out = OUT[LONG] + 6 - 16,
      path = [
        [x, y + v * out, EAVE - 5],
        [x, y + v * out, EAVE - 16],
        [x, y + v * (out - 5), EAVE - 24],
        [x, y + v * 5, EAVE - 48],
        [x, y, EAVE - 58],
        [x, y, -40],
        [x, y + v * 4, -45],
        [x, y + v * 12, -47],
      ]
    kit.tube('Renk', path, 4.2, MATT, { around: 10, gloss: 0.05 })
    for (const z of [470, 300, 130, 20])
      kit.rod('Renk', [x, y, z], [x, y, z + 3], 5, MATT, { around: 10, gloss: 0.05 })
  }
}

// One dormer in the plan of its side: x along the wall from its middle, y inward.
function dormer(kit, one, seed) {
  const { half, outer, eave, front, foot, top, meets, pitch, cheek, k, glass } = one,
    lip = front - 16,
    apex = top(0),
    main = (d) => TILES + k * d
  // Its two small slopes, laid like the large ones.
  for (const way of [-1, 1])
    kit.at(
      [way * eave, 0, 0],
      [
        [0, 1, 0],
        [-way, 0, 0],
        [0, 0, 1],
      ],
      () =>
        lay(kit, {
          at: (s, d) => [s, d, top(eave) + pitch * d],
          low: () => lip,
          high: (d) => meets(eave - d) + 6,
          from: 0,
          to: eave,
          rows: 6,
          seed: seed + way,
        }),
    )
  caps(kit, [0, lip - 2, apex + 3], [0, meets(0) + 4, apex + 3], seed + 5, 9)
  // Dark metal where it meets the main tiles, and its own gutters.
  for (const way of [-1, 1]) {
    beam(
      kit,
      'Renk',
      [way * eave, meets(eave) + 3, top(eave) + 5],
      [0, meets(0) + 3, apex + 5],
      [9, 1.2],
      MATT,
    )
    kit.tube(
      'Renk',
      [
        [way * (eave + 3), lip, top(eave)],
        [way * (eave + 3), meets(eave) - 2, top(eave)],
      ],
      4,
      MATT,
      { around: 8, gloss: 0.05 },
    )
    // Boards below its own eaves, a barge board at the front and the wall beside it.
    sheet(
      kit,
      'Meşe',
      [
        [way * eave, lip, top(eave) - 5],
        [way * eave, meets(eave), top(eave) - 5],
        [0, meets(0), apex - 5],
        [0, lip, apex - 5],
      ],
      unit([-way * pitch, 0, -1]),
      WOOD,
      { cell: 0, shade: false, planks: { along: 1, wide: 11 }, seed: seed + 7 },
    )
    beam(kit, 'Meşe', [way * (eave + 2), lip, top(eave) - 5], [0, lip, apex - 3.4], [3, 15], WOOD, {
      cell: 200,
    })
    const wall = cheek + 2
    sheet(
      kit,
      'Meşe',
      [
        [way * outer, front, main(front)],
        [way * outer, front, wall],
        [way * outer, (wall - TILES) / k, wall],
      ],
      [way, 0, 0],
      WOOD,
      { cell: 0, shade: false, planks: { along: 0, wide: 12 }, seed: seed + 9 },
    )
  }
  // The gable around the window.
  const { half: w, z } = glass,
    peak = z[1] + w * pitch,
    pane = [
      [-w, z[0]],
      [w, z[0]],
      [w, z[1]],
      [0, peak],
      [-w, z[1]],
    ],
    gable = [
      [-outer, front, foot - 3],
      [outer, front, foot - 3],
      [outer, front, top(outer) - 5],
      [0, front, apex - 5],
      [-outer, front, top(outer) - 5],
    ]
  sheet(kit, 'Meşe', gable, [0, -1, 0], WOOD, {
    cell: 0,
    shade: false,
    holes: [pane],
    planks: { along: 1, wide: 11, gap: 0.5 },
    seed: seed + 3,
  })
  sheet(
    kit,
    'Renk',
    gable.map(([x, y, h]) => [x, y + 0.8, h]),
    [0, -1, 0],
    [14, 7, 3],
    { cell: 0, shade: false, holes: [pane] },
  )
  kit.box('Renk', [-outer - 1, outer + 1], [front - 7, front], [foot - 4, foot + 1.5], MATT, {
    shade: false,
    gloss: 0.05,
  })
  // A black frame with a cross in it.
  const y = front - 1,
    bar = (a, b, wide = 5) =>
      beam(kit, 'Renk', [a[0], y + 4, a[1]], [b[0], y + 4, b[1]], [11, wide], MATT, {
        gloss: 0.05,
        soft: 0.3,
      }),
    e = 2.2
  bar([-w, z[0] + e], [w, z[0] + e], 5.6)
  bar([-w, z[1]], [w, z[1]], 4.4)
  for (const s of [-1, 1]) {
    kit.box(
      'Renk',
      s < 0 ? [-w - 0.4, -w + 4.6] : [w - 4.6, w + 0.4],
      [y - 1.5, y + 9.5],
      [z[0], z[1] + 1],
      MATT,
      {
        shade: false,
        gloss: 0.05,
      },
    )
    bar([s * (w - 1), z[1] - 0.6], [0, peak - 2.6])
  }
  kit.box('Renk', [-2.2, 2.2], [y - 1, y + 9], [z[0] + 3, peak - 3], MATT, {
    shade: false,
    gloss: 0.05,
  })
  kit.box('Renk', [-w - 5, w + 5], [front - 6, front + 1], [z[0] - 2.4, z[0]], MATT, {
    shade: false,
    gloss: 0.05,
  })
  for (const at of [front + 1.6, front + 4])
    kit.face(
      'Cam',
      pane.map(([x, h]) => [x, at, h]),
      [0, -1, 0],
      [18, 21, 26],
      { gloss: -0.5 },
    )
  if (half < w) throw new Error('Güvercinlik penceresi sığmıyor')
}

// Stone up to the height of the ridge, a slab, four posts and a hood against rain.
function chimney(kit) {
  const [x, y] = [
      [846, 924],
      [742, 808],
    ],
    low = tiles(x[1], y[1]) - 12,
    top = 936,
    stone = { cell: 90, shade: false }
  kit.box('Kaba taş', x, y, [low, top], STONE, stone)
  const mid = [(x[0] + x[1]) / 2, (y[0] + y[1]) / 2],
    [w, d] = [(x[1] - x[0]) / 2, (y[1] - y[0]) / 2],
    dark = { shade: false, gloss: 0.05, soft: 0.5 }
  // Metal around its foot follows the tiles.
  for (const [a, b] of [
    [
      [x[0] - 2, y[0]],
      [x[0] - 2, y[1] + 3],
    ],
    [
      [x[1] + 2, y[0]],
      [x[1] + 2, y[1] + 3],
    ],
    [
      [x[0] - 3, y[0] - 2],
      [x[1] + 3, y[0] - 2],
    ],
    [
      [x[0] - 3, y[1] + 3],
      [x[1] + 3, y[1] + 3],
    ],
  ])
    beam(kit, 'Renk', [...a, tiles(...a) + 9], [...b, tiles(...b) + 9], [4, 13], MATT)
  kit.at([...mid, top], UP, () => {
    kit.box('Renk', [-w - 5, w + 5], [-d - 5, d + 5], [0, 6], MATT, dark)
    for (const s of [-1, 1])
      for (const t of [-1, 1])
        kit.box(
          'Renk',
          [s * (w - 4) - 2, s * (w - 4) + 2],
          [t * (d - 4) - 2, t * (d - 4) + 2],
          [6, 30],
          MATT,
          dark,
        )
    kit.box('Renk', [-w + 12, w - 12], [-d + 12, d - 12], [6, 16], [22, 11, 7], { shade: false })
    kit.box('Renk', [-w - 7, w + 7], [-d - 7, d + 7], [30, 33], MATT, dark)
    const base = [
      [-w - 7, -d - 7],
      [w + 7, -d - 7],
      [w + 7, d + 7],
      [-w - 7, d + 7],
    ]
    base.forEach((a, n) => {
      const b = base[(n + 1) % 4],
        out = unit([b[1] - a[1], a[0] - b[0], 60])
      kit.face(
        'Renk',
        [
          [...a, 33],
          [...b, 33],
          [0, 0, 47],
        ],
        out,
        MATT,
        { gloss: 0.04 },
      )
    })
  })
}

export function roof() {
  const kit = new Kit()
  slopes(kit)
  eaves(kit)
  for (const [n, one] of DORMERS.entries())
    onSide(kit, one.side, one.mid, () => dormer(kit, one, 100 + n * 20))
  chimney(kit)
  return bake(kit, dusk).parts
}
