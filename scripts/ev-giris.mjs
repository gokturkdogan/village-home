// The cloakroom behind the front door and the garage door, and the hall between stairs and guest
// WC. Nothing stands in front of the mirrors: the console in the hall carries low things only.
// Sizes are plan centimetres.
import { random } from './avlu-sekil.mjs'
import { circle, write } from './avlu-kati.mjs'
import {
  BLACK,
  BRASS,
  CLAY,
  CREAM,
  FRONT,
  IRON,
  OAK,
  WALNUT,
  against,
  board,
  candle,
  pile,
  put,
  slats,
  strip,
  take,
} from './ev-esya.mjs'
import { LINE, WARM } from './ev-isik.mjs'

const UP = [
    [1, 0, 0],
    [0, 1, 0],
    [0, 0, 1],
  ],
  OUT = [
    [1, 0, 0],
    [0, 0, 1],
    [0, 1, 0],
  ],
  WHITE = [186, 168, 142]
// The glass of the mirror: middle and radius.
const MIRROR = { at: [780, 929.4, 158], r: 50 }

// A coat on a hook: shoulders, folds and an open front.
export function coat(kit, [x, y, z], wide, long, tint, seed) {
  const r = random(seed),
    turn = r() * 6
  const rows = Array.from({ length: 12 }, (_, a) => {
    const h = a / 11,
      w = wide * (a === 0 ? 0.16 : 0.74 + 0.3 * h - 0.34 * Math.exp(-h * 14)),
      d = 5 + 5.5 * Math.min(1, h * 3)
    return Array.from({ length: 25 }, (_, b) => {
      const q = (b / 24) * 2 * Math.PI,
        fold = 1 + 0.13 * h * Math.sin(q * 6 + turn + h * 1.5)
      return [x + (Math.cos(q) * w * fold) / 2, y + Math.sin(q) * d * fold, z - h * long]
    })
  })
  kit.skin(
    'Yün',
    rows,
    (a, b) =>
      tint.map((v) => v * (0.62 + 0.38 * Math.abs(Math.sin(((b % 24) / 24) * 6 * Math.PI + turn)))),
    {
      ring: true,
      out: (p, a) => [p[0] - x, p[1] - y, a ? 0 : 1],
      uv: (p) => [p[0] * 0.02, p[2] * 0.02],
    },
  )
  for (const s of [-1, 1])
    kit.tube(
      'Yün',
      [
        [x + s * wide * 0.3, y + 2, z - 9],
        [x + s * wide * 0.5, y + 4, z - 26],
        [x + s * wide * 0.5, y + 6, z - long * 0.72],
      ],
      (k) => [4.6, 5, 4][k],
      tint.map((v) => v * 0.85),
      { around: 10 },
    )
}
export function hook(kit, x, z, y = 0) {
  kit.at([x, y, z], OUT, () =>
    kit.lathe(
      'Renk',
      [
        [2, 0],
        [2, 0.6],
        [0.8, 1],
        [0.8, 4],
        [1.7, 4.4],
        [1.7, 5.6],
        [0, 6],
      ],
      BLACK,
      { around: 14, gloss: 0.08 },
    ),
  )
}
export function basket(kit, at, r, h) {
  kit.at(at, UP, () => {
    const rows = Math.round(h / 3)
    for (let k = 0; k < rows; k++)
      kit.lathe(
        'Keten',
        [
          [r + k * 0.1, k * 3],
          [r + 1.1 + k * 0.1, k * 3 + 1.5],
          [r + 0.1 + k * 0.1, k * 3 + 3],
        ],
        [104 - (k % 2) * 16, 66 - (k % 2) * 10, 34],
        { around: 26, uv: (p, a, c) => [c * 0.3, a] },
      )
    kit.lathe(
      'Renk',
      [
        [r, h - 3],
        [0, h - 3],
      ],
      [20, 11, 6],
      { around: 26 },
    )
  })
}
export function shoes(kit, [x, y, z], tint, turn = 0) {
  kit.turn([x, y, z], turn, () => {
    for (const s of [-6, 6]) {
      const at = (k) => -13 + k * 26
      kit.skin(
        'Renk',
        [0, 0.12, 0.3, 0.5, 0.68, 0.86, 1].map((k) =>
          Array.from({ length: 13 }, (_, b) => {
            const q = (b / 12) * Math.PI,
              w = 4.4 * Math.sin(Math.PI * (0.12 + 0.8 * k)) ** 0.45,
              h = k < 0.35 ? 9.6 - k * 4 : 8.2 - (k - 0.35) * 7.4
            return [s + Math.cos(q) * w, at(k), 1.4 + Math.sin(q) ** 0.7 * h]
          }),
        ),
        tint,
        { out: (p) => [p[0] - s, 0, p[2]], gloss: 0.04 },
      )
      kit.prism(
        'Renk',
        circle(1, 18).map(([a, b]) => [s + a * 4.8, b * 13.6]),
        [0, 1.6],
        WHITE.map((v) => v * 0.7),
      )
    }
  })
}

function mirrorWall(kit, lamps) {
  // Local x 0 is the wall of the guest WC, 211 that of the stairs.
  against(kit, 'front', 885, () => {
    const M = 885 - MIRROR.at[0],
      Z = MIRROR.at[2],
      R = MIRROR.r
    slats(kit, [M - 88, M + 88], 0.8, [0, 262], { tint: FRONT })
    kit.box('Meşe', [M - 90, M + 90], [0, 9], [262, 268], WALNUT, { grain: 'x', soft: 0.4, cell: 30 })
    strip(kit, [M - 86, M + 86], 5, 261.8, lamps, { power: 0.13, tone: LINE, step: 44 })
    // A ring of light behind the glass.
    const ring = (r) =>
      Array.from({ length: 49 }, (_, k) => [
        r * Math.cos((k / 48) * 2 * Math.PI),
        r * Math.sin((k / 48) * 2 * Math.PI),
      ])
    kit.at([M, 0, Z], OUT, () => {
      kit.lathe(
        'Renk',
        [
          [R - 5, 2.5],
          [R - 5, 4.4],
        ],
        IRON,
        { around: 48 },
      )
      kit.lathe(
        'Renk',
        [
          [R - 3.4, 3.4],
          [R - 4.6, 3.4],
        ],
        [255, 214, 140],
        { around: 48, gloss: -1 },
      )
      kit.lathe(
        'Renk',
        [
          [R + 1.4, 4.4],
          [R + 1.4, 6.6],
          [R + 0.4, 7],
          [R - 0.2, 6.6],
          [R - 0.2, 5.4],
        ],
        IRON,
        { around: 64, gloss: 0.1 },
      )
      kit.face(
        'Renk',
        ring(R + 1.2)
          .slice(1)
          .map(([a, b]) => [a, b, 4.4]),
        [0, 0, -1],
        BLACK,
      )
      kit.face(
        'Renk',
        ring(R)
          .slice(1)
          .map(([a, b]) => [a, b, 5.4]),
        [0, 0, 1],
        [92, 95, 92],
        { gloss: 0.03 },
      )
    })
    for (let k = 0; k < 12; k++) {
      const a = (k / 12) * 2 * Math.PI
      lamps.push({
        at: kit.place([M + (R + 5) * Math.cos(a), 6, Z + (R + 5) * Math.sin(a)]),
        tone: LINE,
        power: 0.012,
      })
    }
    // Floating console, slim and low, with two slatted drawers.
    const [a, b] = [M - 66, M + 66],
      [low, high, deep] = [44, 68, 32]
    kit.box('Meşe', [a, b], [2.4, deep], [high - 3, high], OAK, {
      grain: 'x',
      soft: 0.4,
      cell: 18,
      gloss: 0.03,
    })
    kit.box(
      'Meşe',
      [a, b],
      [2.4, deep - 2.6],
      [low, high - 3],
      FRONT.map((v) => v * 0.6),
      { cell: 30, skip: '+z' },
    )
    slats(kit, [a + 0.4, M - 0.5], deep - 2.4, [low + 0.4, high - 3.6], { deep: 1.8 })
    slats(kit, [M + 0.5, b - 0.4], deep - 2.4, [low + 0.4, high - 3.6], { deep: 1.8 })
    strip(kit, [a + 5, b - 5], 16, low - 0.1, lamps, { power: 0.16, tone: LINE, step: 36 })
    // Low things only: a tray with keys, a bowl, two candles and a few books.
    kit.at([M - 48, 17, high], UP, () => {
      kit.lathe(
        'Meşe',
        [
          [0, 0],
          [13, 0],
          [14, 2],
          [13.2, 2],
          [12.4, 0.8],
          [0, 0.8],
        ],
        WALNUT,
        { around: 30, uv: (p) => [p[0] * 0.00719, p[1] * 0.00719] },
      )
      kit.tube(
        'Renk',
        circle(1.7, 14).map(([p, q]) => [p - 3, q + 2, 1.3]),
        0.18,
        BRASS,
        { closed: true, around: 5, gloss: 0.18 },
      )
      for (const [t, l] of [
        [0.4, 5.4],
        [1.2, 5],
        [2.1, 4.6],
      ]) {
        const c = [Math.cos(t), Math.sin(t)]
        kit.tube(
          'Renk',
          [
            [-3 + c[0] * 1.8, 2 + c[1] * 1.8, 1.3],
            [-3 + c[0] * (1.8 + l), 2 + c[1] * (1.8 + l), 1.2],
          ],
          0.4,
          BRASS,
          { around: 5, flat: 0.4, gloss: 0.18 },
        )
      }
      kit.box('Renk', [2, 6], [-6, -1], [0.8, 2.2], BLACK, { soft: 0.5, gloss: 0.06 })
    })
    kit.at([M + 16, 18, high], UP, () => candle(kit, 4.4, 8))
    kit.at([M + 29, 15, high], UP, () => candle(kit, 3.4, 6))
    kit.at([M + 54, 17, high], UP, () => pile(kit, 2, 44))
    basket(kit, [M - 34, 17, 0], 15, 27)
    basket(kit, [M + 34, 17, 0], 15, 27)
    // A lamp on each side of the glass.
    for (const s of [-1, 1]) {
      const x = M + s * 74
      kit.box('Renk', [x - 2.6, x + 2.6], [2, 4], [Z - 12, Z + 12], BLACK, { soft: 0.4, gloss: 0.06 })
      kit.rod('Renk', [x, 4, Z], [x, 9, Z], 0.8, BLACK, { around: 8 })
      kit.at([x, 10.6, Z], UP, () => {
        kit.lathe(
          'Renk',
          [
            [0, -15],
            [3.4, -15],
            [3.4, -13],
            [0, -13],
          ],
          BLACK,
          { around: 18 },
        )
        kit.lathe(
          'Renk',
          [
            [2.9, -13],
            [2.9, 13],
          ],
          [255, 226, 168],
          { around: 18, gloss: -1 },
        )
        kit.lathe(
          'Renk',
          [
            [0, 13],
            [3.4, 13],
            [3.4, 15],
            [0, 15],
          ],
          BLACK,
          { around: 18 },
        )
      })
      lamps.push({ at: kit.place([x, 16, Z]), tone: WARM, power: 0.14 })
    }
  })
  // A slim tall plant in the corner beside the mirror.
  kit.at([867, 914, 0], UP, () => {
    kit.lathe(
      'Renk',
      [
        [0, 0],
        [12, 0],
        [15, 4],
        [16, 30],
        [15, 30],
        [14.6, 27],
        [0, 27],
      ],
      CLAY.map((v) => v * 1.3),
      { around: 28, gloss: 0.04 },
    )
    const r = random(77)
    for (let k = 0; k < 17; k++) {
      const a = r() * 6.28,
        lean = 3 + 7 * r(),
        h = 52 + 52 * r(),
        c = [Math.cos(a), Math.sin(a)],
        s = [-c[1], c[0]],
        w = 3 + 1.4 * r(),
        tint = [14 + 12 * r(), 30 + 18 * r(), 10]
      const spine = (t) => [c[0] * (4 + lean * t * t), c[1] * (4 + lean * t * t), 26 + h * t]
      kit.skin(
        'Renk',
        [0, 0.2, 0.45, 0.7, 0.88, 1].map((t, q) => {
          const p = spine(t),
            half = w * [0.6, 0.95, 1, 0.8, 0.45, 0.04][q]
          return [-1, 0, 1].map((m) => [
            p[0] + s[0] * half * m - c[0] * (m ? 0 : 0.9),
            p[1] + s[1] * half * m - c[1] * (m ? 0 : 0.9),
            p[2],
          ])
        }),
        (q, m) => tint.map((v, n) => v * (m === 1 ? 0.8 : 1.5) + (m === 1 ? 0 : n < 2 ? 10 : 0)),
        { out: () => [c[0], c[1], 0.4] },
      )
    }
  })
}
function umbrellas(kit, at) {
  kit.at(at, UP, () => {
    kit.lathe(
      'Renk',
      [
        [0, 0],
        [9, 0],
        [9.6, 1],
        [9.6, 44],
        [9, 44],
        [8.8, 2],
        [0, 2],
      ],
      IRON,
      { around: 24, gloss: 0.05 },
    )
    for (const [x, y, tint, h] of [
      [-3, 1, [40, 6, 4], 78],
      [3.4, -2, [8, 12, 18], 82],
    ]) {
      kit.at([x, y, 0], UP, () => {
        kit.lathe(
          'Renk',
          [
            [0, 4],
            [0.6, 6],
            [2.6, 58],
            [1.4, 62],
            [0.5, 63],
          ],
          (a, b) => tint.map((v) => v * (b % 2 ? 0.7 : 1.2)),
          { around: 12 },
        )
        kit.tube(
          'Meşe',
          [
            [0, 0, 62],
            [0, 0, h - 4],
            [1.4, 0, h],
            [4.4, 0, h + 1],
            [6.4, 0, h - 2],
            [6.6, 0, h - 5],
          ],
          0.85,
          OAK,
          { around: 8 },
        )
      })
    }
  })
}

// The wardrobe along the stairs: closed cupboards at both ends, in the middle an open bay with
// hooks, a seat and drawers for the coats of the day.
function wardrobe(kit, lamps) {
  against(kit, 'stairs', 628.2, () => {
    const [L, D, H] = [306, 56, 262],
      [a, b] = [99, 207]
    for (const x of [
      [0, 2.6],
      [a, a + 2.6],
      [b - 2.6, b],
      [L - 2.6, L],
    ])
      kit.box('Meşe', x, [0, D], [0, H], FRONT, { cell: 28, soft: 0.3 })
    kit.box(
      'Meşe',
      [-0.1, L + 0.4],
      [0, D + 1],
      [H, H + 5],
      WALNUT.map((v) => v * 0.9),
      { grain: 'x', soft: 0.4, cell: 40 },
    )
    const [p, q] = [a + 2.6, b - 2.6],
      M = (p + q) / 2
    slats(kit, [p, q], 0.8, [47, 206], { tint: OAK })
    for (const z of [
      [206, 209],
      [238, 240.4],
    ])
      kit.box('Meşe', [p, q], [0, D - 1], z, FRONT, { grain: 'x', cell: 18 })
    strip(kit, [p + 3, q - 3], 4, 205.8, lamps, { power: 0.24, tone: LINE, step: 24 })
    kit.box('Meşe', [p, q], [0, D], [40, 43.4], OAK, { grain: 'x', soft: 0.4, cell: 16 })
    kit.box(
      'Yün',
      [p + 1.4, q - 1.4],
      [3, D - 1],
      [43.4, 48],
      CREAM.map((v) => v * 1.2),
      { soft: 1.4, cell: 12, scale: 0.012 },
    )
    kit.box(
      'Meşe',
      [p, q],
      [0, D - 3],
      [6, 40],
      FRONT.map((v) => v * 0.4),
      { cell: 30 },
    )
    for (const [x0, x1, seed] of [
      [p, M, 31],
      [M, q, 32],
    ])
      board(kit, [x0, x1], D - 3, [6, 40], {
        seed,
        grain: 'x',
        pull: { x: (x0 + x1) / 2, z: 33, long: 20, flat: true },
      })
    for (let k = 0; k < 5; k++) hook(kit, p + 11 + k * 20, 172, 2.4)
    coat(kit, [p + 12, 13, 170], 27, 96, [70, 40, 20], 3)
    coat(kit, [p + 51, 13, 170], 27, 84, [22, 30, 42], 11)
    coat(kit, [p + 91, 13, 170], 25, 78, [26, 34, 24], 5)
    kit.at([p + 24, 26, 209], UP, () => {
      kit.lathe(
        'Keten',
        [
          [0, 0],
          [17, 0],
          [17.4, 0.8],
          [9.4, 1.6],
          [9, 9],
          [6.6, 11.4],
          [0, 11],
        ],
        [124, 84, 46],
        { around: 28, uv: (v) => [v[0] * 0.03, v[1] * 0.03] },
      )
      kit.lathe(
        'Renk',
        [
          [9.6, 1.6],
          [9.4, 4.4],
        ],
        [40, 12, 6],
        { around: 28 },
      )
    })
    basket(kit, [p + 78, 28, 209], 14, 21)
    // Tall doors with their upper cupboards.
    for (const [x0, x1, seed] of [
      [2.6, a, 33],
      [b, L - 2.6, 43],
    ]) {
      kit.box('Renk', [x0, x1], [0, D - 6], [0, 7], BLACK, { skip: '-y' })
      kit.box(
        'Meşe',
        [x0, x1],
        [0, D - 1],
        [7, H],
        FRONT.map((v) => v * 0.4),
        { cell: 60, skip: '-y' },
      )
      const m = (x0 + x1) / 2
      for (const [c, d, s] of [
        [x0, m, 1],
        [m, x1, -1],
      ]) {
        board(kit, [c, d], D - 1, [7, 208], {
          seed: seed + s,
          pull: { x: m - s * 5, z: 108, long: 46 },
        })
        board(kit, [c, d], D - 1, [208.6, H], { seed: seed + 3 + s })
      }
    }
  })
}
// Low cupboard whose fronts tilt out, two rows of shoes behind each.
function shoeCupboard(kit, lamps) {
  against(kit, 'cloakroom', -78, () => {
    const [L, D, H] = [268, 31, 104],
      count = 4
    kit.box('Renk', [1, L - 1], [0, D - 5], [0, 7], BLACK, { skip: '-y' })
    for (const x of [
      [0, 2.4],
      [L - 2.4, L],
    ])
      kit.box('Meşe', x, [0, D], [0, H], FRONT, { cell: 24, soft: 0.3 })
    kit.box(
      'Meşe',
      [2.4, L - 2.4],
      [0, D - 1],
      [7, H],
      FRONT.map((v) => v * 0.4),
      { cell: 60, skip: '-y' },
    )
    kit.box('Meşe', [-0.6, L + 0.6], [0, D + 2.4], [H, H + 3.2], OAK, {
      grain: 'x',
      soft: 0.4,
      cell: 20,
      gloss: 0.03,
    })
    const w = (L - 4.8) / count
    for (let k = 0; k < count; k++)
      for (const [row, z] of [
        [0, [7, 55]],
        [1, [55.6, 103.6]],
      ])
        board(kit, [2.4 + k * w, 2.4 + (k + 1) * w], D - 1, z, {
          seed: 80 + k * 2 + row,
          grain: 'x',
          pull: { x: 2.4 + (k + 0.5) * w, z: z[1] - 6, long: 22, flat: true },
        })
    const top = H + 3.2,
      on = (x, y, draw) => kit.at([x, y, top], UP, draw)
    // A tray for keys, a lamp, books and a basket for gloves.
    on(44, 17, () => {
      kit.lathe(
        'Keten',
        [
          [0, 0],
          [7, 0],
          [8.6, 5],
          [8, 11],
          [3, 16],
          [1.2, 17],
          [1.2, 24],
        ],
        CLAY.map((v) => v * 1.7),
        { around: 24, uv: (v, m, n) => [n * 0.1, v[2] * 0.03] },
      )
      kit.lathe(
        'Keten',
        [
          [12.4, 21],
          [9, 38],
        ],
        [255, 208, 138],
        { around: 26, gloss: -1, uv: (v, m, n) => [n * 0.14, v[2] * 0.03] },
      )
    })
    lamps.push({ at: kit.place([44, 17, top + 20]), tone: WARM, power: 0.1 })
    lamps.push({ at: kit.place([44, 17, top + 42]), tone: WARM, power: 0.14, dir: [0, 0, 1] })
    on(86, 16, () => pile(kit, 3, 61))
    on(134, 17, () => {
      kit.lathe(
        'Meşe',
        [
          [0, 0],
          [12, 0],
          [13, 2],
          [12.2, 2],
          [11.4, 0.8],
          [0, 0.8],
        ],
        WALNUT,
        { around: 30, uv: (v) => [v[0] * 0.00719, v[1] * 0.00719] },
      )
      kit.box('Renk', [-5, -1], [-3, 4], [0.8, 2.2], BLACK, { soft: 0.5, gloss: 0.06 })
      kit.tube(
        'Renk',
        circle(1.7, 14).map(([v, n]) => [v + 4, n, 1.3]),
        0.18,
        BRASS,
        { closed: true, around: 5, gloss: 0.18 },
      )
    })
    basket(kit, [226, 17, top], 13, 18)
    kit.at([134, 0, 138], UP, () => art(kit, 'Manzara', 74, 52))
    kit.at([54, 0, 146], UP, () => art(kit, 'Orman', 46, 40))
    kit.at([214, 0, 146], UP, () => art(kit, 'Orman', 46, 40, 0.24))
  })
}
// A picture on a wall, in a narrow frame with a light mount. `shift` shows another part of it.
function art(kit, picture, w, h, shift = 0) {
  kit.box('Meşe', [-w / 2, w / 2], [0.2, 3], [0, h], WALNUT, { soft: 0.3, skip: '-y', cell: 40 })
  const e = Math.min(w, h) * 0.12
  kit.box('Renk', [-w / 2 + 1.6, w / 2 - 1.6], [3, 3.1], [1.6, h - 1.6], WHITE, {
    skip: '-y',
    shade: false,
  })
  const [a, b, c, d] = [-w / 2 + e, w / 2 - e, e, h - e],
    // The lower part of the forest picture shows a lamp in front of it.
    [u0, u1, v0, v1] = picture === 'Orman' ? [0.04 + shift, 0.7 + shift, 0.1, 0.62] : [0, 1, 0.1, 0.9]
  kit.face(
    picture,
    [
      [a, 3.2, c],
      [b, 3.2, c],
      [b, 3.2, d],
      [a, 3.2, d],
    ],
    [0, 1, 0],
    [150, 130, 110],
    { uv: ([x, , z]) => [u0 + ((x - a) / (b - a)) * (u1 - u0), v0 + ((d - z) / (d - c)) * (v1 - v0)] },
  )
}
// A mirror from the floor to above the head, on the free wall between window and front door.
function tallMirror(kit, lamps) {
  against(kit, 'front', 156, () => {
    const [w, z0, z1] = [31, 14, 196]
    kit.box('Renk', [-w - 1.6, w + 1.6], [1.4, 4.4], [z0 - 1.6, z1 + 1.6], IRON, {
      soft: 0.5,
      gloss: 0.1,
      cell: 40,
    })
    kit.box('Renk', [-w, w], [4.4, 4.6], [z0, z1], [92, 95, 92], {
      skip: '-y',
      shade: false,
      gloss: 0.03,
      cell: 30,
    })
    strip(kit, [-w, w], 3, z1 + 1.7, lamps, { power: 0.07, tone: LINE, step: 32, dir: [0, 0, 1] })
  })
}
// The frame of the glass door to the living area, as wide as those of the other doors.
function doorway(kit) {
  const [a, b] = [221, 321],
    [y0, y1, high] = [614, 628, 228],
    side = { cell: 30, soft: 0.25, shade: false }
  for (const x of [
    [a, a + 4],
    [b - 4, b],
  ])
    kit.box('Meşe', x, [y0 - 1, y1 + 1], [0, high - 4], OAK, side)
  kit.box('Meşe', [a, b], [y0 - 1, y1 + 1], [high - 4, high], OAK, { ...side, grain: 'x' })
  for (const y of [
    [y0 - 2, y0],
    [y1, y1 + 2],
  ]) {
    for (const x of [
      [a - 6, a + 2],
      [b - 2, b + 6],
    ])
      kit.box('Meşe', x, y, [0, high + 5], OAK, side)
    kit.box('Meşe', [a + 2, b - 2], y, [high - 3, high + 5], OAK, { ...side, grain: 'x' })
  }
}

function cloakroom(kit, made, old, lamps) {
  wardrobe(kit, lamps)
  shoeCupboard(kit, lamps)
  tallMirror(kit, lamps)
  doorway(kit)
  umbrellas(kit, [357, 917, 0])
  // The old bench under the window, with its shoes.
  put(made, take(old, [28, 208, 775, 830, -2, 60], [0, 0, 0]), [-100, 105, 0])
  // Two hooks between bench and garage door for the bag and the hat of the garden.
  against(kit, 'west', 878, () => {
    const L = 58
    kit.box('Meşe', [0, L], [0, 2], [160, 172], OAK, { grain: 'x', soft: 0.4, cell: 22 })
    for (const x of [15, 43]) hook(kit, x, 166, 2)
    coat(kit, [15, 12, 164], 24, 70, [96, 40, 12], 12)
    kit.at([43, 10, 117], UP, () => {
      kit.box('Keten', [-13, 13], [-6, 7], [0, 30], [80, 66, 38], { soft: 2.4, cell: 10 })
      for (const s of [-8, 8])
        kit.tube(
          'Keten',
          [
            [s, 1, 29],
            [s * 0.7, -3, 42],
            [0, -5, 48],
          ],
          0.9,
          [60, 42, 20],
          { around: 7 },
        )
    })
  })
  // Below them a tray for wet shoes.
  kit.box('Renk', [-78, -44], [820, 878], [0, 1], IRON, { soft: 0.3, gloss: 0.05, skip: '-z' })
  shoes(kit, [-61, 835, 1], [60, 22, 8], 90)
  shoes(kit, [-61, 862, 1], [20, 30, 16], 90)
  mat(kit, [-46, 757], 90, 52, 90)
  mat(kit, [271, 896], 100, 54, 0, 'DAĞ EVİ')
}
// On the kitchen side of the new wall: the broom cupboard ends the row of tall cupboards.
function kitchenSide(kit) {
  against(kit, 'west', 613.4, () => {
    const [L, D, H] = [96.6, 60, 266]
    kit.box('Renk', [0, L], [0, D - 6], [0, 9], BLACK, { skip: '-y' })
    kit.box(
      'Meşe',
      [0, L],
      [0, D - 1],
      [9, H],
      FRONT.map((v) => v * 0.6),
      { cell: 26, skip: '-y' },
    )
    for (const [x0, x1, s] of [
      [0, L / 2, 1],
      [L / 2, L, -1],
    ]) {
      board(kit, [x0, x1], D - 1, [9, 208], {
        seed: 70 + s,
        pull: { x: L / 2 - s * 5, z: 108, long: 40 },
      })
      board(kit, [x0, x1], D - 1, [208.6, H], { seed: 73 + s })
    }
  })
  against(kit, 'kitchen', 98, () => kit.at([0, 0, 112], UP, () => art(kit, 'Orman', 118, 84)))
}
// Coir mat with a dark border.
function mat(kit, [x, y], long, wide, turn, text) {
  kit.turn([x, y, 0], turn, () => {
    kit.box('Keten', [-long / 2, long / 2], [-wide / 2, wide / 2], [0, 1.6], [84, 52, 26], {
      cell: 14,
      skip: '-z',
      scale: 0.04,
      soft: 0.3,
      shade: false,
    })
    const e = 4
    for (const [a, b] of [
      [
        [-long / 2 + e, long / 2 - e],
        [-wide / 2 + e, -wide / 2 + e + 1.6],
      ],
      [
        [-long / 2 + e, long / 2 - e],
        [wide / 2 - e - 1.6, wide / 2 - e],
      ],
      [
        [-long / 2 + e, -long / 2 + e + 1.6],
        [-wide / 2 + e, wide / 2 - e],
      ],
      [
        [long / 2 - e - 1.6, long / 2 - e],
        [-wide / 2 + e, wide / 2 - e],
      ],
    ])
      kit.box('Keten', a, b, [1.6, 1.75], [20, 10, 5], { shade: false, skip: '-z', scale: 0.04 })
    if (text)
      kit.at(
        [0, 0, 1.7],
        [
          [1, 0, 0],
          [0, -1, 0],
          [0, 0, 1],
        ],
        () => kit.at([0, -7.5, 0], UP, () => write(kit, text, 15, 2.5, [20, 10, 5])),
      )
  })
}

export function entrance(kit, made, before, lamps) {
  const old = before.hall
  mirrorWall(kit, lamps)
  cloakroom(kit, made, old, lamps)
  kitchenSide(kit)
  put(made, take(old, [500, 670, 555, 785, -2, 3], [583, 669.5, 0]), [780, 756, 0])
  put(made, take(old, [560, 615, 665, 720, 100, 290], [587, 692, 0]), [780, 756, 0])
  lamps.push({ at: [780, 756, 190], tone: WARM, power: 0.42 })
}
