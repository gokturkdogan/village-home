// The wash corner of the garage: pressure washer, wet and dry vacuum, hose reel, buckets and a
// rail with cloths, bottles and brushes along the left wall. Winter tyres hang by the shutter.
import { paint } from './avlu-sekil.mjs'
import { circle, lerp, rounded, write } from './avlu-kati.mjs'
import { spray } from './avlu-atolye.mjs'

const FLOOR = -44,
  WALL = -597,
  STEEL = paint(172, 176, 181),
  DARK = paint(50, 52, 56),
  BLACK = paint(26, 26, 28),
  YELLOW = paint(240, 190, 24),
  RED = paint(188, 40, 32),
  BLUE = paint(36, 92, 168),
  GREEN = paint(46, 140, 84),
  WHITE = paint(232, 232, 226),
  RUBBER = paint(38, 38, 40),
  AXES = [
    [1, 0, 0],
    [0, 1, 0],
    [0, 0, 1],
  ]
const flat = { shade: false }
// Upright on the left wall. The viewer looks toward -x, so local x runs toward the rear.
const onWall = (kit, y, z, draw, x = WALL) =>
  kit.at(
    [x, y, z],
    [
      [0, -1, 0],
      [0, 0, 1],
      [1, 0, 0],
    ],
    draw,
  )

function coil(kit, r, rows, thick, tint, z = 0) {
  for (let k = 0; k < rows; k++)
    kit.tube(
      'Renk',
      circle(r - (k % 2) * thick * 0.9, 30).map(([x, y], i) => [
        x,
        y,
        z + k * thick * 1.5 + 0.2 * Math.sin(i),
      ]),
      thick,
      tint,
      { closed: true, around: 7, gloss: 0.12 },
    )
}
function wheelSmall(kit, r, wide, hub) {
  kit.lathe(
    'Renk',
    [
      [r * 0.6, 0],
      [r, 0],
      [r, wide],
      [r * 0.6, wide],
      [r * 0.6, wide],
      [r * 0.56, wide * 0.8],
      [r * 0.2, wide * 0.8],
      [r * 0.18, wide * 1.1],
      [0, wide * 1.1],
    ],
    (a) => (a < 4 ? RUBBER : hub),
    { around: 24, gloss: 0.08 },
  )
}
// Upright machine on two wheels. Its front looks along local y.
function pressure(kit) {
  for (const w of [-1, 1])
    kit.at(
      [w * 13.6, -8, 11],
      [
        [0, 1, 0],
        [0, 0, 1],
        [w, 0, 0],
      ],
      () => wheelSmall(kit, 11, 4.4, YELLOW),
    )
  kit.rod('Renk', [-14, -8, 11], [14, -8, 11], 1.2, STEEL, { around: 8 })
  kit.box('Renk', [-13, 13], [-9, 12], [5, 12], BLACK, { soft: 1.2, gloss: 0.08 })
  // Body in two shells with a vent and a dial.
  kit.box('Renk', [-12.6, 12.6], [-8.6, 11], [12, 44], YELLOW, { soft: 3, gloss: 0.18 })
  kit.box('Renk', [-9.6, 9.6], [10.6, 12.6], [16, 38], BLACK, { soft: 1, gloss: 0.1, ...flat })
  for (let k = 0; k < 6; k++)
    kit.box('Renk', [-7.6, 7.6], [12.6, 12.9], [18 + k * 1.9, 19 + k * 1.9], DARK, flat)
  kit.at(
    [0, 12.6, 33.4],
    [
      [1, 0, 0],
      [0, 0, 1],
      [0, 1, 0],
    ],
    () => {
      kit.lathe(
        'Renk',
        [
          [3.4, 0],
          [3, 2.2],
          [3, 2.2],
          [0, 2.2],
        ],
        RED,
        { around: 18, gloss: 0.15 },
      )
      kit.box('Renk', [-0.6, 0.6], [-2.6, 2.6], [2.2, 3], WHITE, flat)
    },
  )
  for (const w of [-1, 1])
    kit.tube(
      'Renk',
      [
        [w * 9.4, -9, 30],
        [w * 9.4, -11, 60],
        [w * 9.4, -12, 88],
      ],
      1.2,
      DARK,
      { around: 8, gloss: 0.15 },
    )
  kit.tube(
    'Renk',
    [
      [-9.4, -12, 88],
      [-7, -12.4, 91],
      [7, -12.4, 91],
      [9.4, -12, 88],
    ],
    1.7,
    BLACK,
    { around: 8 },
  )
  // The hose hangs over its hook, the lance stands in its clip.
  kit.at(
    [0, -7.6, 60],
    [
      [1, 0, 0],
      [0, 0, 1],
      [0, 1, 0],
    ],
    () => {
      coil(kit, 12.6, 4, 0.95, BLACK)
      kit.box('Renk', [-3, 3], [9, 14], [-3, 7], YELLOW, { soft: 0.8, ...flat })
    },
  )
  kit.tube(
    'Renk',
    [
      [10, -2, 52],
      [15, 4, 44],
      [17, 8, 30],
      [14, 9, 20],
    ],
    0.95,
    BLACK,
    { around: 7 },
  )
  kit.rod('Renk', [-15, 4, 8], [-15, 3, 70], 1, STEEL, { around: 8, gloss: 0.35 })
  kit.rod('Renk', [-15, 4, 2], [-15, 4, 12], 1.6, BLACK, { around: 10, end: 2 })
  kit.tube(
    'Renk',
    [
      [-15, 3, 68],
      [-15, 3, 82],
      [-15, 6, 88],
      [-15, 13, 84],
    ],
    (a) => [1.7, 1.9, 2, 1.6][a],
    BLACK,
    { around: 8 },
  )
  kit.box('Renk', [-15.8, -14.2], [7, 9], [78, 84], YELLOW, flat)
}
// Steel drum on castors with a dark motor head, a ribbed hose and its floor tool.
function vacuum(kit) {
  for (let k = 0; k < 4; k++) {
    const a = (k / 4) * 2 * Math.PI + 0.78,
      [c, s] = [15.4 * Math.cos(a), 15.4 * Math.sin(a)]
    kit.at(
      [c - 1.4, s, 3],
      [
        [0, 1, 0],
        [0, 0, 1],
        [1, 0, 0],
      ],
      () => wheelSmall(kit, 3, 2.6, DARK),
    )
    kit.rod('Renk', [c, s, 4], [c, s, 8], 1.4, DARK, { around: 8 })
  }
  kit.lathe(
    'Renk',
    [
      [16.4, 7],
      [17.4, 8],
      [17.4, 12],
      [16.2, 12.4],
      [16.2, 12.4],
      [16.2, 20],
      [16.5, 20.4],
      [16.5, 21.4],
      [16.2, 21.8],
      [16.2, 36],
      [16.2, 36],
      [17.2, 36.6],
      [17.2, 39.4],
      [16.6, 40],
    ],
    (a) => (a < 4 || a > 9 ? BLACK : STEEL),
    { around: 32, gloss: 0.4 },
  )
  kit.lathe(
    'Renk',
    [
      [16.6, 40],
      [16, 47],
      [13.4, 52.4],
      [8, 54.6],
      [0, 55],
    ],
    RED,
    { around: 32, gloss: 0.2 },
  )
  kit.lathe(
    'Renk',
    [
      [16.3, 44],
      [16.6, 45],
      [16, 46.4],
    ],
    BLACK,
    { around: 32 },
  )
  kit.tube(
    'Renk',
    [
      [-8, 0, 53.6],
      [-7, 0, 59],
      [7, 0, 59],
      [8, 0, 53.6],
    ],
    1.4,
    BLACK,
    { around: 8 },
  )
  kit.box('Renk', [-2, 2], [10.5, 12.6], [49.6, 53], BLACK, { soft: 0.4, ...flat })
  for (const w of [-1, 1])
    kit.box('Renk', w < 0 ? [-18.4, -16.4] : [16.4, 18.4], [-2, 2], [33, 41], STEEL, {
      gloss: 0.3,
      ...flat,
    })
  // The hose leaves the drum in front and lies in a loose bow on the floor and over the head.
  const line = [
    [0, 16, 30],
    [1, 22, 31],
    [6, 25, 24],
    [13, 24, 12],
    [19, 17, 4],
    [22, 6, 2.6],
    [20, -8, 2.6],
  ]
  const path = []
  for (let k = 0; k < line.length - 1; k++)
    for (let i = 0; i < 8; i++) path.push(lerp(line[k], line[k + 1], i / 8))
  path.push(line.at(-1))
  const soft = path.map((p, k) =>
    [0, 1, 2].map(
      (q) =>
        [-3, -2, -1, 0, 1, 2, 3].reduce(
          (s, d) => s + path[Math.max(0, Math.min(path.length - 1, k + d))][q],
          0,
        ) / 7,
    ),
  )
  kit.tube('Renk', soft, (a) => (a % 2 ? 1.9 : 2.25), DARK, { around: 9, gloss: 0.1 })
  // Tube with the floor tool, parked upright at the back.
  kit.rod('Renk', [-13, -15, 9], [-13, -16, 84], 1.6, STEEL, { around: 10, gloss: 0.4 })
  kit.tube(
    'Renk',
    [
      [-13, -16, 82],
      [-13, -16, 92],
      [-13, -12, 99],
    ],
    1.9,
    BLACK,
    { around: 8 },
  )
  kit.box('Renk', [-26, 0], [-19, -11.6], [2, 6], BLACK, { soft: 0.8, gloss: 0.1, ...flat })
}
function bucket(kit, tint, name, foam) {
  kit.lathe(
    'Renk',
    [
      [12.4, 0],
      [14.8, 30],
      [15.8, 30.4],
      [15.8, 32],
      [14.4, 32],
      [13.9, 26],
      [0, 26],
    ],
    (a) => (a > 5 ? foam : tint),
    { around: 26, gloss: 0.14 },
  )
  kit.lathe(
    'Renk',
    [
      [14.6, 25],
      [15.4, 25.3],
      [15.4, 26.2],
      [14.8, 26.4],
    ],
    lerp(tint, [0, 0, 0], 0.3),
    { around: 26 },
  )
  kit.tube(
    'Renk',
    Array.from({ length: 11 }, (_, k) => {
      const a = (k / 10) * Math.PI
      return [15.6 * Math.cos(a), 15.6 * Math.sin(a) * 0.98, 29 - 9 * Math.sin(a)]
    }),
    0.45,
    STEEL,
    { around: 5 },
  )
  // The name faces the room.
  kit.at(
    [13.75, 0, 10],
    [
      [0, 1, 0],
      [0.08, 0, 1],
      [1, 0, -0.08],
    ],
    () => write(kit, name, 5, 0.8, WHITE, 0.8),
  )
}
function towel(kit, x, w, long, tint, k) {
  // A folded cloth over a bar, with soft waves along its lower edge.
  for (const [z, l] of [
    [5.2, long],
    [2.8, long * 0.86],
  ]) {
    const rows = [0, 0.12, 0.4, 0.7, 1].map((v) =>
      Array.from({ length: 9 }, (_, i) => [
        x + (w * i) / 8,
        -v * l + (v === 1 ? 0.6 * Math.sin(i * 1.3 + k) : 0),
        z + 0.7 * v * Math.sin(i * 0.9 + k * 2),
      ]),
    )
    kit.skin('Yün', rows, z > 4 ? tint : lerp(tint, [0, 0, 0], 0.35), {
      out: () => [0, 0, 1],
      uv: (p) => [p[0] * 0.01, p[1] * 0.01],
    })
  }
  kit.skin(
    'Yün',
    [2.8, 3.4, 4.6, 5.2].map((z, i) =>
      Array.from({ length: 9 }, (_, q) => [x + (w * q) / 8, [0, 1, 1, 0][i], z]),
    ),
    tint,
    { out: () => [0, 1, 0], uv: (p) => [p[0] * 0.01, p[2] * 0.01] },
  )
}
function brush(kit, x, tint, long, head) {
  kit.rod('Renk', [x, 0, 2.6], [x, -long, 2.6], 1, tint, { around: 8, end: 1.3, gloss: 0.12 })
  kit.at(
    [x, -long, 2.6],
    [
      [1, 0, 0],
      [0, -1, 0],
      [0, 0, 1],
    ],
    () => {
      kit.box('Renk', [-head / 2, head / 2], [0, 5], [-2, 1], BLACK, { soft: 0.4, ...flat })
      kit.box('Renk', [-head / 2 + 0.3, head / 2 - 0.3], [0.3, 4.7], [1, 5], lerp(tint, WHITE, 0.5), {
        ...flat,
        cell: 3,
      })
    },
  )
}
function trigger(kit, [x, z], tint, liquid) {
  // A bottle with a spray head, its nozzle toward the viewer.
  kit.at(
    [x, z, 7],
    [
      [1, 0, 0],
      [0, 0, 1],
      [0, 1, 0],
    ],
    () => {
      kit.lathe(
        'Renk',
        [
          [3.7, 0],
          [3.9, 0.6],
          [3.9, 14],
          [3.2, 16.6],
          [1.5, 18.4],
          [1.5, 20],
        ],
        (a) => (a < 3 ? liquid : lerp(liquid, WHITE, 0.4)),
        { around: 14, gloss: 0.25 },
      )
      kit.lathe(
        'Renk',
        [
          [3.96, 3.4],
          [3.96, 11.4],
        ],
        WHITE,
        { around: 14 },
      )
      kit.lathe(
        'Renk',
        [
          [3.98, 6],
          [3.98, 9],
        ],
        tint,
        { around: 14 },
      )
      kit.lathe(
        'Renk',
        [
          [2, 19.4],
          [2, 21.6],
          [1.4, 22],
        ],
        tint,
        { around: 12 },
      )
      kit.box('Renk', [-1.3, 1.3], [-3, 5], [22, 25], tint, { soft: 0.5, gloss: 0.12, ...flat })
      kit.tube(
        'Renk',
        [
          [0, 3.4, 22.4],
          [0, 4.4, 20],
          [0, 3.6, 17.6],
        ],
        0.55,
        tint,
        { around: 6 },
      )
      kit.box('Renk', [-0.8, 0.8], [5, 6.2], [22.8, 24.4], BLACK, flat)
    },
  )
}
function canister(kit, x, tint, name) {
  // Five litres of shampoo.
  kit.box('Renk', [x, x + 18], [0, 23], [1, 13], tint, { soft: 1.6, gloss: 0.15 })
  kit.box('Renk', [x + 1.4, x + 16.6], [4, 16], [13, 13.15], WHITE, flat)
  kit.at([x + 9, 8, 13.15], AXES, () => write(kit, name, 3, 0.55, lerp(tint, [0, 0, 0], 0.4)))
  kit.tube(
    'Renk',
    [
      [x + 3, 22, 7],
      [x + 4, 26.4, 7],
      [x + 11, 26.4, 7],
      [x + 12, 22, 7],
    ],
    1.1,
    tint,
    { around: 7 },
  )
  kit.rod('Renk', [x + 15, 22.6, 7], [x + 15, 26, 7], 1.9, RED, { around: 12 })
}
function tyre(kit) {
  const r = 31.6,
    profile = [
      [21, -9.6],
      [24, -10.8],
      [28.6, -10.6],
      [30.8, -9.2],
      [r, -7],
    ]
  for (const z of [-4.4, 0, 4.4])
    profile.push([r, z - 0.6], [r - 0.9, z - 0.5], [r - 0.9, z + 0.5], [r, z + 0.6])
  profile.push([r, 7], [30.8, 9.2], [28.6, 10.6], [24, 10.8], [21, 9.6])
  kit.lathe('Renk', profile, RUBBER, { around: 36, gloss: 0.05 })
  kit.lathe(
    'Renk',
    [
      [21.4, 9.4],
      [20.6, 10],
      [19.6, 8],
      [18.8, -8],
    ],
    STEEL,
    { around: 36, gloss: 0.3 },
  )
  for (let k = 0; k < 5; k++) {
    const a = (k / 5) * 2 * Math.PI + 0.3,
      [c, s] = [Math.cos(a), Math.sin(a)]
    kit.at(
      [0, 0, 0],
      [
        [c, s, 0],
        [-s, c, 0],
        [0, 0, 1],
      ],
      () => {
        kit.prism(
          'Renk',
          [
            [3, -3.4],
            [20, -2],
            [20, 2],
            [3, 3.4],
          ],
          [3, 6.4],
          paint(136, 140, 146),
          { gloss: 0.3, side: DARK },
        )
      },
    )
  }
  kit.lathe(
    'Renk',
    [
      [5, 2],
      [5, 7],
      [4.4, 7.6],
      [0, 7.6],
    ],
    paint(136, 140, 146),
    { around: 18, gloss: 0.3 },
  )
  kit.lathe(
    'Renk',
    [
      [18.8, 0],
      [0, 0],
    ],
    BLACK,
    { around: 18 },
  )
}

export function washing(kit) {
  // 1. A rail of ribbed aluminium along the wall, y 300…640, with everything within reach.
  const [y0, y1, z0, z1] = [300, 640, 58, 178]
  for (let z = z0; z < z1 - 1; z += 12) {
    kit.box('Renk', [WALL, WALL + 1.6], [y0, y1], [z + 0.8, z + 11.2], paint(176, 180, 184), {
      cell: 24,
      gloss: 0.12,
      shade: false,
    })
    kit.box('Renk', [WALL, WALL + 0.5], [y0, y1], [z - 0.8, z + 0.8], BLACK, { cell: 60, shade: false })
  }
  for (const y of [y0 - 2, y1])
    kit.box('Renk', [WALL, WALL + 2.4], [y, y + 2], [z0 - 1, z1], DARK, { shade: false, gloss: 0.1 })
  kit.box('Renk', [WALL, WALL + 2.4], [y0 - 2, y1 + 2], [z1, z1 + 2], DARK, {
    shade: false,
    gloss: 0.1,
    cell: 60,
  })
  onWall(kit, 0, 0, () => {
    // Upper shelf with bottles, folded cloths and a polishing machine.
    const shelf = (a, b, z, deep) => {
      kit.box('Renk', [-b, -a], [z - 1.4, z], [1.6, deep], paint(150, 154, 158), {
        cell: 24,
        gloss: 0.15,
      })
      kit.box('Renk', [-b, -a], [z, z + 2.4], [deep - 0.8, deep], paint(150, 154, 158), {
        gloss: 0.15,
        ...flat,
        cell: 60,
      })
    }
    shelf(312, 470, 142, 17)
    const liquids = [
      paint(70, 160, 210),
      paint(214, 120, 170),
      paint(120, 190, 90),
      paint(236, 170, 60),
      paint(196, 60, 60),
      paint(150, 120, 200),
      paint(222, 222, 214),
      paint(70, 160, 210),
    ]
    liquids.forEach((tint, k) =>
      trigger(
        kit,
        [-(324 + k * 10.4), 142],
        [RED, BLACK, BLUE, BLACK, YELLOW, BLACK, BLUE, RED][k],
        tint,
      ),
    )
    for (let k = 0; k < 4; k++)
      kit.at(
        [-(414 + k * 7.6), 142, 9],
        [
          [1, 0, 0],
          [0, 0, 1],
          [0, 1, 0],
        ],
        () =>
          spray(
            kit,
            [0, 0, 0],
            [paint(40, 40, 44), paint(200, 60, 40), paint(40, 90, 150), paint(220, 190, 40)][k],
            BLACK,
            3,
            17,
          ),
      )
    for (let k = 0; k < 5; k++) {
      kit.box(
        'Yün',
        [-468, -446],
        [142 + k * 3.1, 144.8 + k * 3.1],
        [2.6, 15.4],
        [BLUE, YELLOW, GREEN, paint(224, 224, 218), RED][k],
        { soft: 1, ...flat },
      )
    }
    // Lower shelf with shampoo, wax and sponges.
    shelf(312, 452, 100, 17)
    canister(kit, -334, paint(66, 122, 188), 'ŞAMPUAN')
    canister(kit, -356, paint(214, 116, 44), 'CİLA')
    canister(kit, -378, paint(84, 150, 92), 'JANT')
    for (const [k, tint] of [YELLOW, paint(64, 130, 200), YELLOW].entries())
      kit.box('Yün', [-(396 + k * 6.4), -(390.4 + k * 6.4)], [100, 109], [2, 15], tint, {
        soft: 1.3,
        ...flat,
      })
    for (const [k, tint] of [paint(196, 34, 40), paint(30, 30, 34), paint(222, 200, 120)].entries()) {
      kit.at(
        [-(422 + (k % 2) * 13), 100 + (k > 1 ? 5.6 : 0), 9],
        [
          [1, 0, 0],
          [0, 0, 1],
          [0, 1, 0],
        ],
        () =>
          kit.lathe(
            'Renk',
            [
              [5, 0],
              [5.2, 4],
              [5.4, 4],
              [5.4, 5.6],
              [5.4, 5.6],
              [0, 5.6],
            ],
            (a) => (a > 1 ? BLACK : tint),
            { around: 18, gloss: 0.3 },
          ),
      )
    }
    // Cloths over a bar.
    kit.rod('Renk', [-632, 156, 4], [-482, 156, 4], 0.8, STEEL, { around: 8, gloss: 0.4 })
    for (const x of [-630, -557, -484])
      kit.rod('Renk', [x, 156, 1.6], [x, 156, 4], 0.9, STEEL, { around: 6 })
    ;[BLUE, YELLOW, paint(222, 222, 216), GREEN, paint(196, 80, 60), BLUE].forEach((tint, k) =>
      kit.at([0, 155.4, 0], AXES, () => towel(kit, -(505 + k * 24.4), 21, 27 + (k % 3) * 4, tint, k)),
    )
    // Brushes, a squeegee, a mitt and the foam lance on hooks.
    kit.at([0, 116, 0], AXES, () => {
      for (const x of [-488, -502, -516, -546, -574, -604])
        kit.rod('Renk', [x, 0, 1.6], [x, 0, 5], 0.45, STEEL, { around: 6 })
      brush(kit, -488, BLUE, 26, 6)
      brush(kit, -502, RED, 22, 5)
      brush(kit, -516, YELLOW, 30, 8)
      kit.rod('Renk', [-546, 0, 2.6], [-546, -24, 2.6], 1.1, BLACK, { around: 8 })
      kit.box('Renk', [-560, -532], [-27, -24], [1.8, 3.6], STEEL, { gloss: 0.3, ...flat })
      kit.box('Renk', [-560.4, -531.6], [-30, -27], [2.4, 3], BLACK, flat)
      const mitt = rounded(
        [
          [-582, 0],
          [-566, 0],
          [-565, -20],
          [-568, -27],
          [-580, -27],
          [-583, -20],
        ],
        4,
        4,
      )
      kit.prism('Yün', mitt, [1.8, 6], paint(70, 120, 190), { side: paint(52, 92, 150) })
      // Foam gun: a clear bottle under a brass head.
      kit.tube(
        'Renk',
        [
          [-618, -4, 4],
          [-600, -4, 4],
          [-590, -5, 4],
        ],
        (a) => [1.2, 1.4, 1.8][a],
        STEEL,
        { around: 8, gloss: 0.3 },
      )
      kit.rod('Renk', [-604, -5, 4], [-604, -9, 4], 2.2, BLACK, { around: 12 })
      kit.rod('Renk', [-604, -9, 4], [-604, -26, 4], 4.4, paint(206, 220, 226), {
        around: 14,
        gloss: 0.3,
      })
      kit.rod('Renk', [-604, -17, 4], [-604, -26.1, 4], 4.5, paint(214, 120, 170), {
        around: 14,
        gloss: 0.2,
      })
    })
  })
  // 2. Two buckets under the rail: one to wash, one to rinse.
  kit.at([-579, 430, FLOOR], AXES, () => bucket(kit, paint(38, 40, 44), 'YIKA', paint(214, 224, 230)))
  kit.at([-579, 466, FLOOR], AXES, () =>
    bucket(kit, paint(44, 104, 172), 'DURULA', paint(110, 150, 170)),
  )
  // 3. Broom, mop and a long wash brush toward the rear.
  onWall(kit, 0, 0, () => {
    kit.box('Meşe', [-282, -206], [112, 118], [0, 2.4], [214, 136, 70], { grain: 'x', ...flat })
    for (const [x, tint, head] of [
      [-218, paint(208, 132, 66), 30],
      [-244, BLUE, 22],
      [-270, STEEL, 24],
    ]) {
      kit.rod('Renk', [x, 124, 5], [x, -26, 7], 1.2, tint, { around: 8, gloss: 0.12 })
      kit.tube(
        'Renk',
        [
          [x - 2.4, 115, 2.4],
          [x - 2.4, 115, 7],
          [x + 2.4, 115, 7],
          [x + 2.4, 115, 2.4],
        ],
        0.6,
        DARK,
        { around: 6 },
      )
      if (x === -218) {
        kit.box('Meşe', [x - 15, x + 15], [-28, -24], [3, 11], [180, 100, 44], {
          grain: 'x',
          soft: 0.5,
          ...flat,
        })
        for (let k = 0; k < 10; k++)
          kit.box(
            'Renk',
            [x - 14.4 + k * 2.9, x - 12 + k * 2.9],
            [-42, -28],
            [3.4, 10.6],
            lerp(paint(196, 150, 70), paint(150, 108, 44), (k % 3) / 2),
            flat,
          )
      } else if (x === -244) {
        for (let k = 0; k < 14; k++) {
          const a = (k / 14) * 2 * Math.PI
          kit.tube(
            'Yün',
            [
              [x, -24, 7],
              [x + 5 * Math.cos(a), -30, 7 + 3.4 * Math.sin(a)],
              [x + 9 * Math.cos(a), -42.4, 7.6 + 4.6 * Math.sin(a)],
            ],
            1.1,
            paint(218, 216, 206),
            { around: 5 },
          )
        }
        kit.rod('Renk', [x, -20, 7], [x, -27, 7], 2.6, BLUE, { around: 10, end: 3.4 })
      } else {
        kit.box('Renk', [x - 12, x + 12], [-31, -26], [2.4, 10], BLACK, { soft: 0.6, ...flat })
        kit.box('Renk', [x - 11.6, x + 11.6], [-40, -31], [2.8, 9.6], paint(70, 130, 200), {
          ...flat,
          cell: 4,
        })
      }
    }
  })
  // 4. Front corner: hose reel with a tap, pressure washer and vacuum.
  onWall(kit, 706, 92, () => {
    kit.prism(
      'Renk',
      rounded(
        [
          [-8, -22],
          [8, -22],
          [8, 22],
          [-8, 22],
        ],
        3,
      ),
      [0, 2.4],
      DARK,
      { gloss: 0.1 },
    )
    for (const z of [3, 17])
      kit.prism('Renk', circle(21, 32), [z, z + 1], DARK, {
        gloss: 0.12,
        holes: z > 3 ? [circle(8, 16)] : [],
      })
    for (let k = 0; k < 3; k++) coil(kit, 18.6 - k * 2.6, 6, 1.25, GREEN, 5)
    kit.prism('Renk', circle(9, 20), [4, 18.6], DARK, { gloss: 0.1 })
    kit.tube(
      'Renk',
      [
        [0, 0, 18.6],
        [0, 0, 21],
        [10, 0, 21],
        [10, 0, 26],
      ],
      1,
      STEEL,
      { around: 7 },
    )
    kit.rod('Renk', [10, 0, 23], [10, 0, 29], 1.8, BLACK, { around: 10 })
    // The free end hangs down to its nozzle.
    kit.tube(
      'Renk',
      [
        [-19, -2, 9],
        [-21, -16, 9],
        [-20, -44, 8],
        [-20, -58, 7],
      ],
      1.25,
      GREEN,
      { around: 8 },
    )
    kit.tube(
      'Renk',
      [
        [-20, -58, 7],
        [-20, -66, 7],
        [-20, -72, 7],
      ],
      (a) => [1.7, 2.1, 1.2][a],
      YELLOW,
      { around: 10 },
    )
    kit.rod('Renk', [18, -40, 0], [18, -40, 7], 1.5, paint(196, 160, 80), { around: 10, gloss: 0.4 })
    kit.tube(
      'Renk',
      [
        [18, -40, 6],
        [18, -41, 9],
        [18, -46, 9],
      ],
      1.3,
      paint(196, 160, 80),
      { around: 8, gloss: 0.4 },
    )
    kit.box('Renk', [15, 21], [-36.6, -35.6], [5, 7], RED, flat)
  })
  kit.at(
    [-572, 800, FLOOR],
    [
      [0, -1, 0],
      [1, 0, 0],
      [0, 0, 1],
    ],
    () => pressure(kit),
  )
  kit.at(
    [-572, 744, FLOOR],
    [
      [0, -1, 0],
      [1, 0, 0],
      [0, 0, 1],
    ],
    () => vacuum(kit),
  )
  // 5. A steel channel in the floor carries the water away.
  kit.box('Renk', [-540, -224], [772, 786], [FLOOR - 1, FLOOR + 0.25], DARK, { cell: 40, ...flat })
  for (let k = 0; k < 62; k++)
    kit.box(
      'Renk',
      [-538.4 + k * 5.06, -535.2 + k * 5.06],
      [773.4, 784.6],
      [FLOOR + 0.25, FLOOR + 0.45],
      paint(140, 144, 148),
      { ...flat, skip: '-z' },
    )
  // 6. Winter tyres on a rack in the place of the front window.
  for (const z of [30, 98]) {
    for (const y of [815, 836])
      kit.rod('Renk', [-176, y, z - 27.4], [-34, y, z - 27.4], 1.4, DARK, { around: 8, gloss: 0.1 })
    for (const x of [-139, -72])
      kit.at(
        [x, 826.6, z + 1.2],
        [
          [1, 0, 0],
          [0, 0, 1],
          [0, -1, 0],
        ],
        () => tyre(kit),
      )
  }
  for (const x of [-175, -35]) {
    kit.box('Renk', [x - 1.6, x + 1.6], [839, 844], [-10, 84], DARK, { gloss: 0.08 })
    for (const z of [2.6, 70.6])
      kit.box('Renk', [x - 1.4, x + 1.4], [813, 839], [z - 1.4, z + 1.4], DARK, {
        gloss: 0.08,
        ...flat,
      })
  }
  // 7. A fire extinguisher beside the door to the house.
  kit.at([-20, 742, 16], AXES, () => {
    kit.lathe(
      'Renk',
      [
        [6, 0],
        [7, 1.4],
        [7, 34],
        [5, 38.6],
        [2, 40],
      ],
      RED,
      { around: 22, gloss: 0.3 },
    )
    kit.lathe(
      'Renk',
      [
        [7.05, 10],
        [7.05, 25],
      ],
      WHITE,
      { around: 22, from: 1.9, to: 4.4 },
    )
    kit.rod('Renk', [0, 0, 39], [0, 0, 44], 2, STEEL, { around: 10 })
    kit.box('Renk', [-11, 2], [-1, 1], [44, 45.4], BLACK, flat)
    kit.box('Renk', [-9, 2], [-1, 1], [41, 42], BLACK, flat)
    kit.tube(
      'Renk',
      [
        [0, 2, 41],
        [0, 9, 38],
        [-1, 10, 24],
        [-2, 9.4, 10],
      ],
      1,
      BLACK,
      { around: 7 },
    )
    kit.box('Renk', [6, 12], [-3, 3], [18, 22], DARK, flat)
  })
}
