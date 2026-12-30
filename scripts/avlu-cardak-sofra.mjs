// The dining corner of the pavilion: a cushioned corner bench at the height of a dining table,
// the long table, four chairs and a laid dinner for eight. z counts from the stone floor, see
// avlu-cardak.mjs.
import { SCALE, paint } from './avlu-sekil.mjs'
import { lerp } from './avlu-kati.mjs'
import { CANDLE } from './avlu-sauna-isik.mjs'
import { LED } from './avlu-sauna.mjs'
import { CREAM, DIAMOND, OLIVE, RUST, SAND, TEAK, cushion, pillow } from './avlu-ates-oturma.mjs'
import { bar, row } from './avlu-cardak.mjs'

const TURN = 2 * Math.PI,
  AXES = [
    [1, 0, 0],
    [0, 1, 0],
    [0, 0, 1],
  ],
  TABLE = { x: [1603, 1703], y: [-212, 2], z: 75 },
  // Both runs of the bench meet in the corner. Seats are 50 deep, the backs 12.
  SIDE = { x: [1695, 1757], y: [-240, 54] },
  REAR = { x: [1499, 1757], y: [-8, 54] },
  SEAT = 34, // upper side of the wood
  BACK = 84,
  WHITE = paint(240, 236, 228),
  CHINA = paint(226, 224, 214),
  STEEL = paint(182, 186, 190),
  RIM = paint(66, 88, 92),
  LEAF = paint(92, 124, 60)

function bench(t, small) {
  const { kit } = t,
    wood = (x, y, z, grain, options) =>
      t.board(x, y, z, TEAK, grain, { cell: 18, soft: 0.6, shade: false, spread: 0.2, ...options })
  // Fronts of upright boards over a dark, lit foot.
  const front = (axis, at, [a, b], out) => {
    const count = Math.round((b - a) / 11.5),
      step = (b - a) / count
    for (let k = 0; k < count; k++) {
      const along = [a + k * step + 0.3, a + (k + 1) * step - 0.3],
        deep = [at, at + 2.4]
      axis === 'x'
        ? wood(along, deep, [9, SEAT - 3.4], 'z', { soft: 0.3 })
        : wood(deep, along, [9, SEAT - 3.4], 'z', { soft: 0.3 })
    }
    const p = (s, z, d) => (axis === 'x' ? [s, at + out[1] * d, z] : [at + out[0] * d, s, z])
    row(t, p(a + 6, 7, 1.4), p(b - 6, 7, 1.4), [out[0] * 0.45, out[1] * 0.45, -0.89], 20, 70)
    const strip = [at + 0.4, at + 2]
    kit.box('Renk', axis === 'x' ? [a, b] : strip, axis === 'x' ? strip : [a, b], [7.4, 8.6], LED, {
      cell: 400,
      gloss: -1,
      shade: false,
    })
  }
  const inner = SIDE.x[0]
  front('x', REAR.y[0], [REAR.x[0], inner], [0, -1])
  front('y', inner, [SIDE.y[0], REAR.y[0]], [-1, 0])
  for (const [x, y] of [
    [
      [REAR.x[0] + 4, SIDE.x[1] - 7],
      [REAR.y[0] + 5, REAR.y[1] - 7],
    ],
    [
      [inner + 5, SIDE.x[1] - 7],
      [SIDE.y[0] + 3, REAR.y[0] + 5],
    ],
  ])
    kit.box('Renk', x, y, [0, SEAT - 3], [20, 11, 6], { cell: 30, shade: false, skip: '-z+z' })
  // Seats of long boards.
  for (let k = 0; k < 4; k++) {
    const d = [k * 12.6 + 0.2, (k + 1) * 12.6 - 0.2]
    wood(
      [REAR.x[0], inner + d[0]],
      [REAR.y[0] - 1.6 + d[0], REAR.y[0] - 1.6 + d[1]],
      [SEAT - 3.4, SEAT],
      'x',
    )
    wood(
      [inner - 1.6 + d[0], inner - 1.6 + d[1]],
      [SIDE.y[0], REAR.y[0] - 1.6 + d[1]],
      [SEAT - 3.4, SEAT],
      'y',
    )
  }
  // Backs: upright boards with a broad shelf on top.
  const boards = (a, b, draw) => {
    const count = Math.round((b - a) / 12),
      step = (b - a) / count
    for (let k = 0; k < count; k++) draw([a + k * step + 0.3, a + (k + 1) * step - 0.3])
  }
  boards(REAR.x[0], REAR.x[1], (x) =>
    wood(x, [REAR.y[1] - 6, REAR.y[1] - 2], [0, BACK - 3], 'z', { soft: 0.3 }),
  )
  boards(SIDE.y[0], REAR.y[1] - 6, (y) =>
    wood([SIDE.x[1] - 6, SIDE.x[1] - 2], y, [0, BACK - 3], 'z', { soft: 0.3 }),
  )
  wood([REAR.x[0] - 1, REAR.x[1] + 1], [REAR.y[1] - 12, REAR.y[1] + 1], [BACK - 3, BACK], 'x')
  wood([SIDE.x[1] - 12, SIDE.x[1] + 1], [SIDE.y[0] - 1, REAR.y[1] - 12], [BACK - 3, BACK], 'y')
  // The ends: a panel with a rounded arm.
  for (const [x, y, arm] of [
    [[REAR.x[0] - 3, REAR.x[0]], [REAR.y[0], REAR.y[1] - 2], 'y'],
    [[SIDE.x[0], SIDE.x[1] - 2], [SIDE.y[0] - 3, SIDE.y[0]], 'x'],
  ]) {
    wood(x, y, [0, 58], 'z', { spread: 0.05 })
    const wide = ([a, b]) => (b - a < 9 ? [a - 2, b + 2] : [a - 1, b - 8])
    wood(wide(x), wide(y), [58, 61], arm)
  }
  const rear = REAR.y[1] - 2.4,
    side = SIDE.x[1] - 2.4
  t.block([REAR.x[0], side], [REAR.y[0] + 0.4, rear], [9, SEAT + 9])
  t.block([SIDE.x[0] + 0.4, side], [SIDE.y[0], rear], [9, SEAT + 9])
  t.block([REAR.x[0], side], [rear - 3, rear], [0, BACK])
  t.block([side - 3, side], [SIDE.y[0], rear], [0, BACK])
  // Cushions. `spot` is a place on a run: its middle, the direction it faces and its width.
  const spots = []
  for (let k = 0; k < 3; k++) spots.push([[SIDE.x[1] - 12, SIDE.y[0] + 38.6 + k * 77.2], 90, 76.4])
  for (let k = 0; k < 3; k++) spots.push([[REAR.x[0] + 32.6 + k * 65.4, REAR.y[1] - 12], 180, 64.6])
  for (const [[x, y], turn, wide] of spots) {
    const seed = t.rand() * 9
    kit.turn([x, y, SEAT], turn, () => {
      kit.at([0, 25.4, 5], AXES, () =>
        cushion(kit, [wide, 51, 10], t.tone(CREAM, 0.05), { round: 4, crown: 1.8, seed }),
      )
      const lean = 0.2
      kit.at(
        [0, 9, 29],
        [
          [1, 0, 0],
          [0, Math.sin(lean), Math.cos(lean)],
          [0, Math.cos(lean), -Math.sin(lean)],
        ],
        () =>
          cushion(kit, [wide - 2, 36, 11], t.tone(CREAM, 0.05), {
            round: 4.6,
            crown: 2.6,
            seed: seed + 3,
          }),
      )
    })
  }
  kit.at([SIDE.x[1] - 37, REAR.y[1] - 37, SEAT + 5], AXES, () =>
    cushion(kit, [50, 50, 10], t.tone(CREAM, 0.05), { round: 4, crown: 1.8, seed: 5 }),
  )
  // Pillows lean on the back cushions.
  const k = small.kit,
    cloth = [255, 250, 244]
  for (const [x, y, turn, size, tint, options] of [
    [1727, 24, 135, [46, 46, 16], cloth, { kilim: DIAMOND, seed: 2 }],
    [1726, -30, 97, [42, 42, 15], RUST, { seed: 3 }],
    [1727, -132, 84, [52, 32, 13], cloth, { kilim: DIAMOND, seed: 1 }],
    [1726, -214, 80, [44, 44, 15], OLIVE, { seed: 4 }],
    [1622, 25, 184, [44, 44, 15], OLIVE, { seed: 6 }],
    [1524, 25, 172, [44, 44, 15], SAND, { seed: 7 }],
  ])
    k.turn([x, y, SEAT + 12 + size[1] / 2], turn, () =>
      k.at(
        [0, 0, 0],
        [
          [1, 0, 0],
          [0, Math.cos(0.3), Math.sin(0.3)],
          [0, -Math.sin(0.3), Math.cos(0.3)],
        ],
        () => pillow(k, size, tint, options),
      ),
    )
}

function table(t) {
  const { x, y, z } = TABLE,
    wood = (a, b, c, grain, tint = [186, 114, 56]) =>
      t.board(a, b, c, tint, grain, { cell: 13, soft: 0.8, shade: false, spread: 0.16 }),
    planks = 5,
    step = (x[1] - x[0]) / planks
  for (let k = 0; k < planks; k++)
    wood(
      [x[0] + k * step + 0.15, x[0] + (k + 1) * step - 0.15],
      [y[0] + 10, y[1] - 10],
      [z - 4.4, z],
      'y',
    )
  for (const b of [
    [y[0], y[0] + 9.8],
    [y[1] - 9.8, y[1]],
  ])
    wood(x, b, [z - 4.4, z], 'x')
  // Two trestles with crossed legs and a long bar between them.
  const middle = (x[0] + x[1]) / 2
  for (const b of [y[0] + 38, y[1] - 38]) {
    for (const e of [-1, 1])
      bar(t, [middle - e * 36, b + e * 2.2, 0], [middle + e * 33, b + e * 2.2, z - 8], 4.4, 10, TEAK, {
        cell: 16,
        soft: 0.6,
      })
    wood([x[0] + 12, x[1] - 12], [b - 6, b + 6], [z - 9, z - 4.4], 'x', TEAK)
    wood([middle - 40, middle - 26], [b - 5, b + 5], [0, 3], 'x', TEAK)
    wood([middle + 26, middle + 40], [b - 5, b + 5], [0, 3], 'x', TEAK)
  }
  wood([middle - 3, middle + 3], [y[0] + 38, y[1] - 38], [30, 39], 'y', TEAK)
  t.block(x, y, [z - 4.4, z - 0.4])
}

// An outdoor chair of round teak bars with a curved, slatted back. Its open side is local +y.
function chair(t, [x, y], degrees) {
  const { kit } = t
  kit.turn([x, y, 0], degrees, () => {
    const tint = t.tone([164, 96, 44], 0.12),
      tube = (path, r) => kit.tube('Meşe', path, r, tint, { around: 7 })
    for (const e of [-1, 1]) {
      tube(
        [
          [e * 21.5, 21, 0],
          [e * 20.4, 19, 24],
          [e * 19.6, 18, 43],
        ],
        (n) => [1.5, 1.9, 2.1][n],
      )
      tube(
        [
          [e * 20, -25, 0],
          [e * 19.6, -20, 24],
          [e * 19.6, -19, 43],
          [e * 20.6, -23, 64],
          [e * 21.6, -29, 88],
        ],
        (n) => [1.5, 2, 2.2, 2, 1.7][n],
      )
      tube(
        [
          [e * 19.8, 18, 38],
          [e * 19.8, -19, 38],
        ],
        1.7,
      )
    }
    tube(
      [
        [-19.6, 18, 39],
        [19.6, 18, 39],
      ],
      1.8,
    )
    tube(
      [
        [-19.6, -19, 39],
        [19.6, -19, 39],
      ],
      1.8,
    )
    t.board([-21.6, 21.6], [-20, 21], [42, 44.4], tint, 'y', {
      cell: 22,
      soft: 0.8,
      shade: false,
      spread: 0,
    })
    // Three bent slats.
    for (const [z, back, high] of [
      [57, 21.4, 6],
      [70, 24.4, 6],
      [84, 28, 8],
    ])
      for (const way of [-1, 1])
        kit.skin(
          'Meşe',
          [-0.5, 0.5].map((h) =>
            Array.from({ length: 9 }, (_, n) => {
              const q = n / 4 - 1
              return [q * 21.4, -back - 5 * (1 - q * q) + way * 0.9, z + h * high]
            }),
          ),
          tint,
          { out: () => [0, way, 0], uv: ([a], h) => [0.5 + a * SCALE.Meşe, h * 0.05 + z] },
        )
    kit.at([0, 0.6, 47], AXES, () =>
      cushion(kit, [41, 39, 5.4], t.tone(CREAM, 0.05), { round: 2.4, crown: 1.4, seed: x }),
    )
    t.block([-21, 21], [-20, 21], [42, 48])
  })
}

// One place: plate, soup bowl or salad, cutlery on a napkin, a glass. Local +y points at the
// middle of the table.
function setting(k, at, degrees, n) {
  k.turn(at, degrees, () => {
    k.at([0, 0, 0], AXES, () => {
      k.lathe(
        'Yün',
        [
          [17.4, 0],
          [17, 0.3],
          [0, 0.3],
        ],
        SAND.map((v) => v * 0.8),
        { around: 24, uv: (p) => [p[0] * 0.03, p[1] * 0.03] },
      )
      k.lathe(
        'Renk',
        [
          [7.6, 0.4],
          [13.2, 1.9],
          [13, 2.2],
          [12.3, 2],
          [12.25, 2],
          [8.6, 1.1],
          [0, 1],
        ],
        (a) => (a && a < 4 ? RIM : WHITE),
        { around: 24, gloss: 0.05 },
      )
      if (n % 2)
        k.lathe(
          'Renk',
          [
            [3.4, 1.2],
            [7.6, 5],
            [7.3, 5],
            [6, 3.6],
            [0, 3.4],
          ],
          (a) => (a > 2 ? paint(204, 112, 48) : CHINA),
          { around: 18, gloss: 0.05 },
        )
    })
    // Napkin with fork and knife.
    k.box('Yün', [18.6, 27], [-8.4, 9], [0.1, 0.9], n % 3 ? OLIVE : RUST, { shade: false, soft: 0.3 })
    for (const [x, tip] of [
      [21, 1.5],
      [24.6, 1.1],
    ]) {
      k.box('Renk', [x - 0.35, x + 0.35], [-7, 3], [0.9, 1.3], STEEL, { gloss: 0.3, shade: false })
      k.box('Renk', [x - tip / 2, x + tip / 2], [3, 8], [0.9, 1.25], STEEL, {
        gloss: 0.3,
        shade: false,
      })
    }
    k.at([15, 15.6, 0], AXES, () => {
      k.lathe(
        'Renk',
        [
          [0, 0.8],
          [2.6, 0.8],
          [3, 7],
          [0, 7],
        ],
        (a) => (a === 3 ? [214, 214, 190] : [196, 200, 180]),
        { around: 14, gloss: -1 },
      )
      k.lathe(
        'Cam',
        [
          [2.8, 0],
          [3.5, 11.6],
        ],
        [240, 244, 248],
        { around: 14, gloss: -1 },
      )
      k.lathe(
        'Renk',
        [
          [3.46, 11.4],
          [3.56, 11.7],
          [3.36, 11.7],
        ],
        [176, 190, 200],
        { around: 14, gloss: -1 },
      )
    })
  })
}

const ball = (k, [x, y, z], r, tint, squash = 1) =>
  k.at([x, y, z], AXES, () =>
    k.lathe(
      'Renk',
      [0, 0.4, 0.8, 1.2, 1.6, 2].map((q) => [
        r * Math.sin((q * Math.PI) / 2),
        r * squash * (1 - Math.cos((q * Math.PI) / 2)),
      ]),
      tint,
      { around: 10, gloss: 0.06 },
    ),
  )

function dinner(t, small) {
  const k = small.kit,
    { rand } = small,
    { x, y, z } = TABLE,
    middle = (x[0] + x[1]) / 2,
    dish = (at, draw) => k.at([...at, z], AXES, draw)
  // A linen runner along the middle that hangs over the free end.
  k.skin(
    'Yün',
    [
      [y[0] - 1.6, z - 16],
      [y[0] - 1.4, z - 1.6],
      [y[0] - 0.6, z + 0.5],
      [y[0] + 14, z + 0.4],
      ...Array.from({ length: 8 }, (_, n) => [y[0] + 40 + n * 22, z + 0.4]),
    ].map(([b, h]) =>
      [-14, -13.2, -13.1, -11.6, -11.5, 0, 11.5, 11.6, 13.1, 13.2, 14].map((a) => [middle + a, b, h]),
    ),
    (a, b) => (b === 2 || b === 3 || b === 7 || b === 8 ? RUST : lerp(CREAM, SAND, 0.4)),
    {
      out: (_, a) => (a < 2 ? [0, -1, 0] : [0, 0, 1]),
      uv: ([p, q, h]) => [p * 0.013, (q + h) * 0.013],
    },
  )
  const seats = [
    ...[-168, -105, -42].flatMap((b, n) => [
      [[x[0] + 18, b, z], 270, n * 2],
      [[x[1] - 18, b, z], 90, n * 2 + 1],
    ]),
    [[middle, y[0] + 18, z], 0, 6],
    [[middle, y[1] - 18, z], 180, 7],
  ]
  for (const [at, degrees, n] of seats) setting(k, at, degrees, n)
  // Bread on a board.
  dish([middle, -146], () => {
    k.prism(
      'Meşe',
      Array.from({ length: 20 }, (_, n) => [
        10.6 * Math.sign(Math.cos((n / 20) * TURN)) * Math.abs(Math.cos((n / 20) * TURN)) ** 0.6,
        17 * Math.sign(Math.sin((n / 20) * TURN)) * Math.abs(Math.sin((n / 20) * TURN)) ** 0.6,
      ]),
      [0.5, 2.3],
      [120, 68, 30],
    )
    for (let n = 0; n < 6; n++) {
      const b = -10 + n * 3.6,
        lean = n < 2 ? 0.9 : 0.12
      k.at(
        [0, b, 2.4],
        [
          [1, 0, 0],
          [0, Math.sin(lean), Math.cos(lean)],
          [0, Math.cos(lean), -Math.sin(lean)],
        ],
        () => {
          const loaf = [0, 0.1, 0.25, 0.4, 0.5, 0.6, 0.75, 0.9, 1].map((q) => [
            -6.6 + 13.2 * q,
            6.4 * Math.sin(Math.PI * (0.08 + q * 0.84)) ** 0.55 + 1,
          ])
          k.prism(
            'Renk',
            [[-6.4, 0], ...loaf, [6.4, 0]],
            n > 3 ? [0, 3.4] : [0, 1.5],
            paint(232, 206, 160),
            {
              side: paint(170, 104, 50),
            },
          )
        },
      )
    }
  })
  // Salad in a wooden bowl.
  dish([middle, -108], () => {
    k.lathe(
      'Meşe',
      [
        [5, 0.4],
        [10.4, 3.6],
        [12.6, 8.4],
        [12, 8.6],
        [10, 5],
        [0, 3],
      ],
      [132, 72, 30],
      { around: 22, uv: (p, a, b) => [b * 0.05, a * 0.05] },
    )
    for (let n = 0; n < 30; n++) {
      const a = n * 2.4,
        r = 1.8 * Math.sqrt(n),
        s = 2.4 + rand() * 1.6,
        h = 8.4 - r * 0.24 + rand() * 1.4,
        [c, d] = [Math.cos(a * 3) * s, Math.sin(a * 3) * s],
        [p, q] = [r * Math.cos(a), r * Math.sin(a)]
      k.skin(
        'Renk',
        [
          [
            [p - c, q - d, h],
            [p - d, q + c, h + 1.4],
          ],
          [
            [p + d, q - c, h + 1.7],
            [p + c, q + d, h - 0.3],
          ],
        ],
        lerp(paint(70, 116, 44), paint(150, 178, 84), rand()),
        { out: () => [0, 0, 1] },
      )
    }
    for (let n = 0; n < 7; n++) {
      const a = n * 0.95,
        r = n ? 6.4 : 1
      ball(k, [r * Math.cos(a), r * Math.sin(a), 7.6], 1.7, n % 3 === 2 ? WHITE : paint(196, 46, 32))
    }
  })
  // Meatballs and grilled peppers from the barbecue.
  dish([middle, -66], () => {
    k.lathe(
      'Renk',
      [
        [9, 0.4],
        [14.4, 2.2],
        [14.2, 2.6],
        [9.6, 1.4],
        [0, 1.3],
      ],
      paint(62, 82, 88),
      { around: 24, gloss: 0.08 },
    )
    for (let n = 0; n < 11; n++) {
      const a = n * 2.4,
        r = 2.4 * Math.sqrt(n)
      ball(
        k,
        [r * Math.cos(a), r * Math.sin(a), 1.5 + (n < 4 ? 1.7 : 0)],
        2.5,
        [70 - (n % 3) * 9, 30, 12],
        0.62,
      )
    }
    for (const [a, tint] of [
      [0.4, LEAF],
      [2.3, paint(176, 42, 28)],
      [4.3, LEAF],
    ])
      k.tube(
        'Renk',
        [0, 1, 2, 3, 4].map((q) => [
          10.4 * Math.cos(a + q * 0.2),
          10.4 * Math.sin(a + q * 0.2),
          3 + 0.3 * Math.sin(q),
        ]),
        (q) => [1.5, 1.4, 1.1, 0.7, 0.2][q],
        tint,
        { around: 7, gloss: 0.08 },
      )
  })
  // Lemonade, olives, and a branch of olive in a small vase.
  dish([middle + 7, -86], () => {
    k.lathe(
      'Renk',
      [
        [0, 0.8],
        [4.6, 0.8],
        [5.2, 14],
        [0, 14],
      ],
      (a) => (a === 3 ? [240, 214, 110] : [226, 188, 72]),
      { around: 18, gloss: -1 },
    )
    k.lathe(
      'Cam',
      [
        [4.9, 0],
        [5.6, 15],
        [5, 19],
        [5.8, 21],
      ],
      [240, 244, 248],
      { around: 18, gloss: -1 },
    )
    k.tube(
      'Renk',
      Array.from({ length: 8 }, (_, n) => {
        const a = -1.35 + (n / 7) * 2.7
        return [5 + 3.6 * Math.cos(a), 0, 11 + 5.6 * Math.sin(a)]
      }),
      0.55,
      [190, 202, 210],
      { around: 6, gloss: 0.2 },
    )
    for (const [a, h] of [
      [0.6, 13.4],
      [2.8, 13.2],
      [4.6, 13.6],
    ])
      k.rod(
        'Renk',
        [2.6 * Math.cos(a), 2.6 * Math.sin(a), h],
        [2.6 * Math.cos(a), 2.6 * Math.sin(a), h + 0.8],
        2,
        paint(244, 206, 60),
        { around: 12 },
      )
  })
  dish([middle - 8, -88], () => {
    k.lathe(
      'Renk',
      [
        [3, 0.4],
        [5.6, 3.6],
        [5.3, 3.6],
        [0, 2.2],
      ],
      WHITE,
      { around: 16, gloss: 0.05 },
    )
    for (let n = 0; n < 12; n++)
      ball(
        k,
        [1.15 * Math.sqrt(n) * Math.cos(n * 2.4), 1.15 * Math.sqrt(n) * Math.sin(n * 2.4), 2.2],
        1.05,
        n % 3 ? [16, 14, 12] : paint(120, 128, 56),
      )
  })
  dish([middle, -30], () => {
    k.lathe(
      'Renk',
      [
        [3.4, 0.4],
        [5.2, 4],
        [4.6, 9],
        [2.4, 13],
        [2.8, 15],
        [2.3, 15],
        [0, 12],
      ],
      paint(210, 196, 172),
      { around: 18 },
    )
    for (let n = 0; n < 6; n++) {
      const a = n * 1.05 + 0.3,
        lean = 5 + rand() * 6,
        high = 17 + rand() * 9,
        path = [0, 0.35, 0.7, 1].map((q) => [
          Math.cos(a) * lean * q ** 1.4,
          Math.sin(a) * lean * q ** 1.4,
          14 + high * q,
        ])
      k.tube('Renk', path, 0.28, [60, 44, 24], { around: 4 })
      for (let l = 0; l < 9; l++) {
        const q = 0.25 + l * 0.085,
          i = Math.min(2, Math.floor(q * 3)),
          p = lerp(path[i], path[i + 1], q * 3 - i),
          b = a + (l % 2 ? 1.2 : -1.2),
          e = [Math.cos(b), Math.sin(b)],
          s = 4.2 + rand() * 1.4
        k.skin(
          'Renk',
          [0, 0.5, 1].map((v) =>
            [-1, 1].map((w) => [
              p[0] + e[0] * s * v - e[1] * w * [0.1, 0.8, 0.05][v * 2],
              p[1] + e[1] * s * v + e[0] * w * [0.1, 0.8, 0.05][v * 2],
              p[2] + 1.6 * v,
            ]),
          ),
          lerp(paint(96, 116, 78), paint(150, 166, 122), rand()),
          { out: () => [0, 0, 1] },
        )
      }
    }
  })
  // Candles in tall glasses.
  for (const b of [-186, -128, -47])
    dish([middle + (b === -128 ? -9 : 8), b], () => {
      k.rod('Renk', [0, 0, 0.5], [0, 0, 7.4], 2.5, [255, 214, 146], { around: 14, gloss: -1 })
      k.lathe(
        'Renk',
        [
          [0.3, 7.4],
          [0.9, 8.8],
          [0.5, 10.4],
          [0, 12],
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
      k.lathe(
        'Cam',
        [
          [3.8, 0],
          [4.2, 15],
        ],
        [255, 226, 180],
        { around: 14, gloss: -1 },
      )
      small.lamp([0, 0, 12], null, CANDLE, 130)
    })
}

export function dining(t, small) {
  bench(t, small)
  table(t)
  for (const y of [-168, -105, -42])
    chair(t, [1574 + (y === -105 ? -3 : 0), y], 270 + (y === -42 ? 5 : y === -168 ? -4 : 0))
  chair(t, [1653, -236], 0)
  dinner(t, small)
}
