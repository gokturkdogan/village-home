// The workshop of the garage: two benches with drawers, a perforated tool wall, machines and
// shelves. Bench tops stand on z 54, 98 cm above the floor.
import { OAK, paint, random } from './avlu-sekil.mjs'
import { circle, lerp, rounded, write } from './avlu-kati.mjs'

const FLOOR = -44,
  TOP = 54,
  STEEL = paint(172, 176, 181),
  DARK = paint(46, 48, 52),
  BLACK = paint(26, 26, 28),
  CABINET = paint(62, 67, 73),
  RED = paint(188, 40, 32),
  YELLOW = paint(236, 176, 28),
  GREEN = paint(40, 122, 78),
  BLUE = paint(36, 84, 156),
  WOOD = OAK.map((v) => v * 1.35),
  TOPS = [226, 146, 76],
  AXES = [
    [1, 0, 0],
    [0, 1, 0],
    [0, 0, 1],
  ]
const flat = { shade: false }
// Draws upright on a wall: local x to the right of the viewer, y up, z into the room.
const onRight = (kit, y, z, draw, x = -13) =>
  kit.at(
    [x, y, z],
    [
      [0, 1, 0],
      [0, 0, 1],
      [-1, 0, 0],
    ],
    draw,
  )
const onRear = (kit, x, z, draw, y = 75) =>
  kit.at(
    [x, y, z],
    [
      [1, 0, 0],
      [0, 0, 1],
      [0, 1, 0],
    ],
    draw,
  )

// A cabinet that opens toward local z. It spans x 0…wide and y 0…high.
function drawers(kit, wide, high, deep, count, body, front, grain) {
  const mat = grain ? 'Meşe' : 'Renk',
    gloss = grain ? 0 : 0.08
  kit.box(mat, [0, wide], [5, high], [0, deep], body, { cell: 30, gloss, grain: 'y' })
  kit.box('Renk', [2, wide - 2], [0, 5], [2, deep - 6], BLACK)
  // Shallow drawers above, deeper ones below.
  const sizes = Array.from({ length: count }, (_, k) => 1 + 0.34 * (count - 1 - k)),
    sum = sizes.reduce((a, b) => a + b, 0)
  let y = 6
  sizes.forEach((size, k) => {
    const h = ((high - 7) * size) / sum
    kit.box(mat, [1.2, wide - 1.2], [y + 0.5, y + h - 0.5], [deep, deep + 2], front, {
      cell: 30,
      gloss,
      grain: 'x',
      soft: 0.35,
      offset: [k * 0.17, k * 0.31],
      ...flat,
    })
    // A folded grip along the upper edge with its shadow line.
    kit.box(
      'Renk',
      [wide * 0.14, wide * 0.86],
      [y + h - 4.4, y + h - 3.2],
      [deep + 2, deep + 4],
      STEEL,
      { gloss: 0.25, ...flat },
    )
    kit.box(
      'Renk',
      [wide * 0.14, wide * 0.86],
      [y + h - 5, y + h - 4.4],
      [deep + 2, deep + 2.1],
      BLACK,
      flat,
    )
    kit.box(
      'Renk',
      [wide * 0.14, wide * 0.86],
      [y + h - 3.4, y + h - 3.2],
      [deep + 3.8, deep + 4.4],
      STEEL,
      { gloss: 0.25, ...flat },
    )
    if (!grain && k === count - 1)
      kit.at([wide - 5, y + h - 8.5, deep + 2], AXES, () =>
        kit.lathe(
          'Renk',
          [
            [1, 0],
            [1, 0.5],
            [0, 0.5],
          ],
          STEEL,
          { around: 10 },
        ),
      )
    y += h
  })
}
// Hand tools. Each hangs from its local origin and lies about 2 cm in front of the wall.
const bar = (kit, outline, tint, z = [1, 1.6], gloss = 0.3) =>
  kit.prism('Renk', outline, z, tint, { gloss })
const grip = (kit, points, r, tint) => kit.tube('Renk', points, r, tint, { around: 8, gloss: 0.12 })
function peg(kit, x = 0, y = 0) {
  kit.rod('Renk', [x, y, 0], [x, y, 4], 0.35, STEEL, { around: 6, gloss: 0.2 })
}
function hammer(kit, head = STEEL, wide = 11, long = 31) {
  peg(kit, -2.4, -2.4)
  peg(kit, 2.4, -2.4)
  kit.rod('Renk', [-wide / 2, 0, 2.6], [-wide / 2 + 3.4, 0, 2.6], 1.75, head, {
    around: 12,
    gloss: 0.4,
  })
  kit.box('Renk', [-wide / 2 + 3.4, 1.8], [-1.3, 1.4], [1.3, 3.9], head, {
    soft: 0.3,
    gloss: 0.35,
    ...flat,
  })
  // The claw bends down in two fingers.
  for (const z of [1.7, 3.5])
    kit.tube(
      'Renk',
      [
        [1.6, 0.4, z],
        [4.4, 0, z],
        [6.4, -1.8, z],
      ],
      (a) => [0.95, 0.75, 0.3][a],
      head,
      { around: 6, gloss: 0.35 },
    )
  kit.tube(
    'Meşe',
    [
      [0, 1.8, 2.6],
      [0, -long * 0.4, 2.6],
      [0, -long * 0.75, 2.6],
      [0, -long, 2.6],
    ],
    (a) => [1, 0.95, 1.35, 1.15][a],
    [208, 132, 66],
    { around: 8, flat: 0.8 },
  )
}
function mallet(kit) {
  peg(kit, -3)
  peg(kit, 3)
  kit.box('Renk', [-6.5, 6.5], [0.4, 8.6], [0.6, 7], BLACK, { soft: 0.9, gloss: 0.05, ...flat })
  kit.rod('Meşe', [0, 0.6, 3.6], [0, -25, 3.6], 1.35, [208, 132, 66], { around: 8, end: 1.6 })
}
function spanner(kit, long, w) {
  const jaw = w * 1.15,
    ring = w * 0.95
  peg(kit)
  const outer = circle(ring, 16),
    hole = circle(ring * 0.55, 6).reverse()
  kit.prism('Renk', outer, [1, 2.1], STEEL, { holes: [hole], gloss: 0.45 })
  bar(
    kit,
    [
      [-w * 0.42, -ring * 0.8],
      [w * 0.42, -ring * 0.8],
      [w * 0.36, -long + jaw],
      [-w * 0.36, -long + jaw],
    ],
    STEEL,
    [1.2, 1.9],
    0.45,
  )
  // The open end, turned by fifteen degrees.
  const [c, s] = [Math.cos(0.26), Math.sin(0.26)]
  bar(
    kit,
    [
      [-0.55, 0.9],
      [0.55, 0.9],
      [1, 0.2],
      [0.86, -0.8],
      [0.42, -1.15],
      [0.42, -0.15],
      [-0.42, -0.15],
      [-0.42, -1.15],
      [-0.86, -0.8],
      [-1, 0.2],
    ].map(([x, y]) => [(x * c - y * s) * jaw, -long + (x * s + y * c) * jaw]),
    STEEL,
    [1, 2.1],
    0.45,
  )
}
function driver(kit, tint, long = 21, thick = 1.35) {
  // Stands in a rail with its blade down.
  kit.tube(
    'Renk',
    [
      [0, 9, 3],
      [0, 8.4, 3],
      [0, 4, 3],
      [0, 0.8, 3],
      [0, 0, 3],
    ],
    (a) => thick * [0.6, 1, 0.86, 1, 0.55][a],
    tint,
    { around: 8, gloss: 0.2 },
  )
  kit.tube(
    'Renk',
    [
      [0, 5.6, 3],
      [0, 3, 3],
    ],
    thick * 1.02,
    BLACK,
    { around: 8 },
  )
  kit.rod('Renk', [0, 0, 3], [0, 9 - long, 3], 0.32, STEEL, { around: 6, gloss: 0.4 })
}
function pliers(kit, tint, long = 19, nose = 5) {
  peg(kit, 0, -nose - 1)
  for (const w of [-1, 1]) {
    bar(
      kit,
      [
        [0, 0],
        [w * 1, -0.6],
        [w * 1.8, -nose],
        [w * 1.5, -nose - 2.8],
        [0, -nose - 2.4],
      ],
      STEEL,
      [1.2, 2.6],
    )
    grip(
      kit,
      [
        [w * 0.8, -nose - 2, 1.9],
        [w * 2.5, -nose - 5, 1.9],
        [w * 2.9, -long * 0.75, 1.9],
        [w * 1.9, -long, 1.9],
      ],
      0.85,
      tint,
    )
  }
  kit.at([0, -nose - 1.2, 2.6], AXES, () =>
    kit.lathe(
      'Renk',
      [
        [1, 0],
        [0.8, 0.5],
        [0, 0.5],
      ],
      DARK,
      { around: 10 },
    ),
  )
}
function saw(kit) {
  peg(kit, 5, -4)
  bar(
    kit,
    [
      [0, 0],
      [10, 1.4],
      [52, -2.4],
      [52, -5.8],
      [10, -11.4],
    ],
    STEEL,
    [1.2, 1.45],
    0.4,
  )
  const teeth = Array.from({ length: 27 }, (_, k) => {
    const x = 10 + k * 1.56,
      y = -11.4 + ((x - 10) / 42) * 5.6
    return [
      [x, y],
      [x + 0.7, y - 0.8],
      [x + 1.5, y + 0.2],
    ]
  })
  for (const t of teeth) kit.prism('Renk', t, [1.2, 1.4], STEEL, { backs: false })
  kit.prism(
    'Meşe',
    rounded(
      [
        [-7, 1.5],
        [3, 3.4],
        [11, 0.4],
        [10.4, -9.6],
        [1, -13],
        [-7.5, -11.5],
        [-4.6, -5],
      ],
      1.8,
      3,
    ),
    [0.4, 2.9],
    [196, 112, 50],
    {
      holes: [
        rounded(
          [
            [-1.6, -2.4],
            [3.4, -1.2],
            [4, -7.6],
            [-2, -9.4],
          ],
          1.4,
          3,
        ),
      ],
    },
  )
}
function hacksaw(kit) {
  peg(kit, 12, 0.6)
  kit.tube(
    'Renk',
    [
      [0, -8, 2],
      [0, 0, 2],
      [32, 0, 2],
      [32, -8.4, 2],
    ],
    0.65,
    RED,
    { around: 6, gloss: 0.2 },
  )
  bar(
    kit,
    [
      [-0.6, -8],
      [32.6, -8],
      [32.6, -9.2],
      [-0.6, -9.2],
    ],
    STEEL,
    [1.8, 2.05],
  )
  grip(
    kit,
    [
      [-0.4, -7, 2],
      [-3.4, -10, 2],
      [-4.4, -15, 2],
    ],
    1.5,
    BLACK,
  )
}
function level(kit, long = 58) {
  kit.box('Renk', [0, long], [-5.6, 0], [0.8, 3], YELLOW, { soft: 0.25, gloss: 0.12, ...flat })
  for (const x of [6, long / 2, long - 6]) {
    kit.prism(
      'Renk',
      x === long / 2
        ? rounded(
            [
              [x - 3.4, -4.4],
              [x + 3.4, -4.4],
              [x + 3.4, -1.6],
              [x - 3.4, -1.6],
            ],
            0.8,
            3,
          )
        : circle(1.8, 14, [x, -2.8]),
      [3, 3.1],
      BLACK,
      { backs: false },
    )
    kit.rod(
      'Renk',
      x === long / 2 ? [x - 2.4, -3, 3.2] : [x, -4.2, 3.2],
      x === long / 2 ? [x + 2.4, -3, 3.2] : [x, -1.4, 3.2],
      0.55,
      paint(182, 226, 70),
      { around: 6 },
    )
  }
}
function square(kit) {
  peg(kit, 1, 0)
  kit.box('Meşe', [-1.4, 1.4], [-15, 1.2], [0.8, 2.8], [140, 66, 28], { ...flat, grain: 'y' })
  kit.box('Renk', [1.4, 26], [-3.2, 0.6], [1.5, 1.8], STEEL, { gloss: 0.4, ...flat })
}
function clampTool(kit, long = 42) {
  peg(kit, 0, 0.8)
  kit.box('Renk', [-0.9, 0.9], [-long, 0], [1.4, 2.2], STEEL, { gloss: 0.35, ...flat })
  for (const [y, w] of [
    [-1.4, 1],
    [-long * 0.45, 0.92],
  ]) {
    kit.box('Renk', [-1.4, 9.4 * w], [y - 1.6, y + 1.2], [0.8, 2.8], RED, {
      soft: 0.3,
      gloss: 0.12,
      ...flat,
    })
    if (w === 1) kit.rod('Renk', [8.2, y - 1.4, 1.8], [8.2, y - 2.8, 1.8], 1.3, BLACK, { around: 10 })
  }
  kit.rod('Renk', [7.4, -long * 0.45 + 4, 1.8], [7.4, -long * 0.45 - 6, 1.8], 0.55, STEEL, {
    around: 8,
  })
  kit.rod('Meşe', [7.4, -long * 0.45 - 6, 1.8], [7.4, -long * 0.45 - 15, 1.8], 1.35, [208, 132, 66], {
    around: 8,
  })
}
function wrench(kit, long, tint) {
  peg(kit, 0, -long + 2)
  bar(
    kit,
    rounded(
      [
        [-1.2, 0],
        [1.2, 0],
        [1, -long],
        [-1, -long],
      ],
      0.5,
      2,
    ),
    tint ?? STEEL,
    [1, 2.2],
    0.35,
  )
  bar(
    kit,
    [
      [-2.6, -1],
      [2.4, -1.4],
      [3.4, 1.4],
      [3, 5.2],
      [1, 5.6],
      [0.9, 2.4],
      [-1.4, 2.4],
      [-1.6, 5.4],
      [-3.4, 4.6],
    ],
    STEEL,
    [0.8, 2.6],
    0.4,
  )
  kit.rod('Renk', [-1, 0.4, 2.7], [2, 0.4, 2.7], 0.85, DARK, { around: 8 })
}
function tape(kit) {
  kit.prism(
    'Renk',
    rounded(
      [
        [-4, -4],
        [4.2, -4],
        [4.2, 2],
        [1.6, 4.2],
        [-4, 4.2],
      ],
      1.4,
      3,
    ),
    [0.6, 4.4],
    YELLOW,
    { gloss: 0.15 },
  )
  kit.prism('Renk', circle(2.5, 16), [4.4, 4.7], BLACK, { backs: false })
  kit.box('Renk', [4.2, 5.4], [-4.2, -3.4], [1.4, 3.6], STEEL, flat)
}
function headset(kit) {
  peg(kit, 0, 7)
  kit.tube(
    'Renk',
    Array.from({ length: 11 }, (_, k) => [
      7.4 * Math.cos((k / 10) * Math.PI),
      7.6 * Math.sin((k / 10) * Math.PI),
      3.4,
    ]),
    0.8,
    BLACK,
    { around: 6 },
  )
  for (const w of [-1, 1])
    kit.rod('Renk', [w * 5.2, -1, 3.4], [w * 8.6, -1, 3.4], 3.9, YELLOW, {
      around: 14,
      gloss: 0.15,
      end: 3.2,
    })
}
// A cordless drill lying on its side of the wall or standing on a table: nose along x, y up.
export function drill(kit, tint) {
  kit.rod('Renk', [-7, 0, 0], [7, 0, 0], 3.5, tint, { around: 14, gloss: 0.15, end: 3.2 })
  kit.rod('Renk', [-9, 0, 0], [-7, 0, 0], 2.6, BLACK, { around: 14, end: 3.4 })
  kit.rod('Renk', [7, 0, 0], [10, 0, 0], 3, BLACK, { around: 14, end: 2.6 })
  kit.rod('Renk', [10, 0, 0], [13.6, 0, 0], 2.4, DARK, { around: 14, end: 1.3, gloss: 0.2 })
  kit.rod('Renk', [13.6, 0, 0], [22, 0, 0], 0.4, STEEL, { around: 6, gloss: 0.4 })
  kit.tube(
    'Renk',
    [
      [-1, -2, 0],
      [-2.4, -8, 0],
      [-3.4, -14, 0],
    ],
    (a) => [2.5, 2, 2.3][a],
    BLACK,
    { around: 10 },
  )
  kit.box('Renk', [1, 2.6], [-6, -3.4], [-0.8, 0.8], RED, flat)
  kit.box('Renk', [-9, 3.4], [-19.4, -14], [-3.8, 3.8], tint, { soft: 0.6, gloss: 0.12, ...flat })
  kit.box('Renk', [-8.4, 2.8], [-15.4, -14.6], [-4, 4], BLACK, flat)
}
function jar(kit, [x, y, z], r, h, tint, lid) {
  kit.at([x, y, z], AXES, () => {
    kit.lathe(
      'Renk',
      [
        [r, 0],
        [r, h * 0.62],
        [r, h * 0.62],
        [r * 0.98, h * 0.63],
        [r * 0.98, h * 0.86],
      ],
      (a) => (a < 2 ? tint : lerp(tint, [220, 226, 226], 0.6)),
      { around: 14, gloss: 0.3 },
    )
    kit.lathe(
      'Renk',
      [
        [r * 1.04, h * 0.86],
        [r * 1.04, h],
        [r * 1.04, h],
        [0, h],
      ],
      lid,
      { around: 14, gloss: 0.3 },
    )
  })
}
export function can(kit, [x, y, z], r, h, tint, label, lid = STEEL) {
  kit.at([x, y, z], AXES, () => {
    kit.lathe(
      'Renk',
      [
        [0, 0],
        [r, 0],
        [r, 0],
        [r, h * 0.16],
        [r, h * 0.16],
        [r, h * 0.84],
        [r, h * 0.84],
        [r, h],
      ],
      (a) => (a > 3 && a < 6 ? tint : a > 5 || a < 4 ? STEEL : label),
      { around: 18, gloss: 0.25 },
    )
    kit.lathe(
      'Renk',
      [
        [r, h],
        [r * 1.05, h + 0.3],
        [r * 1.05, h + 0.9],
        [r * 0.92, h + 0.9],
        [r * 0.9, h + 0.3],
        [0, h + 0.3],
      ],
      lid,
      { around: 18, gloss: 0.35 },
    )
  })
}
export function spray(kit, [x, y, z], tint, cap, r = 3.1, h = 19) {
  kit.at([x, y, z], AXES, () => {
    kit.lathe(
      'Renk',
      [
        [r, 0],
        [r, h * 0.76],
        [r * 0.9, h * 0.82],
        [r * 0.5, h * 0.86],
      ],
      (a) => (a < 2 ? tint : STEEL),
      { around: 14, gloss: 0.3 },
    )
    kit.lathe(
      'Renk',
      [
        [r * 0.82, h * 0.8],
        [r * 0.82, h],
        [r * 0.82, h],
        [0, h],
      ],
      cap,
      { around: 14, gloss: 0.2 },
    )
  })
}
// A plastic box with ribs, a lid with clips and a written label toward local z.
function crate(kit, wide, high, deep, tint, name, lid = lerp(tint, [10, 10, 12], 0.35)) {
  kit.box('Renk', [0, wide], [0, high * 0.86], [0, deep], tint, { soft: 0.7, gloss: 0.08, cell: 20 })
  kit.box('Renk', [-0.7, wide + 0.7], [high * 0.86, high], [-0.7, deep + 0.7], lid, {
    soft: 0.5,
    gloss: 0.1,
    ...flat,
  })
  for (const x of [wide * 0.2, wide * 0.8])
    kit.box('Renk', [x - 1.8, x + 1.8], [high * 0.68, high * 0.92], [deep, deep + 1.3], BLACK, {
      soft: 0.2,
      ...flat,
    })
  if (name) {
    kit.box(
      'Renk',
      [wide * 0.16, wide * 0.84],
      [high * 0.18, high * 0.5],
      [deep, deep + 0.15],
      paint(238, 236, 228),
      flat,
    )
    const size = Math.min(high * 0.17, (wide * 0.6) / (name.length * 0.72))
    kit.at([wide / 2, high * 0.34 - size / 2, deep + 0.15], AXES, () =>
      write(kit, name, size, size * 0.16, BLACK),
    )
  }
}
function carton(kit, wide, high, deep, spin) {
  const tint = lerp(paint(186, 142, 92), paint(168, 124, 78), spin)
  kit.box('Renk', [0, wide], [0, high], [0, deep], tint, { cell: 20 })
  kit.box(
    'Renk',
    [wide / 2 - 2.4, wide / 2 + 2.4],
    [high * 0.72, high + 0.1],
    [-0.1, deep + 0.1],
    paint(206, 176, 128),
    flat,
  )
  kit.box(
    'Renk',
    [wide * 0.1, wide * 0.36],
    [high * 0.16, high * 0.42],
    [deep, deep + 0.12],
    paint(236, 234, 228),
    flat,
  )
}

function shelves(kit, x0, x1, z, seed) {
  const r = random(seed),
    grain = { grain: 'x', cell: 26 }
  kit.box('Meşe', [x0, x1], [75, 121], [z, z + 4], TOPS, {
    ...grain,
    offset: [seed * 0.13, seed * 0.4],
    soft: 0.4,
  })
  for (const x of [x0 + 12, x1 - 12]) {
    kit.box('Renk', [x - 1.4, x + 1.4], [76, 78], [z - 26, z], DARK, { gloss: 0.08, ...flat })
    kit.box('Renk', [x - 1.4, x + 1.4], [76, 114], [z - 2, z], DARK, { gloss: 0.08, ...flat })
    kit.tube(
      'Renk',
      [
        [x, 77.6, z - 24],
        [x, 110, z - 2.2],
      ],
      0.9,
      DARK,
      { around: 6 },
    )
  }
  return {
    r,
    put: (x, draw) =>
      kit.at(
        [x, 82 + r() * 3, z + 4],
        [
          [1, 0, 0],
          [0, 0, 1],
          [0, 1, 0],
        ],
        draw,
      ),
    top: z + 4,
  }
}

export function workshop(kit) {
  // 1. The right bench along the house wall, x -79…-8, y 161…549.
  kit.box('Meşe', [-81, -8], [161, 549], [TOP - 7, TOP], TOPS, { cell: 18, grain: 'y', soft: 0.6 })
  const right = (y, draw) =>
    kit.at(
      [-8, y, FLOOR],
      [
        [0, 1, 0],
        [0, 0, 1],
        [-1, 0, 0],
      ],
      draw,
    )
  const high = TOP - 7 - FLOOR
  for (const y of [162, 267, 477])
    right(y, () => drawers(kit, 71, high, 62, y === 267 ? 3 : 5, CABINET, paint(74, 80, 87)))
  // Between two cabinets stay an open bay with a low board and the bench legs.
  for (const y of [235, 340, 474])
    kit.box('Meşe', [-76, -70], [y, y + 5], [FLOOR, TOP - 7], WOOD, { grain: 'z', cell: 30 })
  kit.box('Meşe', [-72, -8], [345, 474], [FLOOR + 14, FLOOR + 18], WOOD, { grain: 'y', cell: 26 })
  for (const [y, w, h, tint, name] of [
    [352, 46, 30, paint(64, 96, 128), 'BOYA'],
    [406, 58, 34, paint(150, 154, 156), 'ELEKTRİK'],
  ])
    kit.at(
      [-60, y, FLOOR + 18],
      [
        [0, 1, 0],
        [0, 0, 1],
        [-1, 0, 0],
      ],
      () => kit.at([0, 0, -44], AXES, () => crate(kit, w, h, 44, tint, name)),
    )

  // 2. The tool wall: an oak frame around perforated steel sheets.
  const [y0, y1, z0, z1] = [161, 549, 70, 184]
  kit.box('Renk', [-11, -8], [y0, y1], [z0, z1], paint(156, 160, 162), { cell: 22, gloss: 0.05 })
  for (const [a, b] of [
    [z0 - 5, z0],
    [z1, z1 + 5],
  ])
    kit.box('Meşe', [-14, -8], [y0 - 5, y1 + 5], [a, b], WOOD, { grain: 'y', cell: 40 })
  for (const y of [y0 - 5, 290, 420, y1])
    kit.box('Meşe', [-14, -8], [y, y + 5], [z0, z1], WOOD, { grain: 'z', cell: 40 })
  onRight(
    kit,
    0,
    0,
    () => {
      for (let y = y0 + 5; y < y1 - 2; y += 6.4) {
        if ((y > 287 && y < 298) || (y > 417 && y < 428)) continue
        for (let z = z0 + 5; z < z1 - 2; z += 6.4)
          kit.prism('Renk', circle(0.62, 4, [y, z]), [0, 0.08], paint(70, 72, 74), { backs: false })
      }
    },
    -11,
  )
  // A light bar over the bench, part of the same run of oak.
  kit.box('Meşe', [-43, -8], [154, 556], [189, 193], TOPS, { grain: 'y', cell: 26, soft: 0.4 })
  kit.box('Renk', [-40, -34], [166, 544], [187.6, 189], STEEL, { ...flat, cell: 60 })
  kit.box('Renk', [-39.2, -34.8], [168, 542], [187, 187.6], [255, 255, 250], {
    ...flat,
    gloss: -1,
    cell: 60,
  })
  const hang = (y, z, draw) => onRight(kit, y, z, draw, -11)
  // First field: striking and cutting tools.
  hang(176, 176, () => hammer(kit))
  hang(192, 176, () => hammer(kit, DARK, 12, 34))
  hang(207, 176, () => hammer(kit, STEEL, 9, 26))
  hang(222, 168, () => mallet(kit))
  hang(238, 178, () => clampTool(kit, 46))
  hang(254, 178, () => clampTool(kit, 46))
  hang(270, 178, () => clampTool(kit, 38))
  hang(171, 130, () => saw(kit))
  hang(236, 126, () => hacksaw(kit))
  hang(176, 104, () => square(kit))
  hang(214, 104, () => tape(kit))
  hang(230, 104, () => tape(kit))
  hang(250, 100, () => headset(kit))
  hang(272, 104, () => pliers(kit, BLUE, 20, 6))
  // Second field: spanners by size, screwdrivers in their rail and pliers.
  for (let k = 0; k < 11; k++)
    hang(302 + k * 9.6, 178, () => spanner(kit, 34 - k * 2.1, 2.7 - k * 0.13))
  onRight(
    kit,
    296,
    118,
    () => {
      kit.box('Renk', [2, 118], [0, 1.6], [0, 5.4], DARK, { gloss: 0.1, ...flat })
      ;[RED, RED, BLUE, YELLOW, GREEN, RED, BLACK, BLUE, YELLOW, GREEN, RED, BLACK].forEach((tint, k) =>
        kit.at([8 + k * 9.4, 1.6, 0], AXES, () =>
          driver(kit, tint, 25 - (k % 6) * 1.7, 1.55 - (k % 3) * 0.16),
        ),
      )
    },
    -11,
  )
  for (const [k, tint] of [RED, BLUE, YELLOW, RED, GREEN].entries())
    hang(306 + k * 15, 98, () => pliers(kit, tint, 19 + (k % 2) * 3, 4 + (k % 3) * 1.6))
  hang(382, 92, () => wrench(kit, 20))
  hang(396, 90, () => wrench(kit, 16, RED))
  hang(410, 88, () => wrench(kit, 13))
  // Third field: level, machines on hooks and small shelves with cans.
  hang(430, 180, () => level(kit, 62))
  hang(500, 180, () => level(kit, 40))
  for (const [y, tint] of [
    [446, YELLOW],
    [484, BLUE],
    [520, RED],
  ])
    onRight(
      kit,
      y,
      158,
      () => {
        kit.box('Renk', [-11, 9], [-2.4, -0.6], [0, 9], DARK, { gloss: 0.08, ...flat })
        kit.at([-2, 2.8, 5.4], AXES, () => drill(kit, tint))
      },
      -11,
    )
  kit.box('Meşe', [-24, -11], [430, 542], [104, 106.4], TOPS, { grain: 'y', cell: 30 })
  ;[RED, GREEN, YELLOW, BLUE, BLACK, paint(214, 214, 210), RED, YELLOW].forEach((tint, k) =>
    spray(kit, [-17.5, 436 + k * 8, 106.4], tint, k % 2 ? tint : BLACK, 2.9, 17 + (k % 3)),
  )
  for (let k = 0; k < 4; k++)
    jar(
      kit,
      [-17.5, 505 + k * 9, 106.4],
      3.7,
      10.5,
      [paint(168, 150, 110), STEEL, paint(120, 96, 60), paint(196, 176, 90)][k],
      k % 2 ? RED : DARK,
    )

  // 3. On the right bench: vice, tool box, small parts, a clamped board and a drill at its dock.
  kit.at(
    [-60, 520, TOP],
    [
      [0, 1, 0],
      [-1, 0, 0],
      [0, 0, 1],
    ],
    () => vice(kit),
  )
  kit.at(
    [-52, 436, TOP],
    [
      [0, 1, 0],
      [-1, 0, 0],
      [0, 0, 1],
    ],
    () => toolbox(kit),
  )
  onRight(kit, 300, TOP, () => bins(kit), -12)
  kit.at(
    [-34, 262, TOP + 21],
    [
      [0, 1, 0],
      [0, 0, 1],
      [-1, 0, 0],
    ],
    () => {
      drill(kit, paint(24, 120, 128))
      kit.box('Renk', [-14, 8], [-21, -19.4], [-7, 7], BLACK, { soft: 0.3, ...flat })
    },
  )
  kit.box('Meşe', [-78, -46], [176, 236], [TOP, TOP + 2.6], [240, 176, 110], { grain: 'y', ...flat })
  kit.at(
    [-64, 206, TOP + 2.6],
    [
      [0.8, 0.6, 0],
      [-0.6, 0.8, 0],
      [0, 0, 1],
    ],
    () => {
      kit.box('Renk', [-13, 13], [-3.4, 3.4], [0, 1], DARK, flat)
      kit.box('Meşe', [-12, 12], [-3, 3], [1, 4.4], [150, 78, 36], { grain: 'x', soft: 0.5, ...flat })
      kit.tube(
        'Meşe',
        [
          [-9, 0, 4],
          [-8.4, 0, 9],
          [-6, 0, 10.4],
        ],
        (a) => [1.3, 1.5, 1.2][a],
        [120, 58, 26],
        { around: 8 },
      )
      kit.lathe(
        'Meşe',
        [
          [1, 4.4],
          [1.2, 6],
          [2.3, 8],
          [1.7, 9.6],
          [0, 10],
        ],
        [120, 58, 26],
        { around: 10 },
      )
    },
  )
  for (const [k, tint] of [paint(150, 120, 70), STEEL, paint(110, 90, 60)].entries())
    jar(kit, [-24, 176 + k * 11, TOP], 4.3, 12, tint, [RED, DARK, GREEN][k])

  // 4. The stool.
  kit.at([-110, 354, FLOOR], AXES, () => {
    kit.lathe(
      'Meşe',
      [
        [0, 66],
        [18, 66],
        [18, 66],
        [19.6, 67.4],
        [19.6, 70],
        [18.6, 71.4],
        [18.6, 71.4],
        [0, 71.4],
      ],
      [200, 104, 46],
      { around: 28, uv: ([x, y]) => [x * 0.0072 + 0.2, y * 0.0072 + 0.3] },
    )
    for (let k = 0; k < 4; k++) {
      const a = (k / 4) * 2 * Math.PI + 0.78,
        [c, s] = [Math.cos(a), Math.sin(a)]
      kit.rod('Meşe', [16.5 * c, 16.5 * s, 0], [11 * c, 11 * s, 66.4], 1.7, [170, 84, 36], {
        around: 8,
        end: 2,
      })
    }
    for (const [z, r] of [
      [22, 14.7],
      [40, 13.2],
    ])
      kit.tube(
        z === 22 ? 'Renk' : 'Meşe',
        circle(r, 24).map(([x, y]) => [x, y, z]),
        z === 22 ? 0.8 : 0.9,
        z === 22 ? STEEL : [170, 84, 36],
        { closed: true, around: 6 },
      )
  })

  // 5. The rear bench, x -593…-83, y 76…148.
  kit.box('Meşe', [-593, -83], [76, 148], [TOP - 7, TOP], TOPS, {
    cell: 18,
    grain: 'x',
    soft: 0.6,
    offset: [0.4, 0.2],
  })
  const rear = (x, draw) =>
    kit.at(
      [x, 76, FLOOR],
      [
        [1, 0, 0],
        [0, 0, 1],
        [0, 1, 0],
      ],
      draw,
    )
  for (const x of [-592, -447, -302, -156])
    rear(x, () => drawers(kit, 71, high, 59, x === -447 ? 3 : 4, WOOD, [214, 124, 58], true))
  for (const [a, b] of [
    [-521, -447],
    [-376, -302],
    [-231, -156],
  ])
    kit.box('Meşe', [a, b], [80, 138], [FLOOR + 12, FLOOR + 16], WOOD, { grain: 'x', cell: 30 })
  const below = (x, draw) =>
    kit.at(
      [x, 88, FLOOR + 16],
      [
        [1, 0, 0],
        [0, 0, 1],
        [0, 1, 0],
      ],
      draw,
    )
  below(-516, () => crate(kit, 60, 32, 44, paint(178, 74, 40), 'KAMP'))
  below(-371, () => crate(kit, 62, 28, 44, paint(120, 124, 128), 'YEDEK'))
  below(-226, () => crate(kit, 30, 34, 40, paint(70, 104, 84), 'BAHÇE'))
  kit.at([-178, 112, FLOOR + 16], AXES, () => bucketOfOffcuts(kit))

  // 6. Machines on the rear bench: pillar drill, grinder and mitre saw.
  kit.at([-548, 104, TOP], AXES, () => pillarDrill(kit))
  kit.at([-466, 108, TOP], AXES, () => grinder(kit))
  kit.at([-318, 112, TOP], AXES, () => mitre(kit))
  for (const [k, tint] of [paint(226, 220, 204), YELLOW].entries()) {
    kit.at([-232 + k * 10, 96, TOP], AXES, () => {
      kit.lathe(
        'Renk',
        [
          [3.2, 0],
          [3.3, 12],
          [2.6, 14.4],
          [1, 16],
          [1, 16],
          [0.5, 20],
          [0, 20],
        ],
        (a) => (a < 4 ? tint : RED),
        { around: 14, gloss: 0.15 },
      )
    })
  }
  kit.at([-136, 110, TOP], AXES, () => {
    can(kit, [0, 0, 0], 8.4, 18, paint(226, 226, 220), BLUE)
    can(kit, [19, -4, 0], 8.4, 18, paint(74, 110, 88), paint(230, 230, 224))
    // A brush rests on the lid.
    kit.box('Meşe', [-3, 13], [-1.2, 1.2], [19, 20.2], [196, 112, 50], {
      grain: 'x',
      soft: 0.4,
      ...flat,
    })
    kit.box('Renk', [-6.4, -3], [-2.8, 2.8], [18.9, 20.4], STEEL, { gloss: 0.3, ...flat })
    kit.box('Renk', [-12, -6.4], [-2.7, 2.7], [19, 20.2], paint(60, 46, 34), flat)
  })

  // 7. Where the rear window was: long tools, a reel of cable and a clock on an oak board.
  onRear(kit, 0, 0, () => {
    kit.box('Meşe', [-442, -210], [72, 176], [0, 3], [214, 136, 70], { cell: 26, grain: 'x' })
    for (const y of [72, 98, 124, 150])
      kit.box('Renk', [-442, -210], [y - 0.3, y + 0.3], [3, 3.1], [70, 34, 14], { ...flat, cell: 60 })
    for (const y of [90, 128, 170])
      kit.box('Meşe', [-438, -214], [y - 2.6, y + 2.6], [3, 6], WOOD, { grain: 'x', cell: 40, ...flat })
  })
  const board = (x, z, draw) => onRear(kit, x, z, draw, 81)
  board(-430, 165, () => clampTool(kit, 72))
  board(-412, 165, () => clampTool(kit, 72))
  board(-394, 165, () => clampTool(kit, 60))
  board(-376, 165, () => clampTool(kit, 60))
  board(-352, 164, () => saw(kit))
  board(-352, 140, () => saw(kit))
  board(-352, 106, () => level(kit, 74))
  board(-250, 142, () => reel(kit))
  board(-262, 92, () => {
    for (const [k, tint] of [YELLOW, BLACK, RED].entries()) wrenchKey(kit, k * 14, tint)
  })
  onRear(kit, -324, 214, () => clock(kit))

  // 8. Shelves on both sides, with labelled boxes, cartons, cans and jars.
  const names = [
    ['VİDA', 'CIVATA', 'KABLO'],
    ['ZIMPARA', 'FİLTRE', 'AMPUL'],
    ['KIŞ', 'KAMP', 'BAYRAM'],
  ]
  const palette = [
    paint(66, 98, 130),
    paint(150, 154, 156),
    paint(176, 84, 44),
    paint(78, 112, 90),
    paint(186, 156, 84),
  ]
  for (const [side, x0, x1] of [
    [0, -593, -456],
    [1, -194, -60],
  ])
    [91, 138, 185].forEach((z, row) => {
      const { r, put, top } = shelves(kit, x0, x1, z, side * 3 + row + 1)
      let x = x0 + 4
      const list = names[(row + side) % 3]
      for (let k = 0; x < x1 - 16; k++) {
        const kind = (k + row * 2 + side) % 5,
          left = x1 - 4 - x
        if (kind === 0 || kind === 3) {
          const w = Math.min(left, 34 + r() * 8)
          if (w > 20)
            put(x, () =>
              crate(kit, w, 19 + r() * 7, 32, palette[(k + row + side * 2) % 5], list[k % 3]),
            )
          x += w + 4
        } else if (kind === 1) {
          const n = Math.min(3, Math.floor(left / 13))
          for (let q = 0; q < n; q++)
            can(
              kit,
              [x + 6 + q * 13, 98 + r() * 4, top],
              5.8,
              13 + (q % 2) * 3,
              palette[(q + row) % 5],
              paint(232, 230, 222),
            )
          x += n * 13 + 3
        } else if (kind === 2) {
          const w = Math.min(left, 28 + r() * 8)
          if (w > 18) put(x, () => carton(kit, w, 17 + r() * 10, 30, r()))
          x += w + 4
        } else {
          const n = Math.min(4, Math.floor(left / 10))
          for (let q = 0; q < n; q++)
            jar(
              kit,
              [x + 5 + q * 10, 99 + r() * 4, top],
              4,
              11,
              lerp(paint(170, 150, 104), STEEL, r()),
              q % 2 ? RED : DARK,
            )
          x += n * 10 + 3
        }
      }
    })
}
function vice(kit) {
  kit.prism('Renk', circle(9, 20), [0, 2], BLUE, { gloss: 0.15 })
  for (const a of [0.6, 2.5, 4.6])
    kit.rod(
      'Renk',
      [7 * Math.cos(a), 7 * Math.sin(a), 2],
      [7 * Math.cos(a), 7 * Math.sin(a), 3.4],
      1.1,
      STEEL,
      { around: 6 },
    )
  kit.lathe(
    'Renk',
    [
      [7, 2],
      [5, 5],
      [5, 9],
    ],
    BLUE,
    { around: 18, gloss: 0.15 },
  )
  kit.box('Renk', [-5, 5], [-11, 5], [8, 15], BLUE, { soft: 1, gloss: 0.15 })
  kit.box('Renk', [-7.5, 7.5], [1, 6], [14, 22], BLUE, { soft: 0.7, gloss: 0.15 })
  kit.box('Renk', [-3.4, 3.4], [6, 19], [9.4, 13.6], STEEL, { gloss: 0.3, ...flat })
  kit.box('Renk', [-7.5, 7.5], [13, 18.4], [8.4, 22], BLUE, { soft: 0.7, gloss: 0.15 })
  for (const y of [
    [6, 7],
    [12, 13],
  ])
    kit.box('Renk', [-7.2, 7.2], y, [17.6, 22.2], STEEL, { gloss: 0.4, ...flat })
  kit.rod('Renk', [0, 18, 11.4], [0, 27, 11.4], 1.3, STEEL, { around: 10, gloss: 0.4 })
  kit.rod('Renk', [-10, 25.6, 9], [9, 25.6, 14], 0.6, STEEL, { around: 8, gloss: 0.4 })
  for (const p of [
    [-10, 25.6, 9],
    [9, 25.6, 14],
  ])
    kit.rod('Renk', p, [p[0] + (p[0] < 0 ? -1.6 : 1.6), 25.6, p[2]], 1.1, STEEL, { around: 8 })
}
function toolbox(kit) {
  kit.box('Renk', [-24, 24], [-11, 11], [0, 14], RED, { soft: 0.6, gloss: 0.2 })
  // The lid stands open in two leaves, trays lie between them.
  kit.box('Renk', [-23, 23], [-10, 10], [14, 14.6], BLACK, flat)
  for (const w of [-1, 1]) {
    kit.at(
      [0, w * 11, 14],
      [
        [1, 0, 0],
        [0, w * 0.42, 0.91],
        [0, -w * 0.91, 0.42],
      ],
      () => {
        kit.box('Renk', [-24, 24], [0, 12], [-0.6, 0.6], RED, { gloss: 0.2, ...flat })
        kit.box('Renk', [-23, 23], [1, 11], [0.6, 4], paint(146, 32, 26), { gloss: 0.1, ...flat })
      },
    )
  }
  kit.tube(
    'Renk',
    [
      [-15, 0, 14.6],
      [-15, 0, 24],
      [15, 0, 24],
      [15, 0, 14.6],
    ],
    0.8,
    STEEL,
    { around: 8, gloss: 0.4 },
  )
  for (const [x, y, tint] of [
    [-18, 3, BLUE],
    [-12, -4, YELLOW],
    [-4, 4, STEEL],
    [6, -3, RED],
    [16, 3, STEEL],
    [19, -4, BLACK],
  ]) {
    kit.rod('Renk', [x, y, 14], [x + 2, y + 1, 19], 1.2, tint, { around: 8, gloss: 0.2 })
    kit.rod('Renk', [x - 5, y - 1, 14.4], [x + 5, y + 1, 15.4], 0.5, STEEL, { around: 6, gloss: 0.4 })
  }
  for (const x of [-14, 14])
    kit.box('Renk', [x - 2, x + 2], [11, 11.8], [9, 14], STEEL, { gloss: 0.3, ...flat })
}
// A case of small open bins, four rows of coloured trays.
function bins(kit) {
  kit.box('Renk', [-2, 66], [0, 2], [0, 18], DARK, flat)
  for (const x of [-2, 65])
    kit.box('Renk', [x, x + 1], [0, 36], [0, 16], DARK, { gloss: 0.08, ...flat })
  kit.box('Renk', [-2, 66], [0, 36], [0, 1], DARK, flat)
  for (let row = 0; row < 4; row++)
    for (let k = 0; k < 6; k++) {
      const x = k * 11,
        y = 2 + row * 8.6,
        tint = [RED, BLUE, YELLOW, GREEN][row]
      kit.box('Renk', [x, x + 10], [y, y + 0.8], [1, 15], tint, flat)
      for (const w of [x, x + 9.4]) kit.box('Renk', [w, w + 0.6], [y, y + 6], [1, 13], tint, flat)
      kit.at(
        [0, 0, 15],
        [
          [1, 0, 0],
          [0, 0.88, 0.47],
          [0, -0.47, 0.88],
        ],
        () =>
          kit.box(
            'Renk',
            [x, x + 10],
            [y * 1.12, y * 1.12 + 3.6],
            [-y * 0.52 - 0.6, -y * 0.52],
            tint,
            flat,
          ),
      )
      kit.box(
        'Renk',
        [x + 0.8, x + 9.2],
        [y + 0.8, y + 2.4 + ((k * 7 + row) % 3) * 0.7],
        [2, 13],
        lerp(STEEL, paint(150, 116, 60), ((k * 5 + row * 3) % 4) / 3),
        { gloss: 0.2, ...flat },
      )
    }
}
function pillarDrill(kit) {
  kit.box('Renk', [-12, 12], [-20, 16], [0, 3.4], DARK, { soft: 0.6, gloss: 0.1 })
  kit.rod('Renk', [0, -12, 3], [0, -12, 74], 3, STEEL, { around: 16, gloss: 0.45 })
  kit.box('Renk', [-10, 10], [-9, 12], [27, 29.4], DARK, { soft: 0.4, gloss: 0.15 })
  kit.rod('Renk', [0, -12, 24], [0, -12, 31], 4.6, DARK, { around: 14 })
  // Head with its motor, belt cover, chuck and feed wheel.
  kit.box('Renk', [-8, 8], [-20, 14], [52, 68], GREEN, { soft: 1.6, gloss: 0.18 })
  kit.box('Renk', [-9, 9], [-24, 14.6], [68, 74], BLACK, { soft: 1.2, gloss: 0.12 })
  kit.rod('Renk', [0, -26, 50], [0, -26, 67], 6.4, DARK, { around: 16, gloss: 0.1 })
  kit.rod('Renk', [0, 6, 52], [0, 6, 45], 2.4, STEEL, { around: 14, gloss: 0.4 })
  kit.rod('Renk', [0, 6, 45], [0, 6, 40], 2.6, DARK, { around: 14, end: 1.4, gloss: 0.3 })
  kit.rod('Renk', [0, 6, 40], [0, 6, 32], 0.45, STEEL, { around: 6, gloss: 0.4 })
  kit.rod('Renk', [8, 2, 58], [12, 2, 58], 2.2, STEEL, { around: 12 })
  for (let k = 0; k < 3; k++) {
    const a = (k / 3) * 2 * Math.PI + 0.4,
      p = [12, 2 + 13 * Math.cos(a), 58 + 13 * Math.sin(a)]
    kit.rod('Renk', [11, 2, 58], p, 0.5, STEEL, { around: 6, gloss: 0.4 })
    kit.rod('Renk', p, [12.8, 2 + 16 * Math.cos(a), 58 + 16 * Math.sin(a)], 1.3, BLACK, { around: 8 })
  }
  for (const [x, tint] of [
    [-4, GREEN],
    [0, RED],
  ])
    kit.at(
      [x, 14, 60],
      [
        [1, 0, 0],
        [0, 0, 1],
        [0, 1, 0],
      ],
      () =>
        kit.lathe(
          'Renk',
          [
            [1.3, 0],
            [1.3, 0.9],
            [0, 0.9],
          ],
          lerp(tint, [255, 255, 255], 0.2),
          { around: 10 },
        ),
    )
}
function grinder(kit) {
  kit.box('Renk', [-9, 9], [-8, 8], [0, 5], DARK, { soft: 0.8, gloss: 0.1 })
  kit.rod('Renk', [-9, 0, 13], [9, 0, 13], 7.4, paint(52, 92, 120), { around: 20, gloss: 0.2 })
  kit.box('Renk', [-5, 5], [-5, 5], [4, 8], paint(52, 92, 120), flat)
  for (const w of [-1, 1]) {
    kit.rod('Renk', [w * 9, 0, 13], [w * 11, 0, 13], 3, DARK, { around: 12 })
    kit.rod(
      'Renk',
      [w * 11, 0, 13],
      [w * 15.4, 0, 13],
      9.4,
      w < 0 ? paint(150, 146, 140) : paint(176, 120, 100),
      { around: 26, gloss: 0.02 },
    )
    // The guard covers the back half of the stone.
    const arc = Array.from({ length: 13 }, (_, k) => 0.5 + (k / 12) * 3.6)
    kit.skin(
      'Renk',
      [w * 10.6, w * 16].map((x) =>
        arc.map((a) => [x, -10.4 * Math.cos(a - 1.1), 13 + 10.4 * Math.sin(a - 1.1)]),
      ),
      DARK,
      { out: (p) => [0, p[1], p[2] - 13], gloss: 0.12 },
    )
    kit.rod('Renk', [w * 15.4, 0, 13], [w * 16.6, 0, 13], 1.6, STEEL, { around: 8, gloss: 0.3 })
    kit.box('Renk', w < 0 ? [-16, -10.6] : [10.6, 16], [9.8, 15], [9, 10], STEEL, {
      gloss: 0.3,
      ...flat,
    })
  }
}
function mitre(kit) {
  kit.box('Renk', [-30, 30], [-8, 14], [0, 5], paint(150, 154, 158), { soft: 0.7, gloss: 0.15 })
  kit.lathe(
    'Renk',
    [
      [17, 0],
      [17, 5.6],
      [17, 5.6],
      [0, 5.6],
    ],
    STEEL,
    { around: 28, gloss: 0.25 },
  )
  kit.box('Renk', [-30, -3], [-8, -5.4], [5, 13], paint(150, 154, 158), { gloss: 0.15, ...flat })
  kit.box('Renk', [3, 30], [-8, -5.4], [5, 13], paint(150, 154, 158), { gloss: 0.15, ...flat })
  kit.at(
    [0, 0, 0],
    [
      [0, 1, 0],
      [0, 0, 1],
      [1, 0, 0],
    ],
    () => {
      kit.prism('Renk', circle(12.6, 40, [2, 21]), [-0.15, 0.15], STEEL, { gloss: 0.5 })
      kit.prism(
        'Renk',
        [
          [-14, 22],
          ...circle(15, 28, [2, 22])
            .filter(([, y]) => y >= 22)
            .sort((a, b) => a[0] - b[0]),
          [18, 22],
          [12, 19],
          [-8, 19],
        ],
        [-2.4, 2.4],
        YELLOW,
        { gloss: 0.18 },
      )
      kit.prism('Renk', circle(3, 14, [2, 21]), [-2, 2], DARK, { gloss: 0.2 })
    },
  )
  kit.rod('Renk', [3, 0, 24], [18, 0, 24], 5, BLACK, { around: 16, gloss: 0.12 })
  kit.tube(
    'Renk',
    [
      [0, 6, 36],
      [0, 14, 38],
      [0, 20, 33],
      [0, 17, 27],
    ],
    1.5,
    BLACK,
    { around: 8 },
  )
  kit.tube(
    'Renk',
    [
      [0, -14, 5],
      [0, -15, 18],
      [0, -10, 24],
    ],
    2.6,
    DARK,
    { around: 8 },
  )
  kit.box('Meşe', [-58, 26], [-5, 4], [5.2, 8.6], [240, 176, 110], { grain: 'x', ...flat })
}
function reel(kit) {
  peg(kit, 0, 0)
  for (const z of [1, 9])
    kit.prism('Renk', circle(15, 28), [z, z + 1.2], RED, {
      gloss: 0.15,
      holes: z > 1 ? [circle(4, 12)] : [],
    })
  for (let k = 0; k < 5; k++)
    kit.tube(
      'Renk',
      circle(11.6 - (k % 2) * 0.8, 24).map(([x, y]) => [x, y, 2.9 + k * 1.45]),
      0.95,
      paint(222, 110, 24),
      { closed: true, around: 6 },
    )
  kit.prism('Renk', circle(6, 18), [10.2, 12], BLACK, { gloss: 0.1 })
  for (let k = 0; k < 3; k++) {
    const a = (k / 3) * 2 * Math.PI + 0.5
    kit.prism(
      'Renk',
      circle(1.7, 12, [3 * Math.cos(a), 3 * Math.sin(a)]),
      [12, 12.2],
      paint(120, 122, 126),
      { backs: false },
    )
  }
  kit.tube(
    'Renk',
    [
      [-13, 12, 6],
      [0, 21, 6],
      [13, 12, 6],
    ],
    1,
    STEEL,
    { around: 6 },
  )
}
function wrenchKey(kit, x, tint) {
  peg(kit, x, 0)
  kit.tube(
    'Renk',
    [
      [x, 1, 2],
      [x, -14, 2],
    ],
    0.7,
    STEEL,
    { around: 6, gloss: 0.4 },
  )
  kit.tube(
    'Renk',
    [
      [x - 5, 1, 2],
      [x + 5, 1, 2],
    ],
    1.3,
    tint,
    { around: 8, gloss: 0.12 },
  )
}
function clock(kit) {
  kit.lathe(
    'Renk',
    [
      [17, 0],
      [17, 3.4],
      [15.8, 4],
      [15.2, 3],
    ],
    BLACK,
    { around: 36, gloss: 0.2 },
  )
  kit.prism('Renk', circle(15.4, 36), [2.4, 2.8], paint(240, 238, 230), { backs: false })
  for (let k = 0; k < 12; k++) {
    const a = (k / 12) * 2 * Math.PI,
      [c, s] = [Math.cos(a), Math.sin(a)],
      w = k % 3 ? 0.3 : 0.6,
      at = (r, d) => [r * c - d * s, r * s + d * c]
    kit.prism('Renk', [at(11.6, -w), at(14, -w), at(14, w), at(11.6, w)], [2.8, 2.95], BLACK, {
      backs: false,
    })
  }
  // Ten past ten.
  for (const [a, r, w] of [
    [2.6, 8, 0.55],
    [0.52, 12, 0.38],
  ]) {
    const [c, s] = [Math.cos(a), Math.sin(a)]
    kit.prism(
      'Renk',
      [
        [-1.6, -w],
        [r, -w * 0.6],
        [r, w * 0.6],
        [-1.6, w],
      ].map(([x, y]) => [x * c - y * s, x * s + y * c]),
      [3, 3.2],
      BLACK,
      { backs: false },
    )
  }
  kit.prism('Renk', circle(0.9, 10), [3.2, 3.5], RED, { backs: false })
}
function bucketOfOffcuts(kit) {
  kit.lathe(
    'Renk',
    [
      [11, 0],
      [14, 26],
      [14.8, 26.4],
      [14.6, 27.4],
      [13.4, 27],
      [10.6, 2],
      [0, 2],
    ],
    paint(84, 88, 92),
    { around: 20, gloss: 0.12 },
  )
  const r = random(21)
  for (let k = 0; k < 9; k++) {
    const a = r() * 6.28,
      [c, s] = [Math.cos(a), Math.sin(a)],
      h = 26 + r() * 14
    kit.at(
      [5 * c, 5 * s, 2],
      [
        [1, 0, 0],
        [0, 1, 0],
        [0.14 * c, 0.14 * s, 0.98],
      ],
      () =>
        kit.box('Meşe', [-1.4, 1.4], [-1, 1], [0, h], lerp([240, 176, 110], [170, 92, 44], r()), {
          ...flat,
          offset: [k * 0.2, k * 0.33],
        }),
    )
  }
}
