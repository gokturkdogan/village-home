// The guest WC beside the hall: a half bath with a wash stand and a toilet, no shower. The wash
// stand faces the door, the toilet stands below the window. Sizes are plan centimetres.
import { paint, random, unit } from './avlu-sekil.mjs'
import { rounded } from './avlu-kati.mjs'
import {
  BLACK,
  CLAY,
  IRON,
  MARBLE,
  OAK,
  SLAT,
  WALNUT,
  board,
  candle,
  reeds,
  slats,
  strip,
  vase,
} from './ev-esya.mjs'
import { LINE, WARM } from './ev-isik.mjs'
import { herb } from './ev-mutfak.mjs'

const X = [899, 1084],
  Y = [719, 935],
  ROOF = 284,
  // Tiles run around the room up to the stone ledge above the toilet.
  LEDGE = 112,
  BOX = 917,
  UP = [
    [1, 0, 0],
    [0, 1, 0],
    [0, 0, 1],
  ],
  OUT = [
    [1, 0, 0],
    [0, 0, 1],
    [0, 1, 0],
  ],
  GLAZE = paint(118, 130, 104),
  GROUT = paint(176, 172, 156),
  FLOOR = [122, 104, 80],
  WHITE = [196, 186, 170],
  LINEN = [150, 128, 96],
  SAGE = [58, 62, 34],
  CHROME = [120, 112, 100],
  BRASS = [92, 56, 19],
  COTTON = [184, 168, 140]
// Spots in the ceiling. scripts/ev-ic.mjs draws them.
export const WC_SPOTS = [
  [988, 844],
  [1052, 766],
  [1052, 844],
  [944, 790],
]
// Frames that look at each wall: local x runs to the right, y comes out of the wall.
const WALL = {
  east: [
    [X[1], Y[0], 0],
    [
      [0, 1, 0],
      [-1, 0, 0],
      [0, 0, 1],
    ],
  ],
  west: [
    [X[0], Y[1], 0],
    [
      [0, -1, 0],
      [1, 0, 0],
      [0, 0, 1],
    ],
  ],
  rear: [
    [X[0], Y[0], 0],
    [
      [1, 0, 0],
      [0, 1, 0],
      [0, 0, 1],
    ],
  ],
  front: [
    [X[1], BOX, 0],
    [
      [-1, 0, 0],
      [0, -1, 0],
      [0, 0, 1],
    ],
  ],
}
const on = (kit, side, draw) => kit.at(...WALL[side], draw)

// Glazed tiles by hand, upright and stacked. No two have quite the same green.
function tiles(kit, [x0, x1], [z0, z1], seed, row = LEDGE / 6) {
  const r = random(seed),
    count = Math.round((x1 - x0) / 6.2),
    w = (x1 - x0) / count,
    joint = 0.14,
    edge = 0.35,
    thick = 0.9
  kit.face(
    'Renk',
    [
      [x0, 0.35, z0],
      [x1, 0.35, z0],
      [x1, 0.35, z1],
      [x0, 0.35, z1],
    ],
    [0, 1, 0],
    GROUT.map((v) => v * 0.55),
  )
  const part = kit.part('Renk')
  for (let k = 0; k < count; k++)
    for (let z = z0; z < z1 - 0.5; z += row) {
      const [a, b, c, d] = [
          x0 + k * w + joint,
          x0 + (k + 1) * w - joint,
          z + joint,
          Math.min(z + row, z1) - joint,
        ],
        tone = 0.8 + 0.42 * r() ** 1.4,
        warm = 0.94 + 0.12 * r(),
        tint = [GLAZE[0] * tone * warm, GLAZE[1] * tone, (GLAZE[2] * tone) / warm],
        // The glaze runs thin along the rim.
        rim = tint.map((v) => v * 1.35 + 5),
        tilt = [(r() - 0.5) * 0.05, 1, (r() - 0.5) * 0.05],
        inner = [
          [a + edge, thick, c + edge],
          [b - edge, thick, c + edge],
          [b - edge, thick, d - edge],
          [a + edge, thick, d - edge],
        ],
        outer = [
          [a, 0.4, c],
          [b, 0.4, c],
          [b, 0.4, d],
          [a, 0.4, d],
        ],
        // Light from above lies on the upper end of each tile.
        ids = inner.map((v, q) =>
          kit.point(part, v, unit(tilt), [0, 0], q > 1 ? tint.map((t) => t * 1.16 + 2) : tint, 0),
        )
      part.i.push(ids[0], ids[1], ids[2], ids[0], ids[2], ids[3])
      for (let q = 0; q < 4; q++) {
        const n = [
          [0, 0.7, -0.7],
          [0.7, 0.7, 0],
          [0, 0.7, 0.7],
          [-0.7, 0.7, 0],
        ][q]
        kit.face('Renk', [outer[q], outer[(q + 1) % 4], inner[(q + 1) % 4], inner[q]], n, rim)
      }
    }
}
// Large stone slabs with narrow joints. Each shows another part of the stone.
function floor(kit) {
  kit.box(
    'Renk',
    X,
    [Y[0], Y[1]],
    [0, 0.8],
    GROUT.map((v) => v * 0.5),
    { cell: 30, skip: '-z', shade: false },
  )
  const [w, d] = [(X[1] - X[0]) / 3, (Y[1] - Y[0]) / 3],
    r = random(9)
  for (let a = 0; a < 3; a++)
    for (let b = 0; b < 3; b++) {
      const tone = 0.95 + 0.1 * r()
      kit.box(
        'Taş',
        [X[0] + a * w + 0.12, X[0] + (a + 1) * w - 0.12],
        [Y[0] + b * d + 0.12, Y[0] + (b + 1) * d - 0.12],
        [0.2, 1.1],
        FLOOR.map((v) => v * tone),
        { cell: 7, skip: '-z', shade: false, scale: 0.0017, offset: [r(), r()] },
      )
    }
}
function walls(kit) {
  on(kit, 'east', () => tiles(kit, [0, Y[1] - Y[0]], [1.1, ROOF], 3, (ROOF - 1.1) / 15))
  const row = (LEDGE - 1.1) / 6
  on(kit, 'rear', () => tiles(kit, [0, X[1] - X[0] - 0.9], [1.1, LEDGE], 5, row))
  // The wall of the door, up to its frame on both sides.
  on(kit, 'west', () => tiles(kit, [Y[1] - BOX, Y[1] - 824.2], [1.1, LEDGE], 6, row))
  on(kit, 'front', () => tiles(kit, [0.9, X[1] - X[0]], [1.1, LEDGE], 7, row))
  // A slim oak edge ends the tiles, a deep stone ledge the box with the cistern.
  const rail = { soft: 0.3, grain: 'x', cell: 30, shade: false }
  on(kit, 'rear', () => kit.box('Meşe', [0, X[1] - X[0]], [0, 2.2], [LEDGE, LEDGE + 2.4], OAK, rail))
  on(kit, 'west', () =>
    kit.box('Meşe', [Y[1] - BOX, Y[1] - 824.2], [0, 2.2], [LEDGE, LEDGE + 2.4], OAK, rail),
  )
  kit.box('Taş', [X[0], X[1]], [BOX - 2, Y[1]], [LEDGE, LEDGE + 3], MARBLE, {
    soft: 0.3,
    cell: 12,
    scale: 0.003,
    offset: [0.12, 0.4],
  })
}

// A closed outline like the letter D: straight at the wall, round in front.
function outline(w, back, long, steps = 24) {
  const out = [],
    straight = long - w * 1.5
  out.push([0, back], [w * 0.8, back], [w * 0.97, back + 1.4])
  for (let k = 0; k <= steps; k++) {
    const a = (k / steps) * Math.PI,
      c = Math.cos(a)
    out.push([
      w * Math.sign(c) * Math.abs(c) ** 0.88,
      straight + (long - straight) * Math.sin(a) ** 0.94,
    ])
  }
  out.push([-w * 0.97, back + 1.4], [-w * 0.8, back], [0, back])
  return out
}
function loft(kit, levels, tint, { close = true } = {}) {
  const rows = levels.map(([w, back, long, z]) => outline(w, back, long).map(([x, y]) => [x, y, z])),
    core = levels.map(([w, back, long, z], k) => {
      const up = levels[Math.min(k + 1, levels.length - 1)],
        down = levels[Math.max(k - 1, 0)]
      return [0, (back + long) / 2, z, down[0] - up[0], up[3] - down[3]]
    })
  if (close) {
    const [w, back, long, z] = levels.at(-1)
    for (const s of [0.6, 0]) {
      const m = (back + long) / 2
      rows.push(outline(w, back, long).map(([x, y]) => [x * s, m + (y - m) * s, z + 0.25 * (1 - s)]))
      core.push([0, m, z, 1, 0.02])
    }
  }
  kit.skin('Renk', rows, tint, {
    ring: true,
    gloss: 0.02,
    out: (p, a) => {
      const [x, y, , fall, rise] = core[a],
        side = unit([p[0] - x, p[1] - y, 0]),
        h = Math.hypot(fall, rise) || 1
      return [side[0] * (rise / h), side[1] * (rise / h), fall / h + 1e-3]
    },
  })
  for (let a = 1; a < rows.length; a++)
    for (let b = 3; b < rows[0].length; b += 3) {
      const q = [rows[a - 1][b - 3], rows[a - 1][b], rows[a][b], rows[a][b - 3]].map((v) =>
        kit.place(v),
      )
      kit.solids.push(q[0], q[1], q[2], q[0], q[2], q[3])
    }
}
function toilet(kit) {
  // The middle lies below the middle of the window. Local y comes out of the tiled box.
  kit.at(
    [959.5, BOX - 0.9, 0],
    [
      [-1, 0, 0],
      [0, -1, 0],
      [0, 0, 1],
    ],
    () => {
      const body = []
      for (let k = 0; k <= 12; k++) {
        const u = k / 12,
          s = Math.sin((u * Math.PI) / 2)
        body.push([8 + 10 * s ** 0.8, 0, 25 + 27 * s ** 0.72, 11 + 28 * u])
      }
      loft(kit, [[4, 0, 14, 10], ...body, [18.1, 0, 52.2, 40], [17.6, 0, 51.6, 40.4]], WHITE)
      // Seat and lid with a hair of shadow between them, both with round edges.
      const slab = (w, back, long, z0, z1, crown) => [
        [w - 0.7, back + 0.5, long - 0.7, z0],
        [w, back, long, z0 + 0.6],
        [w, back, long, z1 - 0.9],
        [w - 0.4, back + 0.3, long - 0.4, z1 - 0.3],
        [w - 1.3, back + 1, long - 1.3, z1],
        ...(crown ? [[w * 0.7, back + 8, long - 8, z1 + crown]] : []),
      ]
      loft(kit, slab(18.5, 5, 53, 40.7, 42.7, 0), WHITE)
      loft(kit, slab(18.7, 4.6, 53.4, 43, 45.4, 0.45), WHITE)
      for (const s of [-1, 1])
        kit.rod('Renk', [s * 7.4 - 2.4, 3.6, 43], [s * 7.4 + 2.4, 3.6, 43], 1.25, CHROME, {
          gloss: 0.05,
        })
      // Flush plate with a large and a small button.
      kit.at([0, 0.2, 98], OUT, () => {
        const plate = (w, h, x, d, tint, z = 0) =>
          kit.prism(
            'Renk',
            rounded(
              [
                [x - w, -h],
                [x + w, -h],
                [x + w, h],
                [x - w, h],
              ],
              1.2,
              4,
            ),
            [z, d],
            tint,
            { gloss: 0.04, backs: false },
          )
        plate(12.3, 8.2, 0, 1, BRASS)
        plate(
          6.2,
          6.2,
          -4.4,
          1.45,
          BRASS.map((v) => v * 1.12),
          1,
        )
        plate(
          3.7,
          6.2,
          6.7,
          1.45,
          BRASS.map((v) => v * 1.12),
          1,
        )
      })
    },
  )
  paper(kit)
  brush(kit, [1003, 906, 1.1])
}
function paper(kit) {
  // On the tiled box, within reach. Local x runs along it.
  on(kit, 'front', () =>
    kit.at([X[1] - 1004, 0.9, 68], UP, () => {
      kit.box('Renk', [-7.6, 7.6], [0, 0.7], [7.6, 10], BRASS, {
        soft: 0.25,
        gloss: 0.08,
        shade: false,
      })
      kit.tube(
        'Renk',
        [
          [-6.6, 0.4, 8.8],
          [-6.6, 6.2, 8.8],
          [-6.6, 7.2, 8],
          [-6.6, 7.2, 1],
          [-5.8, 7.2, 0],
          [7, 7.2, 0],
        ],
        0.55,
        BRASS,
        { gloss: 0.04 },
      )
      const roll = (at, axes) =>
        kit.at(at, axes, () => {
          kit.lathe(
            'Yün',
            [
              [2, 0],
              [2, 0],
              [5.4, 0],
              [5.4, 0],
              [5.4, 9.6],
              [5.4, 9.6],
              [2, 9.6],
            ],
            WHITE,
            { around: 26, uv: (p) => [p[0] * 0.02, p[2] * 0.02] },
          )
          kit.lathe(
            'Renk',
            [
              [2, 9.5],
              [1.9, 0.2],
            ],
            [70, 50, 30],
            { around: 14 },
          )
        })
      roll(
        [-4.4, 7.2, -1.4],
        [
          [0, 1, 0],
          [0, 0, 1],
          [1, 0, 0],
        ],
      )
      kit.box('Yün', [-4.3, 5], [12.4, 12.6], [-9, -1.4], WHITE, { shade: false, scale: 0.02 })
    }),
  )
}
function brush(kit, at) {
  kit.at(at, UP, () => {
    kit.lathe(
      'Renk',
      [
        [0, 0],
        [4.6, 0],
        [4.8, 0.6],
        [4.8, 15],
        [4.3, 15.4],
        [1.2, 15.6],
      ],
      BLACK,
      { around: 22, gloss: 0.05 },
    )
    kit.rod('Renk', [0, 0, 15], [0, 0, 39], 0.7, BRASS, { gloss: 0.04 })
    kit.lathe(
      'Renk',
      [
        [0.7, 38],
        [1.2, 39],
        [1.2, 40.6],
        [0, 41.2],
      ],
      BRASS,
      { around: 14, gloss: 0.04 },
    )
  })
}

// The wash stand hangs on the wall opposite the door. Local x runs along the wall from y 719.
function washstand(kit, lamps) {
  on(kit, 'east', () => {
    const [a, b, mid] = [26, 146, 86],
      deep = 46
    kit.at([0, 0.9, 0], UP, () => {
      kit.box(
        'Meşe',
        [a, b],
        [0, deep - 2.6],
        [44, 80],
        WALNUT.map((v) => v * 0.8),
        {
          cell: 12,
          skip: '-y',
          grain: 'x',
        },
      )
      // Two drawers behind upright oak slats, opened at a dark groove.
      for (const x of [
        [a, mid - 0.4],
        [mid + 0.4, b],
      ])
        slats(kit, x, deep - 1.6, [45, 77], { wide: 2.1, gap: 1, deep: 1.7, tint: OAK, ground: SLAT })
      kit.box('Renk', [a, b], [0, deep - 1.8], [77.4, 80], IRON, { shade: false, skip: '-y' })
      kit.box('Taş', [a - 1, b + 1], [0, deep + 1.6], [80, 83.4], MARBLE, {
        soft: 0.35,
        cell: 8,
        scale: 0.0032,
        offset: [0.3, 0.1],
        gloss: 0.02,
      })
      strip(kit, [a + 4, b - 4], 6, 43.8, lamps, { power: 0.07, tone: LINE, step: 30 })
      basin(kit, [mid, 24.5, 83.4])
      tap(kit, mid)
      const top = 83.4
      kit.at([a + 13, 20, top], UP, () => soap(kit))
      kit.at([b - 14, 17, top], UP, () => {
        vase(
          kit,
          5.4,
          15,
          CLAY.map((v) => v * 1.9),
          { neck: 0.42 },
        )
        reeds(kit, 8, 34, [96, 84, 44], 12)
      })
      towels(kit, [b - 17, 35, top])
      basket(kit, [a + 27, 25, 1.1], 17, 26)
      basket(kit, [b - 30, 24, 1.1], 14, 19, false)
    })
    mirror(kit, [mid, 160], lamps)
    // Opal globes on both sides of the mirror.
    for (const s of [-1, 1]) globe(kit, [mid + s * 55, 163], lamps)
  })
  // The hand towel hangs on the side wall, close to the basin.
  on(kit, 'rear', () => {
    const [x, z] = [152, 142]
    kit.at([x, 0, z], OUT, () =>
      kit.lathe(
        'Renk',
        [
          [2.4, 0],
          [2.4, 0.6],
          [0.7, 1],
          [0.7, 4.6],
          [0, 4.8],
        ],
        BRASS,
        { around: 18, gloss: 0.04 },
      ),
    )
    kit.tube(
      'Renk',
      Array.from({ length: 28 }, (_, k) => {
        const q = (k / 28) * 2 * Math.PI
        return [x + 9 * Math.sin(q), 4.2, z - 9 + 9 * Math.cos(q)]
      }),
      0.45,
      BRASS,
      { closed: true, gloss: 0.04, around: 7 },
    )
    drape(kit, [x - 8.4, x + 8.4], 4.2, z - 17.6, [30, 25], LINEN, 3)
  })
}
function basin(kit, at) {
  // An oval bowl standing on the stone, wide along the wall.
  kit.at(
    at,
    [
      [1, 0, 0],
      [0, 0.7, 0],
      [0, 0, 1],
    ],
    () => {
      kit.lathe(
        'Renk',
        [
          [0, 0],
          [15.5, 0],
          [17.5, 0.5],
          [21.5, 3.6],
          [24.4, 7.6],
          [26, 12],
          [26.1, 12.7],
          [25.7, 13],
          [25.1, 12.8],
          [23.6, 9],
          [20.4, 5.4],
          [14, 2.8],
          [6, 1.9],
          [2.4, 1.8],
        ],
        WHITE,
        { around: 44, gloss: 0.02 },
      )
    },
  )
  kit.at([at[0], at[1], at[2] + 1.9], UP, () => {
    kit.lathe(
      'Renk',
      [
        [2.7, 0],
        [2.6, 0.5],
        [1.9, 0.75],
        [0, 0.85],
      ],
      BRASS,
      { around: 20, gloss: 0.05 },
    )
  })
}
function tap(kit, x) {
  const z = 108,
    rose = (at, r, d) =>
      kit.at(at, OUT, () =>
        kit.lathe(
          'Renk',
          [
            [r, 0],
            [r, 0.6],
            [r * 0.86, 0.9],
            [0, d],
          ],
          BRASS,
          { around: 22, gloss: 0.04 },
        ),
      )
  rose([x, 0, z], 2.9, 1)
  kit.tube(
    'Renk',
    [
      [x, 0, z],
      [x, 14, z],
      [x, 19.4, z - 0.4],
      [x, 21.4, z - 2],
      [x, 21.8, z - 4.6],
    ],
    1.15,
    BRASS,
    { around: 14, gloss: 0.04 },
  )
  for (const s of [-1, 1]) {
    rose([x + s * 11, 0, z], 2.9, 1)
    kit.rod('Renk', [x + s * 11, 0.6, z], [x + s * 11, 5.4, z], 1.5, BRASS, { around: 16, gloss: 0.04 })
    kit.rod('Renk', [x + s * 11, 4.4, z - 0.4], [x + s * 11, 4.4, z + 6], 0.55, BRASS, { gloss: 0.04 })
  }
}
function soap(kit) {
  // An oak tray with a bottle of soap and one of cream.
  kit.prism(
    'Meşe',
    rounded(
      [
        [-9.5, -5.6],
        [9.5, -5.6],
        [9.5, 5.6],
        [-9.5, 5.6],
      ],
      2.4,
      5,
    ),
    [0, 1.3],
    WALNUT,
  )
  for (const [x, tint, h] of [
    [-4.2, [64, 22, 5], 13],
    [4.4, [150, 134, 108], 11],
  ])
    kit.at([x, 0, 1.3], UP, () => {
      kit.lathe(
        'Renk',
        [
          [0, 0],
          [3.3, 0],
          [3.5, 0.4],
          [3.5, h - 2.4],
          [2.9, h - 0.8],
          [1.4, h],
          [1.4, h + 1.4],
        ],
        tint,
        { around: 20, gloss: 0.06 },
      )
      kit.lathe(
        'Renk',
        [
          [3.56, h * 0.24],
          [3.56, h * 0.62],
        ],
        [176, 160, 132],
        { around: 9, from: 0.5, to: 2.7 },
      )
      kit.rod('Renk', [0, 0, h + 1.2], [0, 0, h + 3], 1.6, BLACK, { around: 14, gloss: 0.05 })
      kit.rod('Renk', [0, 0, h + 3], [0, 0, h + 5], 0.45, BLACK, { around: 8 })
      kit.tube(
        'Renk',
        [
          [0, -0.8, h + 5.2],
          [0, 2.4, h + 5.2],
          [0, 4, h + 4.4],
        ],
        0.6,
        BLACK,
        { around: 8, gloss: 0.05 },
      )
    })
}
function towels(kit, [x, y, z]) {
  for (const [k, tint] of [LINEN, SAGE, WHITE].entries())
    kit.box(
      'Yün',
      [x - 9 + k * 0.4, x + 9 - k * 0.3],
      [y - 6, y + 6 - k * 0.4],
      [z + k * 2.3, z + k * 2.3 + 2.2],
      tint,
      { soft: 0.9, cell: 5, scale: 0.03 },
    )
}
// Woven baskets below the wash stand, one of them with rolled towels.
function basket(kit, at, r, h, filled = true) {
  kit.at(at, UP, () => {
    const rows = Math.round(h / 2.6)
    for (let k = 0; k < rows; k++)
      kit.lathe(
        'Keten',
        [
          [r - 1 + 1.6 * Math.sin((k / rows) * 2.4), k * 2.6],
          [r + 0.2 + 1.6 * Math.sin((k / rows) * 2.4), k * 2.6 + 1.3],
          [r - 1 + 1.6 * Math.sin((k / rows) * 2.4), k * 2.6 + 2.6],
        ],
        (a, b) => [112, 74, 38].map((v) => v * (((b >> 1) + k) % 2 ? 1 : 0.74)),
        { around: 34, uv: (p, a, b) => [b * 0.3, a] },
      )
    kit.lathe(
      'Renk',
      [
        [r, h - 5],
        [0, h - 5],
      ],
      [18, 11, 6],
      { around: 20 },
    )
    if (!filled) return
    for (const [k, tint] of [WHITE, SAGE, LINEN, WHITE].entries()) {
      const a = k * 1.7 + 0.4,
        d = r * 0.46
      kit.at([Math.cos(a) * d, Math.sin(a) * d, h - 8], UP, () => {
        // The end of a rolled towel shows its windings.
        const wind = []
        for (let q = 0; q <= 8; q++) wind.push([5.6 - q * 0.68, 15.6 + (q % 2) * 0.5])
        kit.lathe(
          'Yün',
          [[5.6, 0], [5.6, 14.8], ...wind],
          (n) => tint.map((v) => v * (n > 1 && n % 2 ? 0.62 : 1)),
          {
            around: 20,
            uv: (p) => [p[0] * 0.03, (p[1] + p[2]) * 0.03],
          },
        )
      })
    }
  })
}
function mirror(kit, [x, z], lamps) {
  const r = 38
  kit.at([x, 0.9, z], OUT, () => {
    // It stands off the wall. The light behind it lies on the tiles as a ring.
    kit.lathe(
      'Renk',
      [
        [r - 6, 1],
        [r - 6, 2],
      ],
      [255, 214, 130],
      { around: 48, gloss: -1 },
    )
    kit.lathe(
      'Renk',
      [
        [r - 8, 0],
        [r - 5, 1.6],
        [r, 2.2],
        [r, 2.2],
        [r, 4.6],
        [r - 0.9, 4.9],
        [r - 0.9, 4.2],
      ],
      BRASS,
      { around: 56, gloss: 0.08 },
    )
    // A picture of the room in the glass: bright plaster above, oak and dusk below.
    const part = kit.part('Renk'),
      rings = 10,
      around = 56,
      shade = ([a, b]) => {
        const v = b / r,
          h = a / r,
          sheen = Math.exp(-(((h * 0.8 + v * 0.6 - 0.25) / 0.16) ** 2)) * 10,
          base = [
            [92, 78, 60],
            [118, 104, 84],
          ],
          t = Math.max(0, Math.min(1, 0.5 + 0.5 * v))
        return base[0].map((c, k) => c + (base[1][k] - c) * t + sheen)
      },
      grid = Array.from({ length: rings + 1 }, (_, i) =>
        Array.from({ length: around + 1 }, (_, k) => {
          const q = (k / around) * 2 * Math.PI,
            d = ((r - 0.9) * i) / rings,
            at = [Math.cos(q) * d, Math.sin(q) * d, 4.3]
          return kit.point(part, at, [0, 0, 1], [0, 0], shade(at), 0)
        }),
      )
    for (let i = 1; i <= rings; i++)
      for (let k = 1; k <= around; k++)
        part.i.push(
          grid[i][k],
          grid[i][k - 1],
          grid[i - 1][k],
          grid[i][k - 1],
          grid[i - 1][k - 1],
          grid[i - 1][k],
        )
  })
  for (let k = 0; k < 14; k++) {
    const q = (k / 14) * 2 * Math.PI
    lamps.push({
      at: kit.place([x + (r + 2) * Math.cos(q), 3.2, z + (r + 2) * Math.sin(q)]),
      tone: LINE,
      power: 0.022,
    })
  }
}
function globe(kit, [x, z], lamps) {
  kit.at([x, 0.9, z], OUT, () =>
    kit.lathe(
      'Renk',
      [
        [4.4, 0],
        [4.4, 1],
        [3.8, 1.4],
        [0.9, 1.6],
        [0.9, 7],
      ],
      BRASS,
      { around: 22, gloss: 0.04 },
    ),
  )
  kit.at([x, 8.4, z], UP, () => {
    kit.lathe(
      'Renk',
      [
        [1, -1.4],
        [3.6, -1],
        [3.8, 1],
        [3, 1.6],
      ],
      BRASS,
      { around: 20, gloss: 0.04 },
    )
    const ball = Array.from({ length: 13 }, (_, k) => {
      const q = (k / 12) * Math.PI
      return [6.4 * Math.sin(q), 7.4 - 6.4 * Math.cos(q)]
    })
    kit.lathe('Renk', ball, (a) => [255, 238 - (a > 9 ? 8 : 0), 204], { around: 24, gloss: -1 })
  })
  lamps.push({ at: kit.place([x, 9.5, z + 7.4]), tone: WARM, power: 0.15 })
}
// Cloth over a bar: `long` are the lengths in front and behind.
function drape(kit, [x0, x1], y, z, [front, behind], tint, seed, d = 1.1) {
  const r = random(seed),
    turn = r() * 6,
    line = []
  for (let k = 0; k <= 6; k++) line.push([y + d, z - front * (1 - k / 6), 1])
  line.push([y + d * 0.7, z + d * 0.8, 0.7], [y, z + d * 1.1, 0], [y - d * 0.7, z + d * 0.8, -0.7])
  for (let k = 0; k <= 5; k++) line.push([y - d, z - (behind * k) / 5, -1])
  const cols = 14
  kit.skin(
    'Yün',
    line.map(([py, pz, way]) =>
      Array.from({ length: cols + 1 }, (_, b) => {
        const u = b / cols,
          hang = Math.min(1, Math.max(0, (z - pz) / 16)),
          fold = 0.75 * hang * Math.sin(u * 15 + turn)
        return [
          (x0 + x1) / 2 + (u - 0.5) * (x1 - x0) * (1 - 0.05 * hang),
          Math.max(0.5, py + way * 0.5 * hang + fold),
          pz,
        ]
      }),
    ),
    (a) => (a === 1 ? tint.map((v) => v * 0.72) : tint),
    {
      out: (_, a) => [0, line[a][2], Math.abs(line[a][2]) < 0.9 ? 1 : 0.02],
      uv: (_, a, b) => [b * 0.06, a * 0.09],
    },
  )
}
// Ladder radiator with warm towels, beside the door.
function warmer(kit) {
  on(kit, 'west', () => {
    const [x0, x1, z0, z1] = [42, 88, 58, 176]
    for (const x of [x0, x1]) {
      kit.rod('Renk', [x, 7.4, z0], [x, 7.4, z1], 1.5, IRON, { around: 14, gloss: 0.05 })
      for (const z of [z0 + 12, z1 - 12])
        kit.rod('Renk', [x, 0, z], [x, 7, z], 0.9, IRON, { around: 10 })
    }
    for (const base of [66, 104, 142])
      for (let k = 0; k < 4; k++)
        kit.rod('Renk', [x0, 7.4, base + k * 7], [x1, 7.4, base + k * 7], 1, IRON, {
          around: 10,
          gloss: 0.05,
        })
    drape(kit, [x0 + 4, x0 + 38], 7.6, 164.2, [50, 34], WHITE, 4, 1.8)
    drape(kit, [x0 + 9, x0 + 41], 7.6, 88.2, [28, 22], SAGE, 8, 1.8)
    kit.rod('Renk', [x1, 7.4, z0], [x1, 7.4, z0 - 5], 1.9, BRASS, { around: 14, gloss: 0.08 })
  })
}
// A linen blind, half drawn up in the window.
function blind(kit) {
  const [x0, x1] = [901.5, 1017.5],
    rows = [
      [936.2, 232.8],
      [936.2, 217],
      [934.8, 208.5],
      [933.2, 205.4],
      [932.6, 207.6],
      [934, 213],
      [933.4, 209],
      [931.8, 203.8],
      [930.8, 202.2],
      [930.6, 204.6],
      [932.4, 210],
    ]
  kit.skin(
    'Keten',
    rows.map(([y, z]) => Array.from({ length: 19 }, (_, b) => [x0 + ((x1 - x0) * b) / 18, y, z])),
    LINEN,
    { out: () => [0, -1, 0.15], uv: (p, a) => [p[0] * 0.014, a * 0.08] },
  )
  kit.box('Meşe', [x0, x1], [934.6, 939], [230.6, 233], OAK, { grain: 'x', shade: false })
}
function picture(kit) {
  on(kit, 'rear', () =>
    kit.at([66, 0, 134], UP, () => {
      const [w, h] = [42, 56],
        e = 1.6
      kit.box('Meşe', [-w / 2, w / 2], [0.4, 2.6], [0, h], WALNUT, { soft: 0.3, cell: 40 })
      kit.box('Renk', [-w / 2 + e, w / 2 - e], [2.6, 2.7], [e, h - e], [176, 162, 138], {
        shade: false,
      })
      kit.face(
        'Orman',
        [
          [-w / 2 + 6, 2.8, 8],
          [w / 2 - 6, 2.8, 8],
          [w / 2 - 6, 2.8, h - 7],
          [-w / 2 + 6, 2.8, h - 7],
        ],
        [0, 1, 0],
        [156, 138, 116],
        {
          uv: ([x, , z]) => [
            0.06 + ((x + w / 2 - 6) / (w - 12)) * 0.44,
            0.08 + ((h - 7 - z) / (h - 15)) * 0.52,
          ],
        },
      )
    }),
  )
}
function mat(kit) {
  // A woven cotton mat in front of the wash stand.
  const [x0, x1, y0, y1] = [968, 1022, 760, 850]
  for (let k = 0; k < 15; k++)
    kit.box(
      'Yün',
      [x0, x1],
      [y0 + k * 6, y0 + k * 6 + 6],
      [1.1, 2.2],
      k % 7 === 2 || k % 7 === 4 ? SAGE : COTTON,
      { cell: 9, skip: '-z', scale: 0.03, shade: false },
    )
  for (const [y, way] of [
    [y0, -1],
    [y1, 1],
  ])
    for (let x = x0 + 1; x < x1; x += 2.6)
      kit.box('Yün', [x, x + 1], way < 0 ? [y - 4, y] : [y, y + 4], [1.1, 1.6], COTTON, {
        shade: false,
        skip: '-z',
      })
}
function ledge(kit) {
  const z = LEDGE + 3
  herb(kit, [1064, 926, z], 7.4, 25, 44)
  kit.at([1040, 926, z], UP, () => candle(kit, 3.8, 7.4))
  // Scent sticks in a small brown bottle.
  kit.at([914, 926, z], UP, () => {
    kit.lathe(
      'Renk',
      [
        [0, 0],
        [3.4, 0],
        [3.6, 0.5],
        [3.6, 6],
        [1.5, 8],
        [1.5, 9.6],
        [1.1, 9.6],
      ],
      [70, 26, 7],
      { around: 20, gloss: 0.07 },
    )
    for (let k = 0; k < 6; k++) {
      const a = k * 1.05 + 0.3
      kit.rod('Renk', [0, 0, 5], [Math.cos(a) * 5.4, Math.sin(a) * 4, 23], 0.17, [120, 84, 48], {
        around: 5,
      })
    }
  })
  kit.at([929, 926, z], UP, () => candle(kit, 3.2, 5.4))
}
// Pedal bin in the corner beside the box.
function bin(kit) {
  kit.at([1060, 893, 1.1], UP, () => {
    kit.lathe(
      'Renk',
      [
        [0, 0],
        [11, 0],
        [11, 0],
        [11, 2],
        [10.4, 2.2],
        [10.4, 25],
        [10.8, 25.2],
        [10.8, 27],
        [9.4, 28.6],
        [5, 29.6],
        [0, 29.9],
      ],
      (a) => (a < 4 ? BLACK : [92, 84, 70]),
      { around: 30, gloss: 0.04 },
    )
    kit.box('Renk', [-14.4, -10], [-3, 3], [1, 2], BLACK, { soft: 0.3, shade: false })
  })
}

export function restroom(kit, lamps) {
  for (const [x, y] of WC_SPOTS)
    lamps.push({ at: [x, y, ROOF - 2], tone: WARM, power: 1.15, dir: [0, 0, -1], beam: 3 })
  floor(kit)
  walls(kit)
  washstand(kit, lamps)
  toilet(kit)
  warmer(kit)
  blind(kit)
  picture(kit)
  mat(kit)
  ledge(kit)
  bin(kit)
}
