// The wooden outdoor lounge around the fire: two sofas, two deep armchairs, the tables between
// them and what lies on them. x and y count from the middle of the fire, see avlu-ates.mjs.
// `t` draws large faces with their own light, `small` shares measurements.
import { SCALE, mix, paint } from './avlu-sekil.mjs'
import { lerp } from './avlu-kati.mjs'
import { AMBER, CANDLE } from './avlu-sauna-isik.mjs'
import { BLACK, LED } from './avlu-sauna.mjs'

export const TEAK = [176, 104, 48],
  CREAM = paint(231, 222, 203),
  RUST = paint(178, 84, 44),
  OLIVE = paint(116, 120, 74),
  SAND = paint(196, 168, 126),
  // One woven diamond of the rug picture: its middle and its size.
  DIAMOND = [0.6375, 0.372, 0.46, 0.25]
const DARK = [22, 12, 6],
  CHROME = paint(188, 190, 192),
  TURN = 2 * Math.PI,
  WEAVE = 0.013,
  AXES = [
    [1, 0, 0],
    [0, 1, 0],
    [0, 0, 1],
  ]

// A seat or back cushion with round edges, a seam around its middle and a soft crown. It lies in
// local x and y, its middle at the origin.
export function cushion(kit, [wide, deep, high], tint, { crown = 2.4, round = 5, seed = 0 } = {}) {
  const half = high / 2,
    outline = (inset, scale = 1) => {
      const [a, b] = [wide / 2 - inset, deep / 2 - inset],
        r = Math.max(1.5, 9 - inset),
        points = []
      for (const [sx, sy, from] of [
        [1, 1, 0],
        [-1, 1, 1],
        [-1, -1, 2],
        [1, -1, 3],
      ]) {
        for (let k = 0; k <= 3; k++) {
          const q = ((from + k / 3) * Math.PI) / 2
          points.push([sx * (a - r) + r * Math.cos(q), sy * (b - r) + r * Math.sin(q)])
        }
        // Points along the side after this corner, for the light.
        const [p, q] =
          sx * sy > 0
            ? [
                [sx * (a - r), sy * b],
                [-sx * (a - r), sy * b],
              ]
            : [
                [sx * a, sy * (b - r)],
                [sx * a, -sy * (b - r)],
              ]
        for (const k of [0.25, 0.5, 0.75]) points.push(lerp(p, q, k))
      }
      points.push(points[0])
      return points.map(([x, y]) => [x * scale, y * scale])
    },
    rows = [],
    seams = []
  const row = (inset, z, scale, seam) => {
    rows.push(
      outline(inset, scale).map(([x, y]) => [
        x,
        y,
        z + (z > 0 && scale ? 0.35 * Math.sin(x * 0.21 + seed) * Math.cos(y * 0.17 + seed * 2) : 0),
      ]),
    )
    seams.push(seam)
  }
  const arc = (k) => [round * (1 - Math.cos((k * Math.PI) / 2)), round * Math.sin((k * Math.PI) / 2)]
  row(round, -half, 0)
  row(round, -half, 0.7)
  for (const k of [1, 0.5, 0.15]) row(arc(k)[0], -half + round - arc(k)[1], 1)
  row(0, -0.9, 1)
  row(-0.7, -0.6, 1, 1)
  row(-0.7, 0.6, 1, 1)
  row(0, 0.9, 1)
  for (const k of [0.15, 0.5, 0.8, 1]) row(arc(k)[0], half - round + arc(k)[1], 1)
  for (const k of [0.86, 0.62, 0.32, 0]) row(round, half + crown * (1 - k * k), k)
  kit.skin('Keten', rows, (a) => (seams[a] ? tint.map((v) => v * 0.84) : tint), {
    ring: true,
    out: ([x, y, z], a) =>
      a < 2 ? [0, 0, -1] : a > 12 ? [0, 0, 1] : [x / wide, y / deep, (z / high) * 0.8],
    uv: ([x, y, z]) => [(x + z) * WEAVE + seed * 0.37, (y + z) * WEAVE + seed * 0.21],
  })
}

// A throw pillow. It stands in local x and z, its face toward local y. `kilim` takes one woven
// diamond of the rug in the house.
export function pillow(kit, [wide, high, thick], tint, { kilim = null, seed = 0 } = {}) {
  const n = 12,
    grid = Array.from({ length: n + 1 }, (_, k) => Math.sin((k / n - 0.5) * Math.PI))
  for (const way of [1, -1])
    kit.skin(
      kilim && way > 0 ? 'Kilim' : 'Yün',
      grid.map((v) =>
        grid.map((u) => {
          const puff = Math.max(0, (1 - u * u) * (1 - v * v)) ** 0.42
          return [
            (wide / 2) * u * (1 - 0.07 * (1 - v * v)),
            way * (thick / 2) * puff * (1 + 0.05 * Math.sin(u * 5 + v * 3 + seed)),
            (high / 2) * v * (1 - 0.07 * (1 - u * u)),
          ]
        }),
      ),
      (a, b) => {
        const rim = a === 0 || b === 0 || a === n || b === n
        return tint.map((v) => v * (rim ? 0.6 : 1))
      },
      {
        out: () => [0, way, 0],
        uv: ([x, , z]) =>
          kilim && way > 0
            ? [kilim[0] + (x / wide) * kilim[2], kilim[1] - (z / high) * kilim[3]]
            : [x * WEAVE + seed, z * WEAVE],
      },
    )
}

// A sofa of `seats` places. Local x runs along it, +y is the open side toward the fire. Posts,
// rails and broad arms are solid wood, the back is made of upright slats.
const DEPTH = 86,
  SEAT = 27, // upper side of the frame
  ARM = 57,
  WIDE = 13
function sofa(t, small, at, degrees, seats, place) {
  const { kit } = t,
    half = (seats * place) / 2,
    end = half + WIDE,
    [rear, open] = [-DEPTH / 2, DEPTH / 2]
  const both = (draw) => kit.turn(at, degrees, () => small.kit.turn(at, degrees, draw))
  both(() => {
    const wood = (x, y, z, grain, options) =>
      t.board(x, y, z, TEAK, grain, { cell: 16, soft: 0.7, shade: false, spread: 0.2, ...options })
    for (const way of [-1, 1]) {
      const side = (a, b) => [way * a, way * b].sort((p, q) => p - q)
      for (const y of [
        [rear, rear + 7.5],
        [open - 9, open - 1.5],
      ])
        wood(side(half + 2, end - 2), y, [0, ARM - 4], 'z')
      // Rails below the arm, and the arm itself: two boards with a joint.
      for (const z of [
        [16, SEAT],
        [32, 39],
        [43, 50],
      ])
        wood(side(half + 4.5, end - 4.5), [rear + 7, open - 8.6], z, 'y')
      wood(side(half - 0.5, half + WIDE / 2 - 0.2), [rear - 1, open + 1], [ARM - 4, ARM], 'y')
      wood(side(half + WIDE / 2 + 0.2, end + 0.8), [rear - 1, open + 1], [ARM - 4, ARM], 'y')
      t.block(side(half + 2, end), [rear, open], [15, ARM])
    }
    // The frame of the seat, with the light line of the sauna below its front board.
    wood([-half - 3, half + 3], [open - 7, open - 3], [14, SEAT], 'x')
    wood([-half - 3, half + 3], [rear + 2, rear + 6], [14, SEAT], 'x')
    for (let k = 0; k < 7; k++)
      wood(
        [-half - 2, half + 2],
        [rear + 9 + k * 9.6, rear + 16.4 + k * 9.6],
        [SEAT - 5, SEAT - 2.6],
        'x',
        {
          soft: 0,
          cell: 40,
        },
      )
    kit.box('Renk', [-half, half], [open - 9, open - 7.4], [15, 16.4], LED, {
      cell: 400,
      gloss: -1,
      shade: false,
    })
    for (let x = -half + 9; x < half; x += 18) t.lamp([x, open - 6, 13], [0, 0.35, -0.94], AMBER, 62)
    t.block([-half, half], [rear + 2, open - 4], [15, SEAT + 13])
    // The back leans a little.
    const lean = 0.17,
      tilt = [
        [1, 0, 0],
        [0, Math.cos(lean), Math.sin(lean)],
        [0, -Math.sin(lean), Math.cos(lean)],
      ]
    kit.at([0, rear + 9, SEAT - 4], tilt, () => {
      const slats = Math.round((2 * half) / 11.4),
        step = (2 * half) / slats
      for (let k = 0; k < slats; k++)
        wood([-half + (k + 0.16) * step, -half + (k + 0.84) * step], [-1.2, 1.2], [2, 50], 'z', {
          soft: 0.4,
        })
      wood([-half - 1.5, half + 1.5], [-2.6, 2.6], [48, 55], 'x')
      wood([-half - 1.5, half + 1.5], [-2, 2], [0, 5], 'x')
      t.block([-half, half], [-2, 2], [0, 54])
    })
    // Cushions, one of each for every place.
    for (let k = 0; k < seats; k++) {
      const x = -half + (k + 0.5) * place,
        seed = t.rand() * 9
      kit.at([x, rear + 47, SEAT + 6.2], AXES, () =>
        cushion(kit, [place - 0.8, 71, 14], t.tone(CREAM, 0.05), { seed }),
      )
      const back = 0.24
      kit.at(
        [x, rear + 21, SEAT + 34],
        [
          [1, 0, 0],
          [0, Math.sin(back), Math.cos(back)],
          [0, Math.cos(back), -Math.sin(back)],
        ],
        () =>
          cushion(kit, [place - 2, 44, 15], t.tone(CREAM, 0.05), {
            crown: 3.6,
            round: 6,
            seed: seed + 4,
          }),
      )
    }
  })
  // Things on the seat: x along the sofa, y from its back, turned and leaning.
  return (x, y, spin, lean, draw, z = 0) =>
    both(() =>
      small.kit.turn([x, rear + y, SEAT + 13 + z], spin, () =>
        small.kit.at(
          [0, 0, 0],
          [
            [1, 0, 0],
            [0, Math.cos(lean), Math.sin(lean)],
            [0, -Math.sin(lean), Math.cos(lean)],
          ],
          draw,
        ),
      ),
    )
}

// A woven throw over an arm: down the inside to the seat, over the arm and down the outside.
function throwOver(kit, x, tint, stripe) {
  const line = [
      [-24, 42],
      [-17, 43.2],
      [-9, 43.4],
      [-3.4, 44.4],
      [-1.8, 48],
      [-1.4, 54],
      [-0.4, ARM + 1],
      [2, ARM + 1.6],
      [WIDE / 2, ARM + 1.5],
      [WIDE - 1, ARM + 1.6],
      [WIDE + 1.8, ARM + 0.6],
      [WIDE + 2.4, 50],
      [WIDE + 2.7, 41],
      [WIDE + 3.1, 32],
      [WIDE + 3.2, 28],
      [WIDE + 3.4, 24],
    ],
    n = 18,
    fold = (a, k) => 0.55 * Math.sin(k * 1.15 + a * 0.18) * (a > 9 ? 1.5 : 0.6)
  kit.skin(
    'Yün',
    line.map(([d, z], a) =>
      Array.from({ length: n + 1 }, (_, k) => [
        x + d + (a > 9 ? 0.9 + fold(a, k) : 0),
        -18 + k * 2.5 + 0.8 * Math.sin(a * 0.6),
        z + (a > 9 ? 0 : 0.5 + Math.abs(fold(a, k))),
      ]),
    ),
    (a, b) => (b % 6 === 1 || a === 14 || a === 2 ? stripe : tint),
    {
      out: (_, a) => (a > 9 ? [1, 0, 0.1] : a > 3 && a < 6 ? [-1, 0, 0.2] : [0, 0, 1]),
      uv: ([, y], a) => [y * WEAVE, a * 0.07],
    },
  )
  for (let k = 0; k < 24; k++) {
    const y = -17 + k * 1.9
    kit.rod(
      'Renk',
      [x + WIDE + 3.6 + 0.8 * Math.sin(k), y, 24.4],
      [x + WIDE + 3.8 + 0.8 * Math.sin(k + 0.5), y + 0.5 * Math.sin(k * 2.1), 18.6],
      0.34,
      tint.map((v) => v * 0.9),
      { around: 4 },
    )
  }
}

// A log stood on end as a side table: bark outside, growth rings on top.
function stump(t, [x, y], r, high) {
  const { kit } = t,
    n = 26,
    wave = (b) =>
      1 + 0.045 * Math.sin((b / n) * TURN * 3 + x) + 0.03 * Math.sin((b / n) * TURN * 7 + y),
    ring = (q, z) =>
      Array.from({ length: n + 1 }, (_, b) => {
        const a = (b / n) * TURN
        return [q * wave(b % n) * Math.cos(a), q * wave(b % n) * Math.sin(a), z]
      })
  kit.at([x, y, 0], AXES, () => {
    kit.skin(
      'Meşe',
      [
        ring(r * 1.05, 0),
        ring(r, 5),
        ring(r * 0.985, high * 0.6),
        ring(r, high - 1.4),
        ring(r - 1.4, high),
      ],
      (a, b) => [70, 40, 22].map((v) => v * ((b * 5) % 7 < 2 ? 0.55 : 0.9 + 0.2 * Math.sin(b * 2.4))),
      {
        ring: true,
        out: ([p, q]) => [p, q, 0],
        uv: ([, , z], a, b) => [z * SCALE.Meşe * 1.6, b * 0.09],
      },
    )
    const rings = [1, 0.9, 0.86, 0.74, 0.7, 0.56, 0.52, 0.38, 0.33, 0.18, 0]
    kit.skin(
      'Meşe',
      rings.map((q) => ring((r - 1.4) * q, high)),
      (a) => [196, 128, 68].map((v) => v * (a % 2 ? 0.74 : 1) * (a > 8 ? 0.8 : 1)),
      { ring: true, out: () => [0, 0, 1], uv: ([p, q]) => [p * SCALE.Meşe, q * SCALE.Meşe] },
    )
    t.block([-r * 0.75, r * 0.75], [-r * 0.75, r * 0.75], [0, high - 0.5])
  })
}

// A square table of the same wood fills the corner between the sofas.
function table(t, [x, y], half, high) {
  const { kit } = t
  kit.at([x, y, 0], AXES, () => {
    const wood = (a, b, z, grain, tint = TEAK) =>
      t.board(a, b, z, tint, grain, { cell: 14, soft: 0.6, shade: false, spread: 0.22 })
    for (const a of [-1, 1])
      for (const b of [-1, 1])
        wood(
          [a * (half - 5) - 3.6, a * (half - 5) + 3.6],
          [b * (half - 5) - 3.6, b * (half - 5) + 3.6],
          [0, high - 4],
          'z',
        )
    for (const e of [-1, 1]) {
      const rail = [e * (half - 5) - 1.6, e * (half - 5) + 1.6]
      wood([-half + 6, half - 6], rail, [high - 12, high - 4], 'x')
      wood(rail, [-half + 6, half - 6], [high - 12, high - 4], 'y')
    }
    const count = Math.round((2 * half) / 10.6),
      step = (2 * half) / count
    for (let k = 0; k < count; k++)
      wood(
        [-half + k * step + 0.25, -half + (k + 1) * step - 0.25],
        [-half, half],
        [high - 4, high],
        'y',
      )
    t.block([-half, half], [-half, half], [high - 5, high - 0.4])
  })
}

// Tea for four: the double pot, narrow-waisted glasses on their saucers, a bowl of sugar.
function tea(small, at, spin) {
  const k = small.kit
  k.turn(at, spin, () => {
    const metal = { around: 24, gloss: 0.3 }
    k.lathe(
      'Renk',
      [
        [0, 0.3],
        [25, 0.3],
        [27, 0.9],
        [27.6, 2.4],
        [27, 2.4],
        [25, 1],
        [0, 1],
      ],
      paint(150, 92, 56),
      { around: 32, gloss: 0.12 },
    )
    k.at([-7, 5, 1], AXES, () => {
      const body = (z, r, h) =>
        k.lathe(
          'Renk',
          [
            [r * 0.82, z],
            [r, z + h * 0.18],
            [r * 1.02, z + h * 0.45],
            [r * 0.86, z + h * 0.8],
            [r * 0.66, z + h],
          ],
          CHROME,
          metal,
        )
      body(0, 9, 12)
      body(12, 6.6, 8.6)
      k.lathe(
        'Renk',
        [
          [4.6, 20.4],
          [4.2, 21.4],
          [1, 22.4],
          [0, 22.4],
        ],
        CHROME,
        metal,
      )
      k.lathe(
        'Renk',
        [
          [0.6, 22.2],
          [1.5, 23.4],
          [1.1, 24.8],
          [0, 25],
        ],
        BLACK,
        { around: 10 },
      )
      for (const [z, r, s] of [
        [3, 8.6, 1],
        [13.6, 6.2, 0.72],
      ]) {
        k.tube(
          'Renk',
          [
            [r, 0, z],
            [r + 4.4 * s, 0, z + 2 * s],
            [r + 6.4 * s, 0, z + 5.6 * s],
            [r + 8.6 * s, 0, z + 7.4 * s],
          ],
          (n) => [1.7, 1.4, 1, 0.8][n] * s,
          CHROME,
          { around: 8, gloss: 0.3 },
        )
        k.tube(
          'Renk',
          [
            [-r + 0.6, 0, z + 6.4 * s],
            [-r - 5 * s, 0, z + 7 * s],
            [-r - 6.4 * s, 0, z + 3.4 * s],
            [-r - 4.4 * s, 0, z - 0.4 * s],
          ],
          1 * s,
          BLACK,
          { around: 7 },
        )
      }
    })
    for (const [x, y] of [
      [13, 12],
      [17, 0],
      [11, -12],
      [-3, -16],
    ])
      k.at([x, y, 1], AXES, () => {
        k.lathe(
          'Renk',
          [
            [2.4, 0],
            [5.4, 1.1],
            [5.2, 1.3],
            [0, 0.5],
          ],
          (a) => (a === 1 ? paint(176, 44, 40) : paint(238, 234, 226)),
          { around: 16 },
        )
        const waist = [
          [1.9, 0.7],
          [2.5, 2],
          [2.55, 3],
          [1.85, 5.2],
          [2, 6.6],
        ]
        k.lathe(
          'Renk',
          [[0, 0.7], ...waist, [0, 6.6]],
          (a) => (a > 4 ? [150, 26, 4] : lerp([176, 34, 5], [112, 14, 3], a / 5)),
          { around: 14, gloss: -1 },
        )
        k.lathe(
          'Cam',
          [...waist, [2.7, 9]].map(([r, z]) => [r + 0.14, z]),
          [240, 244, 248],
          {
            around: 14,
            gloss: -1,
          },
        )
        k.lathe(
          'Renk',
          [
            [2.86, 8.9],
            [2.92, 9.1],
            [2.74, 9.1],
          ],
          paint(214, 176, 100),
          { around: 14, gloss: 0.2 },
        )
      })
    k.at([-17, -9, 1], AXES, () => {
      k.lathe(
        'Renk',
        [
          [2.6, 0],
          [4.6, 3],
          [4.3, 3],
          [0, 1.4],
        ],
        paint(238, 234, 226),
        { around: 16 },
      )
      for (let n = 0; n < 9; n++) {
        const a = n * 2.4,
          r = 0.7 * Math.sqrt(n)
        k.turn([r * Math.cos(a), r * Math.sin(a), 1.8 + (n % 3) * 0.6], n * 37, () =>
          k.box('Renk', [-0.75, 0.75], [-0.6, 0.6], [0, 1.2], paint(250, 248, 242), { shade: false }),
        )
      }
    })
  })
}

// A lantern of black steel with a thick candle inside.
function lantern(small, [x, y, z], r, high) {
  const k = small.kit,
    steel = (a, b, c) => k.box('Renk', a, b, c, BLACK, { cell: 40, shade: false })
  k.at([x, y, z], AXES, () => {
    steel([-r, r], [-r, r], [0, 1.6])
    steel([-r, r], [-r, r], [high - 1.4, high])
    for (const a of [-1, 1])
      for (const b of [-1, 1])
        steel(
          [a * r - (a > 0 ? 1.2 : 0), a * r + (a < 0 ? 1.2 : 0)],
          [b * r - (b > 0 ? 1.2 : 0), b * r + (b < 0 ? 1.2 : 0)],
          [1.6, high - 1.4],
        )
    k.lathe(
      'Renk',
      [
        [r * 1.1, high],
        [r * 0.42, high + r * 0.6],
        [r * 0.42, high + r * 0.6],
        [r * 0.42, high + r * 0.86],
        [0, high + r * 0.94],
      ],
      BLACK,
      { around: 4, from: Math.PI / 4, to: Math.PI / 4 + TURN },
    )
    k.tube(
      'Renk',
      Array.from({ length: 13 }, (_, n) => [
        r * 0.62 * Math.cos((n / 12) * Math.PI),
        0,
        high + r * 0.5 + r * 0.95 * Math.sin((n / 12) * Math.PI),
      ]),
      0.45,
      BLACK,
      { around: 6 },
    )
    const wax = high * 0.4
    k.lathe(
      'Renk',
      [
        [r * 0.46, 1.6],
        [r * 0.46, wax],
        [r * 0.4, wax + 0.4],
        [0, wax - 0.4],
      ],
      (a) => lerp([200, 120, 50], [255, 214, 140], a / 2 > 1 ? 1 : a / 2),
      { around: 16, gloss: -1 },
    )
    k.lathe(
      'Renk',
      [
        [0.3, wax],
        [1, wax + 1.6],
        [0.6, wax + 3.6],
        [0, wax + 5.4],
      ],
      (a) =>
        [
          [255, 120, 20],
          [255, 206, 92],
          [255, 230, 150],
          [255, 190, 70],
        ][a],
      { around: 8, gloss: -1 },
    )
    for (const [p, q] of [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ].map((v, n, all) => [v, all[(n + 1) % 4]]))
      k.face(
        'Cam',
        [
          [p[0] * (r - 0.6), p[1] * (r - 0.6), 1.6],
          [q[0] * (r - 0.6), q[1] * (r - 0.6), 1.6],
          [q[0] * (r - 0.6), q[1] * (r - 0.6), high - 1.4],
          [p[0] * (r - 0.6), p[1] * (r - 0.6), high - 1.4],
        ],
        [p[0] + q[0], p[1] + q[1], 0],
        [255, 214, 150],
        { gloss: -0.8 },
      )
    small.lamp([0, 0, wax + 6], null, CANDLE, 230)
  })
}

// A round basket of rope with rolled blankets.
function basket(t, small, [x, y]) {
  const k = small.kit,
    n = 28,
    rows = 13
  k.at([x, y, 0], AXES, () => {
    k.skin(
      'Yün',
      Array.from({ length: rows * 2 + 1 }, (_, a) => {
        const z = (a / (rows * 2)) * 34,
          r = 19 + 3.4 * Math.sin((z / 34) * Math.PI * 0.8) + (a % 2 ? 0.9 : 0)
        return Array.from({ length: n + 1 }, (_, b) => [
          r * Math.cos((b / n) * TURN),
          r * Math.sin((b / n) * TURN),
          z,
        ])
      }),
      (a, b) => {
        const band = a > 14 && a < 21 ? RUST : SAND
        return band.map((v) => v * (a % 2 ? 1 : 0.55) * ((a + b) % 2 ? 0.92 : 1.04))
      },
      { ring: true, out: ([p, q]) => [p, q, 0], uv: (_, a, b) => [b * 0.08, a * 0.05] },
    )
    k.rod('Renk', [0, 0, 22], [0, 0, 23], 20.6, DARK, { around: 24 })
    for (const e of [-1, 1])
      k.tube(
        'Yün',
        Array.from({ length: 9 }, (_, q) => {
          const a = (q / 8) * Math.PI
          return [e * (20.6 + 1.2 * Math.sin(a)), 8 * Math.cos(a), 31 + 9 * Math.sin(a)]
        }),
        1.1,
        SAND.map((v) => v * 0.8),
        { around: 6 },
      )
    for (const [a, b, r, tint, lean] of [
      [-8, 5, 7.6, CREAM, 0.12],
      [8, 7, 7.2, OLIVE, -0.14],
      [2, -9, 7.8, RUST, 0.06],
    ])
      k.at(
        [a, b, 20],
        [
          [Math.cos(lean), 0, -Math.sin(lean)],
          [0, 1, 0],
          [Math.sin(lean), 0, Math.cos(lean)],
        ],
        () => {
          const h = 27,
            coil = [0.96, 0.82, 0.76, 0.6, 0.54, 0.36, 0.3, 0.12, 0]
          k.lathe(
            'Yün',
            [[r, 0], [r, h - 1.4], [r * 0.96, h], ...coil.map((q) => [r * q, h])],
            (c) => tint.map((v) => v * (c > 3 && c % 2 ? 0.55 : 1)),
            { around: 18, uv: (_, c, d) => [d * 0.06, c * 0.09] },
          )
        },
      )
    t.block([-15, 15], [-15, 15], [0, 34])
  })
}

export const CORNER = 183, // from the fire to the middle of a sofa
  CHAIR = [70, 186]
export function lounge(t, small) {
  const seat = 70
  // One sofa has the mountains behind it, the other the garden wall on the right.
  const rear = sofa(t, small, [0, -CORNER, 0], 0, 3, seat),
    side = sofa(t, small, [CORNER, 0, 0], 90, 3, seat),
    left = sofa(t, small, [-CHAIR[0], CHAIR[1], 0], 194, 1, seat + 2),
    right = sofa(t, small, [CHAIR[0], CHAIR[1], 0], 166, 1, seat + 2),
    k = small.kit,
    kilim = { kilim: DIAMOND },
    WHITE = [255, 250, 244]
  rear(-84, 36, 24, -0.32, () => pillow(k, [46, 46, 17], RUST, { seed: 1 }), 21)
  rear(-56, 43, 6, -0.36, () => pillow(k, [54, 33, 14], WHITE, kilim), 15)
  rear(84, 37, -26, -0.3, () => pillow(k, [46, 46, 17], OLIVE, { seed: 2 }), 21)
  side(-80, 37, 26, -0.32, () => pillow(k, [46, 46, 17], WHITE, { ...kilim, seed: 3 }), 21)
  side(-50, 43, 10, -0.38, () => pillow(k, [42, 42, 15], SAND, { seed: 5 }), 19)
  side(82, 36, -22, -0.3, () => pillow(k, [46, 46, 17], RUST, { seed: 4 }), 21)
  left(4, 39, 6, -0.34, () => pillow(k, [44, 44, 16], OLIVE, { seed: 6 }), 20)
  right(-4, 39, -8, -0.34, () => pillow(k, [54, 33, 14], WHITE, { ...kilim, seed: 7 }), 15)
  // A throw over the arm that is seen first from the path.
  k.at(
    [0, 4 - CORNER, 0],
    [
      [-1, 0, 0],
      [0, 1, 0],
      [0, 0, 1],
    ],
    () => throwOver(k, (3 * seat) / 2, mix(CREAM, SAND, 0.35), RUST),
  )
  table(t, [CORNER + 2, -CORNER - 2], 37, 40)
  tea(small, [CORNER - 3, -CORNER + 3, 40], 40)
  lantern(small, [CORNER + 24, -CORNER - 24, 40], 9, 30)
  stump(t, [0, 210], 17, 41)
  stump(t, [-146, -166], 16, 36)
  lantern(small, [-146, -166, 36], 7.4, 25)
  // Two mugs on the stump between the armchairs.
  for (const [x, y, tint, spin] of [
    [-6, 206, paint(228, 224, 214), 200],
    [7, 215, paint(70, 96, 104), 20],
  ])
    k.turn([x, y, 41], spin, () => {
      k.lathe(
        'Renk',
        [
          [3.6, 0],
          [4.2, 0.8],
          [4.2, 9],
          [4.2, 9],
          [3.8, 9],
          [3.8, 7.6],
          [3.8, 7.6],
          [0, 7.6],
        ],
        (a) => (a > 5 ? paint(74, 44, 26) : tint),
        { around: 18, gloss: 0.06 },
      )
      k.tube(
        'Renk',
        Array.from({ length: 8 }, (_, n) => {
          const a = -1.3 + (n / 7) * 2.6
          return [4 + 2.8 * Math.cos(a), 0, 4.8 + 3 * Math.sin(a)]
        }),
        0.6,
        tint,
        { around: 6 },
      )
    })
  basket(t, small, [-146, -214])
}
