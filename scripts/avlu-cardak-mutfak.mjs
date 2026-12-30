// The outdoor kitchen in one line: a walled barbecue under a steel hood at the corner of the
// house, a passage to the front garden, then a counter with a sink, a small fridge and open
// shelves, and a slatted screen with two lit shelves above it. The cook looks toward the road.
// z counts from the stone floor, see avlu-cardak.mjs.
import { add, paint, unit } from './avlu-sekil.mjs'
import { lerp, smooth } from './avlu-kati.mjs'
import { AMBER, FIRE } from './avlu-sauna-isik.mjs'
import { BLACK, LED } from './avlu-sauna.mjs'
import { coal } from './avlu-sauna-ic.mjs'
import { stack } from './avlu-sauna-odun.mjs'
import { tongue } from './avlu-ates.mjs'
import { TEAK } from './avlu-ates-oturma.mjs'
import { row } from './avlu-cardak.mjs'

const TURN = 2 * Math.PI,
  AXES = [
    [1, 0, 0],
    [0, 1, 0],
    [0, 0, 1],
  ],
  // The side wall of the house stands on X 1006 from Y 14 on, its rear wall ends on X 1000.
  GRILL = { x: [1006.4, 1140], fire: [1030, 1120], y: [-14, 58], shelf: 79, hood: 140 },
  CORNER = { x: [1000.6, 1006.4], y: [-14, 13.6] },
  COUNTER = { x: [1250, 1490], y: [-10, 52], top: 90 },
  SINK = { x: [1312, 1366], y: [3, 39], low: 71 },
  SCREEN = { x: [1305, 1492], y: [55, 57.4] },
  SHELVES = [138, 172],
  GRAIN = 0.011,
  ROCK = [150, 137, 126],
  SLATE = paint(92, 90, 92),
  WORKTOP = paint(208, 199, 184),
  COPPER = [186, 92, 44],
  STEEL = paint(186, 190, 194),
  WHITE = paint(240, 236, 228),
  CLAY = paint(190, 104, 66),
  GREENS = [paint(62, 104, 44), paint(140, 172, 82)]

function barbecue(t, small) {
  const { kit, rand } = t,
    k = small.kit,
    { x, y, shelf, hood, fire: inner } = GRILL,
    [cx, cy] = [(inner[0] + inner[1]) / 2, 22],
    rock = (a, b, c, options) => kit.box('Kaba taş', a, b, c, ROCK, { cell: 14, ...options })
  // The walled foot with a niche full of split logs.
  rock([x[0], inner[0]], y, [0, shelf - 5], { skip: '-z+z' })
  // It closes the small corner between both walls of the house.
  rock(CORNER.x, CORNER.y, [0, shelf - 5], { skip: '-z+z+x' })
  rock(CORNER.x, [y[0] + 2, CORNER.y[1]], [shelf, hood], { skip: '-z+x' })
  rock([inner[1], x[1]], y, [0, shelf - 5], { skip: '-z+z' })
  rock(inner, [y[0], y[1]], [52, shelf - 5], { skip: '-x+x+z' })
  rock(inner, [46, y[1]], [0, 52], { skip: '-x+x-z+z' })
  kit.box('Keten', inner, [y[0] + 3, 46], [-0.4, 7], SLATE, {
    cell: 14,
    scale: GRAIN,
    skip: '-z-x+x+y',
  })
  k.at([inner[0] + 2, -7, 7.4], AXES, () => stack(small, inner[1] - inner[0] - 4, 50, 38, 0))
  // The drawer for the ash.
  kit.box('Renk', [cx - 33, cx + 33], [y[0] - 1.6, y[0]], [56, 70], [14, 14, 15], {
    soft: 0.5,
    gloss: 0.08,
    shade: false,
  })
  for (const e of [-1, 1])
    kit.rod('Renk', [cx + e * 9, y[0] - 1, 64], [cx + e * 9, y[0] - 4.6, 64], 0.6, COPPER, {
      around: 7,
      gloss: 0.3,
    })
  kit.rod('Renk', [cx - 12, y[0] - 4.6, 64], [cx + 12, y[0] - 4.6, 64], 0.9, COPPER, {
    around: 9,
    gloss: 0.3,
  })
  // A thick slate shelf that stands out in front.
  kit.box('Keten', [x[0], x[1] + 2], [y[0] - 11, y[1] + 1], [shelf - 5, shelf], SLATE, {
    cell: 10,
    scale: GRAIN,
  })
  kit.box('Keten', CORNER.x, [y[0] - 11, CORNER.y[1]], [shelf - 5, shelf], SLATE, {
    cell: 10,
    scale: GRAIN,
    skip: '+x',
  })
  // Side and rear walls of the fire box, lined with fire bricks.
  rock([x[0], inner[0] - 3], [y[0] + 2, y[1]], [shelf, hood], { skip: '-z' })
  rock([inner[1] + 3, x[1]], [y[0] + 2, y[1]], [shelf, hood], { skip: '-z' })
  rock([inner[0] - 3, inner[1] + 3], [43, y[1]], [shelf, hood], { skip: '-z-x+x' })
  const courses = 9,
    high = (hood - shelf) / courses,
    brick = (z) =>
      t.tone(
        lerp(paint(196, 118, 82), paint(74, 54, 46), smooth(0.15, 1, (z - shelf) / (hood - shelf))),
        0.34,
      )
  for (let n = 0; n < courses; n++) {
    const z = [shelf + n * high + 0.4, shelf + (n + 1) * high - 0.4]
    const cuts = (a, b, long) => {
      const list = [a]
      for (let p = a + (n % 2 ? long : long / 2); p < b - 3; p += long) list.push(p)
      return [...list, b]
    }
    const rear = cuts(inner[0], inner[1], 21)
    for (let q = 1; q < rear.length; q++)
      kit.box('Renk', [rear[q - 1] + 0.4, rear[q] - 0.4], [40, 41.4], z, brick(z[0]), {
        cell: 12,
        shade: false,
        skip: '+y',
      })
    const sides = cuts(y[0] + 2, 40, 21)
    for (let q = 1; q < sides.length; q++)
      for (const [a, skip] of [
        [[inner[0] - 1.4, inner[0]], '-x'],
        [[inner[1], inner[1] + 1.4], '+x'],
      ])
        kit.box('Renk', a, [sides[q - 1] + 0.4, sides[q] - 0.4], z, brick(z[0]), {
          cell: 12,
          shade: false,
          skip,
        })
  }
  const mortar = [70, 60, 52]
  kit.box('Renk', inner, [40.6, 43], [shelf, hood], mortar, {
    cell: 20,
    shade: false,
    skip: '+y-x+x-z+z',
  })
  kit.box('Renk', [inner[0] - 3, inner[0] - 0.6], [y[0] + 2.2, 40], [shelf, hood], mortar, {
    cell: 20,
    shade: false,
    skip: '-x+y-z+z',
  })
  kit.box('Renk', [inner[1] + 0.6, inner[1] + 3], [y[0] + 2.2, 40], [shelf, hood], mortar, {
    cell: 20,
    shade: false,
    skip: '+x+y-z+z',
  })
  // The bed of coals behind a low steel edge.
  kit.box(
    'Renk',
    [inner[0] + 1, inner[1] - 1],
    [y[0] + 5, y[0] + 6.4],
    [shelf, shelf + 9],
    [13, 12, 12],
    { cell: 12, shade: false, gloss: 0.06 },
  )
  kit.skin(
    'Renk',
    Array.from({ length: 7 }, (_, j) =>
      Array.from({ length: 13 }, (_, i) => [
        inner[0] + 1 + (i * 88) / 12,
        y[0] + 6 + (j * 48) / 6,
        shelf + 3 + rand() * 2,
      ]),
    ),
    (a, b) => lerp([255, 104, 14], [70, 14, 4], rand() * 0.7 + (a % 6 && b % 12 ? 0 : 0.3)),
    { out: () => [0, 0, 1], gloss: -1 },
  )
  for (let n = 0; n < 64; n++) {
    const p = [inner[0] + 5 + rand() * 80, y[0] + 10 + rand() * 40, shelf + 5 + rand() * 1.6],
      hot = rand()
    coal(
      kit,
      kit.place(p),
      2.4 + rand() * 1.7,
      rand,
      hot < 0.62
        ? [
            [96, 14, 3],
            [255, 122, 24],
          ]
        : [
            [34, 22, 18],
            [150, 122, 104],
          ],
    )
  }
  for (const [dx, dy, r, h] of [
    [-34, -6, 3.4, 13],
    [-21, 9, 3, 10],
    [-6, -9, 3.2, 11],
    [9, 7, 3.6, 14],
    [22, -4, 3, 10],
    [35, 8, 3.4, 13],
  ])
    kit.at([cx + dx, cy - 8 + dy, shelf + 5], AXES, () => tongue(kit, [0, 0, 0], r, h, dx + dy, 0.12))
  // The grate, with a frame and two handles, on four pins.
  const grate = shelf + 19,
    bar = (a, b, r = 0.4) => k.rod('Renk', a, b, r, [24, 23, 24], { around: 5, gloss: 0.12 })
  for (let n = 0; n <= 26; n++) {
    const p = inner[0] + 4 + (n * 82) / 26
    bar([p, y[0] + 4, grate], [p, 38, grate], n % 26 ? 0.34 : 0.7)
  }
  for (const p of [y[0] + 4, 12, 38])
    bar([inner[0] + 4, p, grate - 0.5], [inner[1] - 4, p, grate - 0.5], 0.7)
  for (const e of [-1, 1]) {
    bar([cx + e * 25 - 6, y[0] - 3, grate], [cx + e * 25 + 6, y[0] - 3, grate], 0.8)
    for (const s of [-6, 6])
      bar([cx + e * 25 + s, y[0] - 3, grate], [cx + e * 25 + s, y[0] + 4, grate], 0.6)
  }
  dishes(small, grate + 0.5, inner)
  // The hood: a steel skirt with a copper band, a slope and the flue.
  const skirt = hood + 9,
    neck = 216,
    wide = [
      [x[0] + 1.6, x[1] + 2],
      [cx - 17, cx + 17],
    ],
    deep = [
      [y[0] - 4, y[1] + 1],
      [11, 45],
    ],
    iron = [13, 13, 14]
  kit.box('Renk', wide[0], deep[0], [hood, skirt], iron, {
    cell: 14,
    gloss: 0.1,
    skip: '-z+z',
    shade: false,
  })
  kit.box(
    'Renk',
    [wide[0][0] - 0.5, wide[0][1] + 0.5],
    [deep[0][0] - 0.5, deep[0][1] + 0.5],
    [hood + 1.6, hood + 4.6],
    COPPER,
    {
      cell: 14,
      gloss: 0.32,
      shade: false,
    },
  )
  const ring = (n, m) => {
    // Corner m of the lower or upper opening, counted around.
    const i = m === 1 || m === 2 ? 1 : 0,
      j = m > 1 ? 1 : 0
    return [wide[n][i], deep[n][j], n ? neck : skirt]
  }
  for (let m = 0; m < 4; m++) {
    const out = [
      [0, -1, 0.5],
      [1, 0, 0.5],
      [0, 1, 0.5],
      [-1, 0, 0.5],
    ][m]
    for (const [inside, tint] of [
      [0, iron],
      [1, [12, 9, 7]],
    ])
      kit.skin(
        'Renk',
        Array.from({ length: 7 }, (_, a) =>
          Array.from({ length: 9 }, (_, b) => {
            const p = lerp(
              lerp(ring(0, m), ring(0, (m + 1) % 4), b / 8),
              lerp(ring(1, m), ring(1, (m + 1) % 4), b / 8),
              a / 6,
            )
            return inside ? add(p, out, -0.8) : p
          }),
        ),
        tint,
        { out: () => (inside ? out.map((v) => -v) : out), gloss: inside ? 0 : 0.1 },
      )
  }
  kit.solid(
    [0, 1].flatMap((n) => [0, 1, 2, 3].map((m) => ring(n, m))),
    [0, 1, 2, 3].flatMap((m) => [
      [m, (m + 1) % 4, 4 + ((m + 1) % 4)],
      [m, 4 + ((m + 1) % 4), 4 + m],
    ]),
  )
  const flue = (a, b, r, tint, options) =>
    kit.rod('Renk', [cx, 28, a], [cx, 28, b], r, tint, { around: 22, gloss: 0.12, ...options })
  for (let n = 0; n < 4; n++) flue(neck - 2 + n * 28, neck + 26 + n * 28, 11, iron)
  for (const z of [neck - 1, neck + 54]) flue(z, z + 2.4, 12, COPPER, { gloss: 0.32 })
  for (let n = 0; n < 4; n++) {
    const a = ((n + 0.5) / 4) * TURN
    kit.rod(
      'Renk',
      [cx + 9 * Math.cos(a), 28 + 9 * Math.sin(a), neck + 108],
      [cx + 9 * Math.cos(a), 28 + 9 * Math.sin(a), neck + 118],
      0.7,
      iron,
      { around: 5 },
    )
  }
  flue(neck + 117, neck + 126, 17, iron, { end: 3 })
  t.block([cx - 10, cx + 10], [18, 38], [neck, neck + 110])
  // The glow of the coals, a lamp in the hood and a little light on the logs.
  for (const e of [-24, 0, 24]) t.lamp([cx + e, 14, shelf + 15], null, FIRE, 420)
  t.lamp([cx - 26, 4, hood + 4], unit([0, 0.1, -1]), AMBER, 900)
  t.lamp([cx + 26, 4, hood + 4], unit([0, 0.1, -1]), AMBER, 900)
  row(t, [inner[0] + 6, y[0] + 1, 50], [inner[1] - 6, y[0] + 1, 50], unit([0, 0.55, -0.8]), 20, 130)
  // Steel tools on the side toward the passage.
  for (const [n, end] of [
    [0, 'fork'],
    [1, 'blade'],
  ]) {
    const [p, q] = [x[1] + 1.8, n * 15]
    k.rod('Meşe', [p, q, 122], [p, q, 108], 1.3, [120, 66, 28], { around: 8, end: 1 })
    k.rod('Renk', [p, q, 108], [p, q, 88], 0.45, STEEL, { around: 6, gloss: 0.25 })
    if (end === 'blade')
      k.box('Renk', [p - 0.3, p + 0.3], [q - 4, q + 4], [81, 91], STEEL, { gloss: 0.25, shade: false })
    else
      for (const e of [-1, 1])
        k.rod('Renk', [p, q + e, 89], [p, q + e, 81], 0.3, STEEL, { around: 5, gloss: 0.25 })
    k.rod('Renk', [x[1], q, 123], [p + 1, q, 123], 0.5, BLACK, { around: 6 })
  }
}

const ball = (k, [x, y, z], r, tint, { squash = 1, around = 10, gloss = 0.06 } = {}) =>
  k.at([x, y, z], AXES, () =>
    k.lathe(
      'Renk',
      [0, 0.35, 0.7, 1, 1.3, 1.65, 2].map((q) => [
        r * Math.sin((q * Math.PI) / 2),
        r * squash * (1 - Math.cos((q * Math.PI) / 2)),
      ]),
      tint,
      { around, gloss },
    ),
  )

// What lies on the grate: skewers, meatballs, corn and peppers.
function dishes(small, z, x) {
  const { kit: k, rand } = small,
    red = paint(196, 46, 30),
    green = paint(98, 138, 48),
    meat = () => [92 + rand() * 26, 36 + rand() * 12, 14 + rand() * 6]
  for (let n = 0; n < 5; n++) {
    const p = x[0] + 10 + n * 8.2,
      skew = (rand() - 0.5) * 1.6
    k.rod('Renk', [p, -23, z + 2], [p + skew, 35, z + 2], 0.32, STEEL, { around: 5, gloss: 0.3 })
    k.rod('Meşe', [p, -32, z + 2], [p, -23, z + 2], 0.9, [96, 50, 20], { around: 7 })
    for (let q = 0; q < 9; q++) {
      const at = [p + (skew * q) / 9, -7 + q * 4.6, z],
        s = 1.8 + rand() * 0.4
      if (q % 4 === 2) ball(k, at, 2, red)
      else if (q % 4 === 0)
        k.box('Renk', [at[0] - 2.2, at[0] + 2.2], [at[1] - 0.8, at[1] + 0.8], [z, z + 4], green, {
          soft: 0.4,
          shade: false,
          gloss: 0.08,
        })
      else
        k.box('Renk', [at[0] - s, at[0] + s], [at[1] - 2, at[1] + 2], [z, z + 2 * s], meat(), {
          soft: 0.8,
          shade: false,
          gloss: 0.05,
        })
    }
  }
  for (let n = 0; n < 8; n++)
    ball(
      k,
      [x[0] + 55 + (n % 2) * 7, 2 + Math.floor(n / 2) * 8 + (n % 2) * 2, z],
      3,
      meat().map((v) => v * 0.8),
      { squash: 0.6 },
    )
  for (const p of [x[0] + 71, x[0] + 78]) {
    const path = Array.from({ length: 11 }, (_, q) => [p, 2 + q * 1.8, z + 2.3])
    k.tube(
      'Renk',
      path,
      (q) => 2.3 * Math.sin(Math.PI * (0.16 + 0.76 * (1 - q / 10))) ** 0.5,
      (a, b) =>
        (a * 3 + b * 5) % 7 < 2 ? [120, 70, 14] : (a + b) % 2 ? [232, 176, 44] : [212, 146, 26],
      {
        around: 12,
        gloss: 0.06,
      },
    )
  }
  for (const [p, q, tint] of [
    [72, 26, green],
    [77, 31, red],
    [70, 33, green],
  ])
    k.tube(
      'Renk',
      [0, 1, 2, 3, 4].map((n) => [x[0] + p + n * 2.6 - 4, q + Math.sin(n) * 0.8, z + 1.5]),
      (n) => [1.3, 1.6, 1.3, 0.8, 0.2][n],
      tint,
      { around: 8, gloss: 0.1 },
    )
}

function counter(t, small) {
  const { kit } = t,
    k = small.kit,
    { x, y, top } = COUNTER,
    under = top - 4,
    base = 10,
    CELLS = [1250, 1298, 1380, 1436, 1490],
    wood = (a, b, c, grain, options) =>
      t.board(a, b, c, TEAK, grain, { cell: 14, soft: 0.35, shade: false, spread: 0.18, ...options })
  // A dark plinth that stands back, with light above it.
  kit.box('Renk', [x[0], x[1] - 1], [y[0] + 9, y[1] - 1], [0, base], BLACK, {
    cell: 30,
    skip: '-z+z',
    shade: false,
  })
  kit.box('Renk', x, [y[0] + 5, y[0] + 6.4], [base - 1.4, base - 0.2], LED, {
    cell: 400,
    gloss: -1,
    shade: false,
  })
  row(t, [x[0] + 6, y[0] + 3, base - 2], [x[1] - 6, y[0] + 3, base - 2], unit([0, -0.5, -0.85]), 18, 90)
  t.block([x[0], x[1]], [y[0] + 8, y[1]], [0, base])
  // Uprights between the cells, the floor and the closed back.
  for (const p of CELLS) {
    const a = p === x[0] ? [p, p + 1.8] : p === x[1] ? [p - 1.8, p] : [p - 0.9, p + 0.9]
    wood(a, [y[0] + 3, y[1] - 2], [base, under], 'z')
    t.block(a, [y[0] + 3, y[1] - 2], [base, under])
  }
  kit.box('Renk', x, [y[0] + 3, y[1] - 2], [base - 0.2, base + 1.4], [22, 14, 8], {
    cell: 24,
    shade: false,
  })
  t.lining('y', y[1], 1, { x, z: [3, under] }, 'x', TEAK, { depth: 1.8, gap: 0.8, pitch: 10, cell: 30 })
  t.block(x, [y[1] - 2, y[1]], [2, under])
  const handle = (a, b) => {
    const long = unit(b.map((v, n) => v - a[n]))
    for (const [p, e] of [
      [a, 1.6],
      [b, -1.6],
    ]) {
      const q = add(p, long, e)
      k.rod('Renk', q, [q[0], q[1] + 3.4, q[2]], 0.45, BLACK, { around: 6 })
    }
    k.rod('Renk', a, b, 0.65, BLACK, { around: 8, gloss: 0.1 })
  }
  const front = [y[0], y[0] + 2.4]
  // Three drawers.
  for (const [a, b] of [
    [11, 36],
    [36.8, 61],
    [61.8, under - 1],
  ]) {
    const [p, q] = [CELLS[0] + 0.6, CELLS[1] - 0.4],
      count = 2
    for (let n = 0; n < count; n++)
      wood(
        [p, q],
        front,
        [a + ((b - a) * n) / count + (n ? 0.2 : 0), a + ((b - a) * (n + 1)) / count],
        'x',
      )
    handle([p + 12, y[0] - 3, b - 5], [q - 12, y[0] - 3, b - 5])
  }
  t.block([CELLS[0], CELLS[2]], front, [base, under])
  // Two slatted doors below the sink.
  const half = (CELLS[1] + CELLS[2]) / 2
  for (const [p, q] of [
    [CELLS[1] + 0.4, half - 0.3],
    [half + 0.3, CELLS[2] - 0.4],
  ]) {
    kit.box('Renk', [p, q], [y[0] + 1.4, y[0] + 2.4], [11, under - 1], [30, 16, 8], {
      cell: 400,
      shade: false,
      skip: '+y',
    })
    for (let n = 0; n < 8; n++) {
      const step = (q - p) / 8
      wood([p + n * step + 0.35, p + (n + 1) * step - 0.35], [y[0], y[0] + 1.6], [11, under - 1], 'z', {
        soft: 0.25,
      })
    }
  }
  for (const e of [-3.2, 3.2]) handle([half + e, y[0] - 3, 56], [half + e, y[0] - 3, 78])
  fridge(t, small, [CELLS[2] + 0.9, CELLS[3] - 0.9], [y[0], y[1] - 3], [base + 1.4, under])
  shelves(t, small, [CELLS[3] + 0.9, CELLS[4] - 1.8], [y[0] + 3, y[1] - 2], [base + 1.4, under])
  // The worktop with its opening for the sink.
  const outer = [x[0] - 1, x[1] + 4],
    lip = [y[0] - 3.4, y[1] + 2.6],
    stone = (a, b, skip = '') =>
      kit.box('Keten', a, b, [under, top], WORKTOP, { cell: 9, scale: GRAIN, skip, shade: false })
  stone(outer, [lip[0], SINK.y[0]], '')
  stone(outer, [SINK.y[1], lip[1]], '')
  stone([outer[0], SINK.x[0]], SINK.y, '-y+y')
  stone([SINK.x[1], outer[1]], SINK.y, '-y+y')
  t.block([outer[0], SINK.x[0]], lip, [under, top - 0.5])
  t.block([SINK.x[1], outer[1]], lip, [under, top - 0.5])
  t.block(SINK.x, [lip[0], SINK.y[0]], [under, top - 0.5])
  t.block(SINK.x, [SINK.y[1], lip[1]], [under, top - 0.5])
  row(
    t,
    [x[0] + 6, lip[0] + 1, under - 0.6],
    [x[1] - 6, lip[0] + 1, under - 0.6],
    unit([0, 0.32, -0.95]),
    18,
    80,
  )
  sink(t, small)
}

function sink(t, small) {
  const { kit } = t,
    k = small.kit,
    { x, y, low } = SINK,
    { top } = COUNTER,
    tint = paint(170, 174, 178),
    grid = (n, m, at) =>
      Array.from({ length: n + 1 }, (_, a) =>
        Array.from({ length: m + 1 }, (_, b) => at(a / n, b / m)),
      ),
    side = (at, out) => kit.skin('Renk', grid(3, 6, at), tint, { out: () => out, gloss: 0.18 }),
    on = ([a, b], q) => a + (b - a) * q,
    z = [top - 0.6, low]
  side((a, b) => [on(x, b), y[0], on(z, a)], [0, 1, 0])
  side((a, b) => [on(x, b), y[1], on(z, a)], [0, -1, 0])
  side((a, b) => [x[0], on(y, b), on(z, a)], [1, 0, 0])
  side((a, b) => [x[1], on(y, b), on(z, a)], [-1, 0, 0])
  kit.skin(
    'Renk',
    grid(5, 7, (a, b) => [on(x, b), on(y, a), low]),
    tint,
    { out: () => [0, 0, 1], gloss: 0.18 },
  )
  // A slim steel rim around the opening.
  for (const [a, b] of [
    [
      [x[0] - 1.2, x[1] + 1.2],
      [y[0] - 1.2, y[0]],
    ],
    [
      [x[0] - 1.2, x[1] + 1.2],
      [y[1], y[1] + 1.2],
    ],
    [[x[0] - 1.2, x[0]], y],
    [[x[1], x[1] + 1.2], y],
  ])
    kit.box('Renk', a, b, [top - 1, top + 0.3], STEEL, { cell: 14, gloss: 0.3, shade: false })
  const middle = (x[0] + x[1]) / 2
  k.at([middle, 21, low], AXES, () =>
    k.lathe(
      'Renk',
      [
        [4, 0.1],
        [3.6, 0.5],
        [3, 0.5],
        [2.8, 0.1],
        [0, 0.1],
      ],
      (a) => (a > 2 ? [20, 20, 22] : STEEL),
      { around: 18, gloss: 0.25 },
    ),
  )
  // A black tap with a high neck and a lever.
  const foot = 45.6
  k.rod('Renk', [middle, foot, top], [middle, foot, top + 2], 3, BLACK, { around: 18, gloss: 0.14 })
  k.rod('Renk', [middle, foot, top + 2], [middle, foot, top + 10], 1.9, BLACK, {
    around: 14,
    gloss: 0.14,
  })
  k.tube(
    'Renk',
    [
      [middle, foot, top + 9],
      [middle, foot, top + 22],
      ...Array.from({ length: 11 }, (_, n) => {
        const a = (n / 10) * Math.PI
        return [middle, foot - 9.5 + 9.5 * Math.cos(a), top + 24 + 9.5 * Math.sin(a)]
      }),
      [middle, foot - 19, top + 19],
    ],
    1.15,
    BLACK,
    { around: 12, gloss: 0.14 },
  )
  k.rod('Renk', [middle, foot - 19, top + 19.4], [middle, foot - 19, top + 16], 1.5, [40, 40, 42], {
    around: 12,
    gloss: 0.2,
  })
  k.rod('Renk', [middle + 1.6, foot, top + 7], [middle + 8, foot - 1, top + 10], 0.7, BLACK, {
    around: 8,
    gloss: 0.14,
  })
  // Tomatoes and a cucumber wait to be washed.
  for (const [p, q, r] of [
    [1322, 12, 3.4],
    [1329, 9, 3.1],
    [1326, 17, 3.3],
    [1320, 21, 3],
  ]) {
    ball(k, [p, q, low], r, paint(204, 44, 28), { squash: 0.86, around: 14, gloss: 0.16 })
    star(k, [p, q, low + r * 1.74], 1.7)
  }
  k.tube(
    'Renk',
    [0, 1, 2, 3, 4, 5].map((n) => [1346 + n * 2.8, 10 + n * 0.9, low + 2]),
    (n) => [1, 1.9, 2, 2, 1.8, 0.8][n],
    paint(62, 108, 42),
    { around: 10, gloss: 0.1 },
  )
}
const star = (k, [x, y, z], r) =>
  k.at([x, y, z], AXES, () => {
    for (let n = 0; n < 5; n++) {
      const a = (n / 5) * TURN,
        p = (b, q, h) => [q * Math.cos(b), q * Math.sin(b), h]
      k.face(
        'Renk',
        [[0, 0, 0.3], p(a - 0.3, r * 0.5, 0.3), p(a, r, 0), p(a + 0.3, r * 0.5, 0.3)],
        [0, 0, 1],
        paint(70, 118, 44),
      )
    }
  })

// A bottle: `fill` is what is seen through the glass.
function bottle(k, [x, y, z], r, high, fill, cap, { label = null, glow = false } = {}) {
  k.at([x, y, z], AXES, () => {
    k.lathe(
      'Renk',
      [
        [0, 0],
        [r, 0.2],
        [r, high * 0.58],
        [r * 0.8, high * 0.68],
        [r * 0.36, high * 0.78],
        [r * 0.34, high * 0.94],
      ],
      (a) => fill.map((v) => v * (a > 3 ? 0.8 : 1)),
      { around: 12, gloss: glow ? -1 : 0.2 },
    )
    k.rod('Renk', [0, 0, high * 0.93], [0, 0, high], r * 0.42, cap, { around: 9, gloss: 0.1 })
    if (label)
      k.lathe(
        'Renk',
        [
          [r + 0.08, high * 0.18],
          [r + 0.08, high * 0.44],
        ],
        label,
        { around: 12, gloss: glow ? -1 : 0 },
      )
  })
}

function fridge(t, small, x, y, z) {
  const { kit } = t,
    k = small.kit,
    cool = paint(206, 218, 224),
    deep = 34
  // The lit inside shows its own colours, brighter near the lamp on top.
  const lit = (h) =>
    lerp(
      cool.map((v) => v * 0.42),
      cool,
      smooth(z[0], z[1], h) * 0.85 + 0.1,
    )
  const sheet = (rows, out) =>
    kit.skin('Renk', rows, (a, b, at) => lit(at[2]).map((v) => v * (out[1] ? 0.86 : 0.74)), {
      out: () => out,
      gloss: -1,
    })
  const levels = Array.from({ length: 6 }, (_, n) => z[0] + ((z[1] - z[0]) * n) / 5),
    [a, b] = [x[0] + 2.4, x[1] - 2.4],
    from = y[0] + 2.6
  sheet(
    levels.map((h) => [
      [a, deep, h],
      [b, deep, h],
    ]),
    [0, -1, 0],
  )
  sheet(
    levels.map((h) => [
      [a, from, h],
      [a, deep, h],
    ]),
    [1, 0, 0],
  )
  sheet(
    levels.map((h) => [
      [b, from, h],
      [b, deep, h],
    ]),
    [-1, 0, 0],
  )
  kit.box('Renk', [a, b], [from, deep], [z[0], z[0] + 1.6], lit(z[0]), {
    cell: 400,
    shade: false,
    gloss: -1,
    skip: '-z',
  })
  kit.box('Renk', [a, b], [from, deep], [z[1] - 1.4, z[1]], [236, 240, 240], {
    cell: 400,
    shade: false,
    gloss: -1,
    skip: '+z',
  })
  for (const h of [35, 60])
    kit.box('Renk', [a, b], [from + 3, deep], [h, h + 0.9], paint(150, 166, 174), {
      cell: 400,
      shade: false,
      gloss: -1,
    })
  // Drinks on three levels.
  const amber = paint(136, 66, 22),
    green = paint(42, 84, 44),
    red = paint(84, 20, 26),
    clear = paint(150, 182, 192),
    orange = paint(226, 138, 40),
    paper = paint(222, 212, 188),
    gold = paint(186, 154, 72),
    white = paint(226, 226, 220)
  const line = (h, list) =>
    list.forEach(([r, high, fill, cap, label], n) =>
      bottle(
        k,
        [a + ((b - a) * (n + 0.5)) / list.length, from + 9 + (n % 2) * 2.4, h],
        r,
        high,
        fill,
        cap,
        { label, glow: true },
      ),
    )
  const wine = [3.4, 21, green, gold, paper],
    rose = [3.4, 21, red, paint(96, 26, 30), paper],
    beer = [3, 20, amber, gold, paint(196, 60, 42)],
    soda = [3, 20, green, white, white],
    juice = [3.8, 20, orange, white, null]
  line(z[0] + 1.6, [wine, rose, wine, rose, [3.4, 21, clear, paint(70, 116, 164), paint(96, 146, 190)]])
  line(35.9, [beer, beer, soda, soda, beer, beer])
  line(60.9, [
    juice,
    juice,
    [3.8, 20, paint(186, 52, 62), white, null],
    [3.8, 20, white, paint(66, 110, 172), paint(96, 142, 194)],
  ])
  // Frame, glass and handle of the door.
  const door = [y[0], y[0] + 2.4],
    w = 3.4,
    steel = (p, q) =>
      kit.box('Renk', p, door, q, [20, 20, 22], { cell: 20, gloss: 0.1, shade: false, soft: 0.3 })
  steel([x[0], x[0] + w], z)
  steel([x[1] - w, x[1]], z)
  steel([x[0] + w, x[1] - w], [z[0], z[0] + w])
  steel([x[0] + w, x[1] - w], [z[1] - w, z[1]])
  const [p, q, r, s] = [x[0] + w, x[1] - w, z[0] + w, z[1] - w]
  kit.face(
    'Cam',
    [
      [p, door[0] + 0.8, r],
      [q, door[0] + 0.8, r],
      [q, door[0] + 0.8, s],
      [p, door[0] + 0.8, s],
    ],
    [0, -1, 0],
    [120, 140, 150],
    { gloss: -1 },
  )
  k.rod('Renk', [x[0] + 1.7, y[0] - 3, 34], [x[0] + 1.7, y[0] - 3, 66], 0.8, STEEL, {
    around: 8,
    gloss: 0.3,
  })
  for (const h of [36, 64])
    k.rod('Renk', [x[0] + 1.7, y[0] - 3, h], [x[0] + 1.7, y[0] + 0.4, h], 0.5, STEEL, {
      around: 6,
      gloss: 0.3,
    })
  t.block(x, [y[0] + 1, y[1]], z)
  // It throws a little cool light on the stones.
  t.lamp([(x[0] + x[1]) / 2, y[0] - 3, 46], [0, -1, 0], [0.9, 0.96, 1], 420)
}

// Open shelves with pans, plates and a basket.
function shelves(t, small, x, y, z) {
  const k = small.kit,
    level = 47,
    middle = (x[0] + x[1]) / 2
  t.board(x, [y[0] + 2, y[1]], [level, level + 2], TEAK, 'x', { cell: 14, soft: 0.3, shade: false })
  t.board(x, [y[0], y[1]], [z[0], z[0] + 1], TEAK, 'x', { cell: 14, shade: false })
  t.block(x, [y[0] + 2, y[1]], [level, level + 2])
  row(t, [x[0] + 5, y[0] + 6, z[1] - 1], [x[1] - 5, y[0] + 6, z[1] - 1], unit([0, 0.4, -0.9]), 14, 110)
  row(
    t,
    [x[0] + 5, y[0] + 6, level - 1],
    [x[1] - 5, y[0] + 6, level - 1],
    unit([0, 0.4, -0.9]),
    14,
    110,
  )
  // An iron pot below, with its lid.
  k.at([middle, 14, z[0] + 1], AXES, () => {
    k.lathe(
      'Renk',
      [
        [0, 0.4],
        [14, 0.6],
        [17, 3],
        [17.6, 14],
        [18.4, 14.4],
        [18.4, 15.4],
        [15, 18.4],
        [6, 20.4],
        [0, 20.8],
      ],
      [122, 30, 20],
      { around: 26, gloss: 0.14 },
    )
    k.lathe(
      'Renk',
      [
        [1.2, 20.6],
        [1.2, 22.4],
        [2.8, 23],
        [2.6, 24.4],
        [0, 24.8],
      ],
      [176, 120, 46],
      { around: 12, gloss: 0.3 },
    )
    for (const e of [-1, 1])
      k.tube(
        'Renk',
        [
          [e * 17, -4, 11.4],
          [e * 21.6, -3, 12],
          [e * 21.6, 3, 12],
          [e * 17, 4, 11.4],
        ],
        1,
        [122, 30, 20],
        { around: 7, gloss: 0.14 },
      )
  })
  // Plates and bowls above.
  for (let n = 0; n < 7; n++)
    k.at([x[0] + 15, 12, level + 2 + n * 1.3], AXES, () =>
      k.lathe(
        'Renk',
        [
          [7, 0],
          [12.4, 1.5],
          [12.2, 1.9],
          [7, 0.8],
          [0, 0.8],
        ],
        n % 3 === 1 ? paint(84, 104, 104) : WHITE,
        { around: 22, gloss: 0.06 },
      ),
    )
  for (let n = 0; n < 4; n++)
    k.at([x[0] + 39, 12, level + 2 + n * 2.6], AXES, () =>
      k.lathe(
        'Renk',
        [
          [3.4, 0],
          [7.4, 5.4],
          [7, 5.4],
          [0, 1.4],
        ],
        n % 2 ? CLAY : WHITE,
        { around: 18, gloss: 0.06 },
      ),
    )
}

// Leaves of a herb: a dome of small blades.
function herb(small, [x, y, z], r, high, count, tints = GREENS, long = 3) {
  const { kit: k, rand } = small
  for (let n = 0; n < count; n++) {
    const a = n * 2.39996,
      q = Math.sqrt((n + 0.5) / count),
      out = [Math.cos(a) * q * 0.9, Math.sin(a) * q * 0.9, Math.sqrt(1 - q * q * 0.8)],
      far = 0.6 + rand() * 0.4,
      foot = [x + out[0] * r * far, y + out[1] * r * far, z + out[2] * high * far],
      side = unit([-out[1] + 0.01, out[0], (rand() - 0.5) * 0.8]),
      s = long * (0.7 + rand() * 0.6),
      tip = add(foot, unit([out[0], out[1], out[2] * 0.5]), s)
    k.skin(
      'Renk',
      [
        [foot, foot],
        [add(lerp(foot, tip, 0.5), side, s * 0.3), add(lerp(foot, tip, 0.5), side, -s * 0.3)],
        [tip, tip],
      ],
      lerp(...tints, rand()).map((v) => v * (0.55 + 0.45 * far)),
      { out: () => out },
    )
  }
}
function pot(small, [x, y, z], r, high, tint, leaves) {
  const k = small.kit
  k.at([x, y, z], AXES, () =>
    k.lathe(
      'Renk',
      [
        [0, 0],
        [r * 0.72, 0],
        [r * 0.94, high * 0.8],
        [r * 1.06, high * 0.8],
        [r * 1.08, high],
        [r * 0.92, high],
        [r * 0.9, high * 0.86],
        [0, high * 0.86],
      ],
      (a) => (a > 6 ? [40, 26, 16] : tint),
      { around: 16 },
    ),
  )
  herb(small, [x, y, z + high * 0.8], ...leaves)
}

function screen(t, small) {
  const { kit } = t,
    k = small.kit,
    { x, y } = SCREEN,
    { top } = COUNTER,
    wood = (a, b, c, grain, options) =>
      t.board(a, b, c, TEAK, grain, { cell: 16, soft: 0.35, shade: false, spread: 0.24, ...options })
  // Boards across, open joints between them, on black steel posts.
  const slats = 12,
    from = top + 5,
    step = (208 - from) / slats
  for (let n = 0; n < slats; n++) {
    wood(x, y, [from + n * step, from + (n + 1) * step - 1.7], 'x')
    t.block(x, y, [from + n * step, from + (n + 1) * step - 1.7])
  }
  for (const p of [x[0] + 1, (x[0] + x[1]) / 2, x[1] + 1])
    kit.box('Renk', [p - 2, p + 2], [y[1], y[1] + 4], [-0.4, 214], BLACK, { cell: 26, gloss: 0.06 })
  // Two shelves with light below them.
  const deep = [37, y[0]],
    span = [x[0] + 5, x[1] - 6]
  for (const z of SHELVES) {
    wood(span, deep, [z, z + 2.6], 'x')
    t.block(span, deep, [z, z + 2.6])
    kit.box('Renk', [span[0] + 2, span[1] - 2], [deep[1] - 3.4, deep[1] - 2], [z - 0.8, z], LED, {
      cell: 400,
      gloss: -1,
      shade: false,
    })
    row(
      t,
      [span[0] + 4, deep[1] - 6, z - 1.4],
      [span[1] - 4, deep[1] - 6, z - 1.4],
      unit([0, -0.3, -0.95]),
      15,
      z === SHELVES[0] ? 330 : 190,
    )
    for (const p of [span[0] + 12, (span[0] + span[1]) / 2, span[1] - 12]) {
      kit.box('Renk', [p - 0.4, p + 0.4], [deep[0] + 1, y[0]], [z - 1, z], BLACK, {
        cell: 30,
        shade: false,
      })
      kit.box('Renk', [p - 0.4, p + 0.4], [y[0] - 1, y[0]], [z - 9, z], BLACK, {
        cell: 30,
        shade: false,
      })
    }
  }
  // Spices in little jars.
  const [low, high] = SHELVES.map((z) => z + 2.6)
  const spices = [
    paint(168, 40, 24),
    paint(208, 140, 40),
    paint(110, 92, 50),
    paint(60, 40, 28),
    paint(196, 180, 140),
    paint(150, 66, 28),
  ]
  spices.forEach((tint, n) =>
    k.at([span[0] + 9 + n * 8.2, 46 + (n % 2), low], AXES, () => {
      k.lathe(
        'Renk',
        [
          [0, 0],
          [2.9, 0],
          [2.9, 6.4],
          [0, 6.8],
        ],
        tint,
        { around: 12 },
      )
      k.lathe(
        'Cam',
        [
          [3.2, 0],
          [3.2, 8.6],
        ],
        [220, 230, 234],
        { around: 12, gloss: -1 },
      )
      k.rod('Meşe', [0, 0, 8.5], [0, 0, 10.4], 3.3, [156, 92, 44], { around: 14 })
    }),
  )
  // Glasses upside down, stacked cups, a copper pot and basil.
  for (let n = 0; n < 6; n++)
    k.at([span[0] + 66 + (n % 3) * 8.6, 42 + Math.floor(n / 3) * 8, low], AXES, () => {
      k.lathe(
        'Cam',
        [
          [3.7, 0],
          [2.9, 10.6],
          [0, 10.7],
        ],
        [226, 236, 240],
        { around: 14, gloss: -1 },
      )
      k.lathe(
        'Renk',
        [
          [3.75, 0],
          [3.8, 0.3],
          [3.6, 0.3],
        ],
        [190, 202, 208],
        { around: 14, gloss: -1 },
      )
    })
  for (let n = 0; n < 5; n++)
    k.at([span[0] + 103 + (n > 2 ? 9 : 0), 46, low + (n % 3) * 4.4], AXES, () => {
      k.lathe(
        'Renk',
        [
          [2.4, 0],
          [3.7, 5.6],
          [3.4, 5.6],
          [2, 0.8],
          [0, 0.8],
        ],
        [paint(84, 108, 112), WHITE, CLAY][n % 3],
        { around: 16, gloss: 0.06 },
      )
      k.tube(
        'Renk',
        [
          [3, 0, 4.8],
          [5.4, 0, 4.4],
          [5.2, 0, 2.2],
          [2.8, 0, 1.6],
        ],
        0.45,
        [paint(84, 108, 112), WHITE, CLAY][n % 3],
        { around: 5, gloss: 0.06 },
      )
    })
  k.at([span[0] + 131, 46, low], AXES, () => {
    k.lathe(
      'Renk',
      [
        [0, 0],
        [5, 0],
        [5.4, 3],
        [3.7, 8],
        [4.6, 10],
        [4.2, 10],
        [3.3, 8],
        [0, 6],
      ],
      (a) => (a > 5 ? [90, 60, 40] : COPPER),
      { around: 18, gloss: 0.3 },
    )
    k.rod('Meşe', [4, 0, 9], [18, 0, 12], 0.8, [110, 60, 26], { around: 7 })
  })
  pot(small, [span[1] - 9, 46, low], 6.4, 9.6, CLAY, [7.4, 10, 120, GREENS, 3.6])
  // Upper shelf: herbs, a basket, a lantern and jars of preserves.
  pot(small, [span[0] + 10, 46, high], 6, 9, paint(206, 200, 188), [
    6.4,
    13,
    130,
    [paint(74, 100, 70), paint(132, 152, 118)],
    3.2,
  ])
  pot(small, [span[0] + 28, 46, high], 6, 9, CLAY, [
    7.4,
    8,
    110,
    [paint(74, 124, 50), paint(160, 190, 92)],
    3,
  ])
  k.at([span[0] + 57, 46, high], AXES, () => {
    k.lathe(
      'Yün',
      [
        [6.4, 0],
        ...Array.from({ length: 9 }, (_, n) => [7.6 + n * 0.28 + (n % 2) * 0.35, 0.4 + n * 1.55]),
        [9, 13.4],
        [8.6, 11],
      ],
      (a, b) => lerp([206, 142, 74], [104, 58, 22], a === 10 ? 0.2 : (a + b) % 2 ? 0.1 : 0.9),
      { around: 32, uv: (p, a, b) => [b * 0.06, a * 0.05] },
    )
    k.lathe(
      'Yün',
      [
        [8.6, 11.4],
        [5, 13.8],
        [0, 14.6],
      ],
      paint(214, 204, 184),
      { around: 18, uv: (p) => [p[0] * 0.03, p[1] * 0.03] },
    )
  })
  for (const [n, tint] of [
    [0, paint(196, 60, 34)],
    [1, paint(196, 152, 60)],
    [2, paint(110, 128, 60)],
  ])
    k.at([span[0] + 82 + n * 12, 46, high], AXES, () => {
      k.lathe(
        'Renk',
        [
          [0, 0],
          [4.5, 0],
          [4.5, 11],
          [3.4, 12.4],
          [0, 12.4],
        ],
        tint,
        { around: 14, gloss: 0.18 },
      )
      k.lathe(
        'Renk',
        [
          [4.62, 3],
          [4.62, 7.6],
        ],
        paint(232, 222, 198),
        { around: 14 },
      )
      k.rod('Renk', [0, 0, 12.4], [0, 0, 14.4], 4, paint(196, 172, 110), { around: 14, gloss: 0.2 })
    })
  k.at([span[0] + 128, 46, high], AXES, () => {
    // A lantern with a candle.
    k.box('Renk', [-6.4, 6.4], [-6.4, 6.4], [0, 1.6], BLACK, { shade: false })
    k.box('Renk', [-6.4, 6.4], [-6.4, 6.4], [19, 20.2], BLACK, { shade: false })
    k.lathe(
      'Renk',
      [
        [7.6, 20.2],
        [2.4, 25],
        [0, 25],
      ],
      BLACK,
      { around: 4, from: Math.PI / 4, to: TURN + Math.PI / 4 },
    )
    for (const a of [-5.8, 5.8])
      for (const b of [-5.8, 5.8])
        k.box('Renk', [a - 0.5, a + 0.5], [b - 0.5, b + 0.5], [1.6, 19], BLACK, { shade: false })
    k.rod('Renk', [0, 0, 1.6], [0, 0, 8.6], 2.6, [255, 214, 146], { around: 12, gloss: -1 })
    k.lathe(
      'Renk',
      [
        [0.3, 8.6],
        [1, 10.2],
        [0.5, 12],
        [0, 13.6],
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
    k.tube(
      'Renk',
      Array.from({ length: 9 }, (_, n) => [
        3.4 * Math.cos((n / 8) * Math.PI),
        0,
        25 + 4 * Math.sin((n / 8) * Math.PI),
      ]),
      0.35,
      BLACK,
      { around: 5 },
    )
  })
  t.lamp([span[0] + 128, 46, high + 12], null, AMBER, 160)
  pot(small, [span[1] - 9, 46, high], 6.4, 9, paint(120, 132, 128), [
    8,
    9,
    110,
    [paint(56, 96, 52), paint(120, 160, 90)],
    3.4,
  ])
  // A rail with tools below the lower shelf.
  const rail = [48, 128]
  k.rod('Renk', [1386, ...rail], [1480, ...rail], 0.7, BLACK, { around: 8, gloss: 0.1 })
  for (const p of [1389, 1433, 1477])
    k.rod('Renk', [p, ...rail], [p, y[0], rail[1]], 0.6, BLACK, { around: 6 })
  const hang = (p, draw) =>
    k.at([p, rail[0], rail[1]], AXES, () => {
      k.tube(
        'Renk',
        [
          [0, 0, 0.9],
          [0, -1, 0.4],
          [0, -1, -1.4],
          [0, 0, -2.4],
        ],
        0.25,
        STEEL,
        { around: 5, gloss: 0.2 },
      )
      draw()
    })
  const shaft = () => {
    k.rod('Meşe', [0, 0, -2], [0, 0, -13], 1, [136, 78, 34], { around: 8 })
    k.rod('Renk', [0, 0, -13], [0, 0, -23], 0.4, STEEL, { around: 6, gloss: 0.25 })
  }
  hang(1397, () => {
    shaft()
    k.box('Renk', [-3.6, 3.6], [-0.2, 0.2], [-31, -22.6], STEEL, { gloss: 0.25, shade: false })
  })
  hang(1409, () => {
    shaft()
    k.at([0, -2, -27], AXES, () =>
      k.lathe(
        'Renk',
        [
          [0, -3],
          [2.6, -2.2],
          [4, 0],
          [3.7, 0],
          [2.4, -1.8],
          [0, -2.5],
        ],
        STEEL,
        { around: 16, gloss: 0.25 },
      ),
    )
  })
  hang(1421, () => {
    for (const e of [-1, 1])
      k.tube(
        'Renk',
        [
          [e * 0.6, 0, -2],
          [e * 1.8, 0, -12],
          [e * 2, 0, -24],
          [e * 1, 0, -31],
        ],
        0.55,
        STEEL,
        { around: 6, gloss: 0.25 },
      )
  })
  hang(1446, () => {
    // An iron pan.
    k.box('Renk', [-1, 1], [-0.5, 0.5], [-14, -1.6], [14, 14, 15], {
      soft: 0.3,
      shade: false,
      gloss: 0.08,
    })
    k.at(
      [0, 0.8, -23.4],
      [
        [1, 0, 0],
        [0, 0, 1],
        [0, -1, 0],
      ],
      () =>
        k.lathe(
          'Renk',
          [
            [0, 0.4],
            [8, 0.4],
            [10.4, 3.4],
            [10, 3.4],
            [7.8, 1],
            [0, 1],
          ],
          [15, 15, 16],
          { around: 24, gloss: 0.12 },
        ),
    )
  })
  hang(1469, () => {
    // A linen towel over the hook.
    k.skin(
      'Yün',
      Array.from({ length: 9 }, (_, a) =>
        Array.from({ length: 13 }, (_, b) => {
          const q = b / 12 - 0.5,
            h = a / 8
          return [
            q * (3 + 12 * Math.min(1, h * 2.4)),
            -0.6 - 0.9 * Math.sin(b * 1.7) * Math.min(1, h * 3),
            -2 - h * 27,
          ]
        }),
      ),
      (a) => (a === 6 || a === 7 ? paint(176, 82, 52) : paint(228, 220, 202)),
      { out: () => [0, -1, 0], uv: ([p, , h]) => [p * 0.03, h * 0.03] },
    )
  })
}

// What stands on the worktop.
function pantry(small) {
  const { kit: k } = small,
    { top } = COUNTER,
    on = (x, y, draw) => k.at([x, y, top], AXES, draw)
  // A board with a knife, tomatoes and parsley.
  k.turn([1277, 15, top], -5, () => {
    k.box('Meşe', [-19, 19], [-12, 12], [0, 2.6], [150, 88, 40], {
      soft: 0.6,
      grain: 'x',
      cell: 10,
      shade: false,
    })
    k.box('Renk', [-15, 5], [-9.6, -6.6], [2.7, 3], STEEL, { gloss: 0.35, shade: false })
    k.box('Meşe', [5, 16], [-9.4, -7.2], [2.6, 4.2], [70, 36, 16], {
      soft: 0.4,
      grain: 'x',
      shade: false,
    })
    for (let n = 0; n < 4; n++)
      k.at([-12 + n * 4.6, 0.6 + (n % 2), 2.7 + n * 0.2], AXES, () =>
        k.lathe(
          'Renk',
          [
            [3.3, 0],
            [3.3, 0.8],
            [2.9, 0.8],
            [0, 0.8],
          ],
          (a) => (a < 2 ? paint(196, 40, 26) : paint(226, 92, 62)),
          { around: 14, gloss: 0.14 },
        ),
      )
    ball(k, [9, 3, 2.6], 3.4, paint(204, 44, 28), { squash: 0.86, around: 14, gloss: 0.16 })
    star(k, [9, 3, 8.5], 1.7)
    herb(small, [-10, 8, 2.8], 3.4, 2, 40, GREENS, 2.4)
  })
  // Oil and vinegar, salt and pepper mills.
  bottle(k, [1258, 43, top], 3.6, 28, paint(120, 128, 40), [24, 22, 20], {
    label: paint(226, 216, 190),
  })
  bottle(k, [1267, 45, top], 3.2, 25, paint(110, 34, 24), [24, 22, 20], { label: paint(226, 216, 190) })
  for (const [x, tint] of [
    [1290, [64, 34, 16]],
    [1298, [196, 134, 76]],
  ])
    on(x, 45, () =>
      k.lathe(
        'Renk',
        [
          [0, 0],
          [2.9, 0],
          [2.5, 3],
          [1.8, 7],
          [2.4, 11],
          [1.6, 12],
          [2.3, 14],
          [1.4, 16.4],
          [0, 17],
        ],
        tint,
        { around: 14, gloss: 0.12 },
      ),
    )
  // Soap and a brush beside the sink.
  on(1372, 46, () => {
    k.lathe(
      'Renk',
      [
        [0, 0],
        [3, 0],
        [3, 10],
        [1.2, 11.6],
        [1.2, 13],
      ],
      [104, 58, 22],
      { around: 14, gloss: 0.18 },
    )
    k.tube(
      'Renk',
      [
        [0, 0, 12.6],
        [0, 0, 16],
        [0, -4, 16],
      ],
      0.5,
      BLACK,
      { around: 6 },
    )
  })
  // A bowl of lemons and oranges.
  on(1458, 18, () => {
    k.lathe(
      'Renk',
      [
        [4.6, 0],
        [12.6, 6.4],
        [13.6, 9],
        [13, 9],
        [11, 5],
        [0, 2],
      ],
      paint(70, 96, 104),
      { around: 24, gloss: 0.1 },
    )
    ;[
      [-5.4, -3, 4.4, 1],
      [4.4, -5, 4.4, 0],
      [5.6, 4.2, 4.6, 1],
      [-4, 5.4, 4.4, 0],
      [0, 0, 9, 1],
    ].forEach(([x, y, z, kind]) =>
      ball(k, [x, y, z], kind ? 4 : 3.5, kind ? paint(232, 134, 32) : paint(240, 208, 56), {
        around: 14,
        squash: kind ? 0.96 : 0.86,
        gloss: 0.08,
      }),
    )
  })
  // Skewers of vegetables ready for the fire on a steel tray.
  k.turn([1408, 14, top], 4, () => {
    k.box('Renk', [-17, 17], [-11, 11], [0, 0.8], STEEL, { cell: 9, gloss: 0.25, shade: false })
    for (const [a, b] of [
      [
        [-17, 17],
        [-11.6, -10.8],
      ],
      [
        [-17, 17],
        [10.8, 11.6],
      ],
      [
        [-17.6, -16.8],
        [-11, 11],
      ],
      [
        [16.8, 17.6],
        [-11, 11],
      ],
    ])
      k.box('Renk', a, b, [0, 2], STEEL, { cell: 20, gloss: 0.25, shade: false })
    for (let n = 0; n < 4; n++) {
      const y = -7 + n * 4.8
      k.rod('Renk', [-20, y, 2.6], [15, y, 2.6], 0.25, STEEL, { around: 5, gloss: 0.3 })
      for (let q = 0; q < 7; q++) {
        const x = -10 + q * 3.7
        if (q % 3 === 1) ball(k, [x, y, 0.9], 1.7, paint(204, 48, 30))
        else
          k.box(
            'Renk',
            [x - 1.5, x + 1.5],
            [y - 1.8, y + 1.8],
            [0.9, 4.2],
            q % 3 ? paint(120, 150, 60) : [150, 60, 46],
            { soft: 0.6, shade: false, gloss: 0.05 },
          )
      }
    }
  })
}

export function kitchen(t, small) {
  barbecue(t, small)
  counter(t, small)
  screen(t, small)
  pantry(small)
}
